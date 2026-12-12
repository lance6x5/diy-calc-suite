import { useEffect, useMemo, useRef, useState } from 'react';
import ResultsPanel from './ResultsPanel.jsx';
import AddToProject from './AddToProject.jsx';
import ConfirmButton from './ConfirmButton.jsx';
import Icon from './Icon.jsx';
import { quickTake } from '../lib/shopping.js';
import { fmt } from '../lib/math.js';

/**
 * Generic shell for any calculator module: its inputs on one plywood board, the
 * answer (pencilled onto a second board) beside it, the formula and "save to project".
 * On phones a bar at the bottom keeps the answer in view while you type.
 */
export default function CalculatorView({ calc, inputs, setInputs, units, projects, onAddToProject }) {
  const update = (patch) => setInputs({ ...inputs, ...patch });
  const result = useMemo(() => calc.calculate(inputs), [calc, inputs]);
  const presented = useMemo(() => calc.present(result, units), [calc, result, units]);
  const Form = calc.Form;
  const resultsRef = useRef(null);
  const [resultsVisible, setResultsVisible] = useState(false);
  const take = quickTake(presented.items, (n) => fmt(n), 3);

  // Hide the phone answer bar while the results board itself is on screen.
  useEffect(() => {
    const el = resultsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([entry]) => setResultsVisible(entry.isIntersecting), { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  function showResults() {
    const el = resultsRef.current;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  }

  return (
    <section aria-labelledby={`h-${calc.id}`}>
      <div className="page-head">
        <h2 id={`h-${calc.id}`} className="page-title stencil">
          {calc.title}
        </h2>
        <ConfirmButton
          label={
            <>
              <Icon name="reset" size={18} /> Reset inputs
            </>
          }
          prompt="Put this calculator back to its starting numbers?"
          confirmLabel="Yes, reset"
          className="subtle"
          onConfirm={() => setInputs(structuredClone(calc.defaults))}
        />
        <p className="lede">{calc.description}</p>
      </div>
      <div className="calc-grid">
        <form className="board inputs" onSubmit={(e) => e.preventDefault()} aria-label={`${calc.title} measurements`}>
          <Form inputs={inputs} update={update} units={units} />
        </form>
        <div className="board results-board" ref={resultsRef} tabIndex={-1} aria-label={`${calc.title} results`}>
          <ResultsPanel
            presented={presented}
            prices={inputs.prices}
            onPriceChange={(key, v) => update({ prices: { ...inputs.prices, [key]: v } })}
          />
          <AddToProject projects={projects} onAdd={(opts) => onAddToProject({ ...opts, calc, presented, inputs })} />
        </div>
      </div>
      <details className="board formula">
        <summary>
          <Icon name="arrow" size={18} /> How this is calculated
        </summary>
        <ul>
          {calc.formula.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="hint">All math is done in imperial units internally and converted for display when Metric is selected.</p>
      </details>

      <div className="answer-bar no-print" data-hidden={resultsVisible ? 'true' : 'false'}>
        <p className="answer-bar-text" aria-hidden="true">
          <span className="answer-bar-label">What to buy</span>
          <span className="answer-bar-value">{take || 'Nothing yet'}</span>
        </p>
        <button type="button" className="primary" onClick={showResults} tabIndex={resultsVisible ? -1 : 0}>
          <Icon name="down" size={18} /> See list
        </button>
      </div>
    </section>
  );
}
