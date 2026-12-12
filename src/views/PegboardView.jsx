import { CALCULATORS } from '../calculators/index.js';
import Icon from '../components/Icon.jsx';
import { quickTake } from '../lib/shopping.js';
import { fmt } from '../lib/math.js';

/** The steel J-hook a tool hangs from (drawn once, reused for every tool). */
function Hook() {
  return (
    <svg className="tool-hook" viewBox="0 0 26 42" aria-hidden="true" focusable="false">
      <circle className="peg" cx="13" cy="5" r="4.5" />
      <path className="wire" d="M13 5v29a4 4 0 0 0 8 0v-3" fill="none" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The calculator index: a pegboard with every calculator hanging on its own hook.
 * Each tool shows what your saved inputs currently say to buy, so the board doubles
 * as a quick summary of the job.
 */
export default function PegboardView({ inputs, units, projects }) {
  const totalEntries = projects.reduce((n, p) => n + p.entries.length, 0);
  return (
    <section aria-labelledby="h-board">
      <div className="board-intro">
        <h2 id="h-board" className="page-title stencil">
          Pick a tool off the board
        </h2>
        <p className="lede">
          Six material calculators. Every answer is rounded up to what you can actually buy, and your numbers stay in this browser.
        </p>
      </div>

      <ul className="tool-wall" aria-label="Calculators">
        {CALCULATORS.map((c) => {
          const take = quickTake(c.present(c.calculate(inputs[c.id]), units).items, (n) => fmt(n));
          return (
            <li key={c.id} className="tool">
              <Hook />
              <a href={`#/${c.id}`}>
                <span className="tool-body">
                  <span className="tool-icon">
                    <Icon name={c.id} size={30} />
                  </span>
                  <span className="tool-name">{c.title}</span>
                  <span className="tool-desc">{c.description}</span>
                  <span className="tool-take">
                    <span className="tool-take-label">Your numbers</span>
                    <span className="tool-take-value">{take || 'Nothing to buy yet'}</span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>

      <ul className="tool-wall small" aria-label="Your projects and data">
        <li className="tool">
          <Hook />
          <a href="#/projects">
            <span className="tool-body">
              <span className="tool-icon">
                <Icon name="projects" size={26} />
              </span>
              <span className="tool-name">Projects</span>
              <span className="tool-desc">
                {projects.length
                  ? `${projects.length} saved, ${totalEntries} calculation${totalEntries === 1 ? '' : 's'} on the lists`
                  : 'Bundle results into a shopping list you can tick off in the store.'}
              </span>
            </span>
          </a>
        </li>
        <li className="tool">
          <Hook />
          <a href="#/data">
            <span className="tool-body">
              <span className="tool-icon">
                <Icon name="data" size={26} />
              </span>
              <span className="tool-name">Your data</span>
              <span className="tool-desc">Back up, move or clear everything saved in this browser.</span>
            </span>
          </a>
        </li>
      </ul>
    </section>
  );
}
