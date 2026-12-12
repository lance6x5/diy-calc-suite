import { useId, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const NEW = '__new__';

/**
 * Lets the user add the current calculator result to an existing or new named
 * project (stored in IndexedDB by the parent). After saving it links straight to
 * that project's shopping list.
 */
export default function AddToProject({ projects, onAdd }) {
  const id = useId();
  const nameRef = useRef(null);
  const [target, setTarget] = useState(projects[0]?.id || NEW);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState(null); // { kind: 'ok' | 'err', text, project? }
  const [busy, setBusy] = useState(false);

  const selected = projects.some((p) => p.id === target) ? target : NEW;
  const nameMissing = status?.kind === 'err' && status.field === 'name';

  async function submit(e) {
    e.preventDefault();
    if (selected === NEW && !name.trim()) {
      setStatus({ kind: 'err', field: 'name', text: 'Give the new project a name, such as "Back deck".' });
      nameRef.current?.focus();
      return;
    }
    setBusy(true);
    const saved = await onAdd({ projectId: selected === NEW ? null : selected, name: name.trim(), note: note.trim() });
    setBusy(false);
    if (saved) {
      setStatus({ kind: 'ok', text: `Added to "${saved.name}".`, project: saved });
      setTarget(saved.id);
      setName('');
      setNote('');
    } else {
      setStatus({ kind: 'err', text: 'Could not save. This browser may be blocking storage (private mode?). Try again or export your data.' });
    }
  }

  return (
    <form className="add-project no-print" onSubmit={submit} aria-labelledby={`${id}-h`} noValidate>
      <h3 id={`${id}-h`}>Save to a project</h3>
      <div className="field">
        <label htmlFor={`${id}-p`}>Project</label>
        <select id={`${id}-p`} value={selected} onChange={(e) => { setTarget(e.target.value); setStatus(null); }}>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          <option value={NEW}>New project…</option>
        </select>
      </div>
      {selected === NEW ? (
        <div className="field">
          <label htmlFor={`${id}-n`}>New project name</label>
          <input
            id={`${id}-n`}
            ref={nameRef}
            type="text"
            value={name}
            placeholder="e.g. Basement drywall"
            aria-invalid={nameMissing ? 'true' : undefined}
            aria-describedby={nameMissing ? `${id}-s` : undefined}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor={`${id}-note`}>Note (optional)</label>
        <input id={`${id}-note`} type="text" value={note} placeholder="e.g. North bedroom" onChange={(e) => setNote(e.target.value)} />
      </div>
      <div className="button-row">
        <button type="submit" className="primary" disabled={busy}>
          <Icon name="plus" size={18} /> {busy ? 'Saving…' : 'Add to shopping list'}
        </button>
      </div>
      <p id={`${id}-s`} className={`status saved-note${status ? ` ${status.kind}` : ''}`} role="status">
        {status?.kind === 'ok' ? <Icon name="check" size={18} /> : null}
        {status?.text}
        {status?.project ? (
          <a href={`#/projects/${status.project.id}`}>
            Open the list <Icon name="arrow" size={16} />
          </a>
        ) : null}
      </p>
    </form>
  );
}
