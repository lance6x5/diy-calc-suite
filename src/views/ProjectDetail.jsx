import { useEffect, useState } from 'react';
import ConfirmButton from '../components/ConfirmButton.jsx';
import Icon from '../components/Icon.jsx';
import { aggregateEntries, itemKey, checkedCount, listToText } from '../lib/shopping.js';
import { fmt, money } from '../lib/math.js';

/**
 * One project's shopping list: tick items off in the store (remembered on this
 * device), copy the list as text, print it, rename or delete the project.
 */
export default function ProjectDetail({ project, onSave, onDelete }) {
  const [name, setName] = useState(project?.name || '');
  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => setName(project?.name || ''), [project?.id, project?.name]);

  if (!project) {
    return (
      <section aria-labelledby="h-project-missing">
        <h2 id="h-project-missing" className="page-title stencil">
          Project not found
        </h2>
        <p className="lede">It may have been deleted, or it was saved in a different browser.</p>
        <p>
          <a className="btn" href="#/projects">
            <Icon name="back" size={18} /> All projects
          </a>
        </p>
      </section>
    );
  }

  const combined = aggregateEntries(project.entries);
  const checked = project.checked || {};
  const got = checkedCount(combined, checked);
  const total = combined.reduce((s, it) => (it.cost != null ? (s || 0) + it.cost : s), null);
  const removeEntry = (id) => onSave({ ...project, entries: project.entries.filter((e) => e.id !== id) });
  const toggle = (it) => onSave({ ...project, checked: { ...checked, [itemKey(it)]: !checked[itemKey(it)] } });

  async function copyList() {
    const text = listToText(project.name, combined, checked, { format: (n) => fmt(n), money });
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('Copied. Paste it into a message or your notes.');
    } catch {
      setCopyStatus('Copying is blocked in this browser. Use Print instead, or select the list and copy it.');
    }
  }

  return (
    <section aria-labelledby="h-project" className="project-detail">
      <p className="no-print">
        <a className="back-link" href="#/projects">
          <Icon name="back" size={18} /> All projects
        </a>
      </p>
      <div className="page-head">
        <h2 id="h-project" className="page-title stencil">
          {project.name}
        </h2>
      </div>
      <p className="print-only">Shopping list · printed {new Date().toLocaleDateString()}</p>

      {project.entries.length === 0 ? (
        <div className="board empty-state">
          <h3>Nothing on this list yet</h3>
          <p>Open a calculator, work out what you need, then use "Save to a project" and pick {project.name}.</p>
          <a className="btn primary" href="#/">
            <Icon name="board" size={18} /> Pick a tool
          </a>
        </div>
      ) : (
        <>
          <div className="board">
            <div className="list-head">
              <h3>Shopping list</h3>
              <span className="progress-line" aria-live="polite">
                {got ? <Icon name="check" size={18} /> : null}
                {got === combined.length ? 'Everything is in the cart' : `${got} of ${combined.length} in the cart`}
              </span>
            </div>
            <table className="list-table">
              <thead>
                <tr>
                  <th scope="col" className="check-col">
                    <span className="sr-only">Got it</span>
                  </th>
                  <th scope="col">Item</th>
                  <th scope="col" className="num">
                    Qty
                  </th>
                  <th scope="col" className="num">
                    Est. cost
                  </th>
                </tr>
              </thead>
              <tbody>
                {combined.map((it) => {
                  const key = itemKey(it);
                  const isGot = !!checked[key];
                  return (
                    <tr key={key} className={isGot ? 'got' : undefined}>
                      <td className="check-col">
                        <label className="tick">
                          <input type="checkbox" checked={isGot} onChange={() => toggle(it)} />
                          <span className="sr-only">
                            Got {fmt(it.qty)} {it.unit} {it.label}
                          </span>
                        </label>
                      </td>
                      <td>{it.label}</td>
                      <td className="num">
                        {fmt(it.qty)} {it.unit}
                      </td>
                      <td className="num">{it.cost != null ? money(it.cost) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
              {total != null ? (
                <tfoot>
                  <tr>
                    <td />
                    <th scope="row" colSpan={2}>
                      Estimated total (priced items)
                    </th>
                    <td className="num">
                      <strong>{money(total)}</strong>
                    </td>
                  </tr>
                </tfoot>
              ) : null}
            </table>
            <div className="button-row list-actions no-print">
              <button type="button" className="primary" onClick={() => window.print()}>
                <Icon name="print" size={18} /> Print list
              </button>
              <button type="button" onClick={copyList}>
                <Icon name="copy" size={18} /> Copy as text
              </button>
              {got ? (
                <button type="button" className="subtle" onClick={() => onSave({ ...project, checked: {} })}>
                  Untick all
                </button>
              ) : null}
            </div>
            <p className="status no-print" role="status">
              {copyStatus}
            </p>
          </div>

          <h3 className="sub-title stencil">Calculations in this project</h3>
          {project.entries.map((e) => (
            <article key={e.id} className="board entry">
              <div className="section-head">
                <h4>
                  {e.title}
                  {e.note ? ` · ${e.note}` : ''}
                </h4>
                <span className="no-print">
                  <ConfirmButton label="Remove" prompt="Remove this calculation?" confirmLabel="Yes, remove" onConfirm={() => removeEntry(e.id)} />
                </span>
              </div>
              <dl className="notes compact">
                {e.summary.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd>
                      {fmt(s.value)} {s.unit}
                    </dd>
                  </div>
                ))}
              </dl>
              <ul className="entry-items">
                {e.items.map((it) => (
                  <li key={it.label}>
                    {fmt(it.qty)} {it.unit}, {it.label}
                    {it.exact != null ? ` (exact ${fmt(it.exact, 3)})` : ''}
                    {it.cost != null ? ` · ${money(it.cost)}` : ''}
                  </li>
                ))}
              </ul>
              <p className="hint">
                Saved {new Date(e.createdAt).toLocaleString()} · {e.units}
              </p>
            </article>
          ))}
        </>
      )}

      <div className="board no-print">
        <h3>Project settings</h3>
        <div className="inline-form">
          <div className="field grow">
            <label htmlFor="rename">Project name</label>
            <input id="rename" type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button type="button" disabled={!name.trim() || name.trim() === project.name} onClick={() => onSave({ ...project, name: name.trim() })}>
            Rename
          </button>
          <ConfirmButton
            label={
              <>
                <Icon name="trash" size={18} /> Delete project
              </>
            }
            prompt="Delete this project and its list?"
            onConfirm={() => onDelete(project.id)}
          />
        </div>
      </div>
      <p className="disclaimer print-only">Results are estimates. Confirm quantities with your supplier.</p>
    </section>
  );
}
