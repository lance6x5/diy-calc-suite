import NumberField from './NumberField.jsx';
import { fmt, money } from '../lib/math.js';
import { lineCost, totalCost, quickTake } from '../lib/shopping.js';

const SINGULAR = { boards: 'board', joists: 'joist', bags: 'bag', sheets: 'sheet', boxes: 'box', buckets: 'bucket', rolls: 'roll' };

/** A quick carpenter's-pencil stroke under a number. Remounted (and redrawn) when the number changes. */
function PencilMark() {
  return (
    <svg className="pencil-mark" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M2 5.2C20 3.6 38 4.4 55 3.9S86 3.2 98 4.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Shows a calculator's working (summary values) and what to buy: each purchasable
 * item rounded up, with the exact value and an optional unit price for a cost estimate.
 */
export default function ResultsPanel({ presented, prices, onPriceChange }) {
  const total = totalCost(presented.items, prices);
  const take = quickTake(presented.items, (n) => fmt(n), 4);
  return (
    <div className="results">
      <h3 className="board-title">What to buy</h3>
      <p className="sr-only" aria-live="polite">
        {take ? `To buy: ${take}` : 'Nothing to buy with these numbers.'}
      </p>
      <ul className="buy-list">
        {presented.items.map((it) => {
          const cost = lineCost(it, prices);
          const none = !(it.qty > 0);
          return (
            <li key={it.key} className={`buy-item${none ? ' none' : ''}`}>
              <div className="buy-main">
                <span className="pencil">
                  {fmt(it.qty)}
                  <PencilMark key={`${it.key}-${it.qty}`} />
                </span>
                <span className="buy-unit">{it.unit}</span>
                <span className="buy-label">{none ? `${it.label}: none needed` : it.label}</span>
              </div>
              {!none && it.exact != null ? (
                <div className="buy-exact">
                  Exact: {fmt(it.exact, 3)} {it.exactUnit}
                </div>
              ) : null}
              {it.priceKey && !none ? (
                <div className="buy-price">
                  <NumberField
                    label={`Price per ${SINGULAR[it.unit] || it.unit} (optional)`}
                    value={prices?.[it.priceKey] || 0}
                    prefix="$"
                    blankZero
                    placeholder="0.00"
                    onChange={(v) => onPriceChange(it.priceKey, v)}
                  />
                  {cost != null ? <span className="buy-cost">{money(cost)}</span> : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {total != null ? (
        <p className="total">
          <span>Estimated cost</span> <strong>{money(total)}</strong>
        </p>
      ) : null}

      <h3 className="board-title spaced">
        The working
      </h3>
      <dl className="notes">
        {presented.summary.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>
              {fmt(s.value)} {s.unit}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
