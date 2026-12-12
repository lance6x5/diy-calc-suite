import { useState } from 'react';
import ConfirmButton from '../components/ConfirmButton.jsx';
import Icon from '../components/Icon.jsx';
import { CALCULATORS } from '../calculators/index.js';
import { aggregateEntries, checkedCount } from '../lib/shopping.js';

/** List of saved projects with create and delete. */
export default function ProjectsView({ projects, onCreate, onDelete }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');

  return (
    <section aria-labelledby="h-projects">
      <div className="page-head">
        <h2 id="h-projects" className="page-title stencil">
          Projects
        </h2>
        <p className="lede">Each project is one shopping list. Add results to it from any calculator, then tick items off in the store.</p>
      </div>

      {projects.length === 0 ? (
        <div className="board empty-state">
          <h3>No projects yet</h3>
          <p>
            Start with a calculator: work out the job, then press <strong>Add to shopping list</strong> under the answer. A project is
            created for you. Or name one now and fill it as you go.
          </p>
          <ul className="quick-links" aria-label="Calculators">
            {CALCULATORS.map((c) => (
              <li key={c.id}>
                <a className="btn" href={`#/${c.id}`}>
                  <Icon name={c.id} size={18} /> {c.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="project-list">
          {projects.map((p) => {
            const items = aggregateEntries(p.entries);
            const got = checkedCount(items, p.checked);
            return (
              <li key={p.id} className="board project-item">
                <div>
                  <a href={`#/projects/${p.id}`} className="project-name">
                    {p.name}
                  </a>
                  <div className="project-meta">
                    {p.entries.length} calculation{p.entries.length === 1 ? '' : 's'} · {items.length} item{items.length === 1 ? '' : 's'}
                    {got ? ` · ${got} in the cart` : ''} · updated {new Date(p.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <ConfirmButton label="Delete" prompt={`Delete "${p.name}"?`} onConfirm={() => onDelete(p.id)} />
              </li>
            );
          })}
        </ul>
      )}

      <form
        className="board inline-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) {
            setStatus('Type a name first, such as "Garden beds".');
            return;
          }
          const p = await onCreate(name.trim());
          setStatus(p ? `Created "${p.name}". Add results to it from any calculator.` : 'Could not save. This browser may be blocking storage.');
          if (p) setName('');
        }}
      >
        <div className="field grow">
          <label htmlFor="new-project">New project name</label>
          <input id="new-project" type="text" value={name} placeholder="e.g. Basement drywall" onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="submit" className="primary">
          <Icon name="plus" size={18} /> Create project
        </button>
        <p className="status" role="status">
          {status}
        </p>
      </form>
    </section>
  );
}
