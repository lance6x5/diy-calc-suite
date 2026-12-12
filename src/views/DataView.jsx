import { useRef, useState } from 'react';
import ConfirmButton from '../components/ConfirmButton.jsx';
import Icon from '../components/Icon.jsx';
import { parseBackup } from '../lib/shopping.js';

/** Export / import JSON backups and reset all data. */
export default function DataView({ buildBackup, onImport, onReset, projectCount = 0 }) {
  const [status, setStatus] = useState('');
  const fileRef = useRef(null);

  function exportJson() {
    try {
      const data = buildBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `measure-twice-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus(`Exported ${data.projects.length} project(s).`);
    } catch (err) {
      setStatus(`Export failed: ${err.message}`);
    }
  }

  async function importJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const backup = parseBackup(JSON.parse(await file.text()));
      await onImport(backup);
      setStatus(`Imported ${backup.projects.length} project(s) and settings.`);
    } catch (err) {
      setStatus(
        err instanceof SyntaxError
          ? 'Import failed: that file is not valid JSON. Choose a backup exported from Measure Twice.'
          : `Import failed: ${err.message}`
      );
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <section aria-labelledby="h-data">
      <div className="page-head">
        <h2 id="h-data" className="page-title stencil">
          Your data
        </h2>
        <p className="lede">
          Everything is stored only in this browser ({projectCount} project{projectCount === 1 ? '' : 's'} right now). Export a backup to
          move it to another device.
        </p>
      </div>

      <div className="data-grid">
        <div className="board">
          <h3>Export</h3>
          <p>Download all projects, calculator inputs and settings as one JSON file.</p>
          <button type="button" className="primary" onClick={exportJson}>
            <Icon name="download" size={18} /> Export JSON
          </button>
        </div>

        <div className="board">
          <h3>Import</h3>
          <p>Load a backup file. Projects with the same id are replaced; others are added. Calculator inputs and units are restored.</p>
          <label htmlFor="import-file" className="file-label">
            <Icon name="upload" size={18} /> Choose backup file (.json)
          </label>
          <input id="import-file" className="sr-only" ref={fileRef} type="file" accept="application/json,.json" onChange={importJson} />
        </div>

        <div className="board">
          <h3>Reset</h3>
          <p>Delete all projects, saved inputs and settings from this browser. This cannot be undone, so export first if you might need them.</p>
          <ConfirmButton
            label={
              <>
                <Icon name="trash" size={18} /> Reset all data
              </>
            }
            prompt="Delete everything?"
            confirmLabel="Yes, delete everything"
            onConfirm={async () => {
              await onReset();
              setStatus('All data was reset.');
            }}
          />
        </div>
      </div>

      <p role="status" className="status data-status">
        {status}
      </p>
    </section>
  );
}
