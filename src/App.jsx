import { useCallback, useEffect, useState } from 'react';
import { CALCULATORS, getCalculator, mergeInputs } from './calculators/index.js';
import CalculatorView from './components/CalculatorView.jsx';
import ProjectsView from './views/ProjectsView.jsx';
import ProjectDetail from './views/ProjectDetail.jsx';
import DataView from './views/DataView.jsx';
import PegboardView from './views/PegboardView.jsx';
import Icon from './components/Icon.jsx';
import { useHashPath, navigate, uid } from './lib/router.js';
import { loadSetting, saveSetting, clearSettings } from './lib/storage.js';
import { getAllProjects, putProject, deleteProject, clearProjects } from './lib/db.js';
import { buildEntry } from './lib/shopping.js';
import { buildIssueUrl } from './lib/feedback.js';
import { loadVisitCount } from './lib/visits.js';

/** Build the full inputs map, merging any saved values over each calculator's defaults. */
function initialInputs(saved = {}) {
  return Object.fromEntries(CALCULATORS.map((c) => [c.id, mergeInputs(c.defaults, saved[c.id])]));
}

export default function App() {
  const path = useHashPath();
  const [units, setUnits] = useState(() => (loadSetting('units', 'imperial') === 'metric' ? 'metric' : 'imperial'));
  const [inputs, setInputs] = useState(() => initialInputs(loadSetting('inputs', {})));
  const [projects, setProjects] = useState([]);
  const [visits, setVisits] = useState(null);

  const refresh = useCallback(async () => setProjects(await getAllProjects()), []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  useEffect(() => saveSetting('units', units), [units]);
  useEffect(() => saveSetting('inputs', inputs), [inputs]);
  useEffect(() => {
    // Anonymous visit count for the footer; never blocks the app and shows nothing on failure.
    let active = true;
    loadVisitCount().then((v) => active && setVisits(v));
    return () => {
      active = false;
    };
  }, []);

  async function saveProject(p) {
    await putProject({ ...p, updatedAt: Date.now() });
    await refresh();
  }

  async function createProject(name) {
    const now = Date.now();
    const p = { id: uid(), name, createdAt: now, updatedAt: now, entries: [] };
    const ok = await putProject(p);
    await refresh();
    return ok ? p : null;
  }

  async function removeProject(id) {
    await deleteProject(id);
    await refresh();
    if (path.startsWith('/projects/')) navigate('/projects');
  }

  /** Add a calculator snapshot to a project (creating it if needed). Returns { id, name } of the project, or null. */
  async function addToProject({ projectId, name, note, calc, presented, inputs: calcInputs }) {
    let project = projects.find((p) => p.id === projectId);
    if (!project) project = await createProject(name);
    if (!project) return null;
    const entry = buildEntry({
      id: uid(),
      calculatorId: calc.id,
      title: calc.title,
      note,
      units,
      presented,
      prices: calcInputs.prices,
      inputs: structuredClone(calcInputs),
      now: Date.now()
    });
    const ok = await putProject({ ...project, entries: [...project.entries, entry], updatedAt: Date.now() });
    await refresh();
    return ok ? { id: project.id, name: project.name } : null;
  }

  function buildBackup() {
    return { app: 'diy-calc-suite', version: 1, exportedAt: new Date().toISOString(), units, inputs, projects };
  }

  async function importBackup(backup) {
    for (const p of backup.projects) await putProject(p);
    setUnits(backup.units);
    setInputs(initialInputs(backup.inputs));
    await refresh();
  }

  async function resetAll() {
    await clearProjects();
    clearSettings();
    setUnits('imperial');
    setInputs(initialInputs());
    await refresh();
  }

  // ---- Routing ----
  const [, section, param] = path.split('/');
  const calc = getCalculator(section);
  let view;
  if (calc) {
    view = (
      <CalculatorView
        key={calc.id}
        calc={calc}
        inputs={inputs[calc.id]}
        setInputs={(v) => setInputs((all) => ({ ...all, [calc.id]: v }))}
        units={units}
        projects={projects}
        onAddToProject={addToProject}
      />
    );
  } else if (!section) {
    view = <PegboardView inputs={inputs} units={units} projects={projects} />;
  } else if (section === 'projects' && param) {
    view = <ProjectDetail project={projects.find((p) => p.id === param)} onSave={saveProject} onDelete={removeProject} />;
  } else if (section === 'projects') {
    view = <ProjectsView projects={projects} onCreate={createProject} onDelete={removeProject} />;
  } else if (section === 'data') {
    view = <DataView buildBackup={buildBackup} onImport={importBackup} onReset={resetAll} projectCount={projects.length} />;
  } else {
    view = (
      <section aria-labelledby="h-missing">
        <h2 id="h-missing" className="page-title stencil">Nothing on this hook</h2>
        <p className="lede">That page doesn't exist. The tools are all on the board.</p>
        <p>
          <a className="btn primary" href="#/">
            <Icon name="board" /> Back to the board
          </a>
        </p>
      </section>
    );
  }

  const tabs = [
    { id: '', label: 'Board', icon: 'board' },
    ...CALCULATORS.map((c) => ({ id: c.id, label: c.title, icon: c.id })),
    { id: 'projects', label: 'Projects', icon: 'projects', count: projects.length },
    { id: 'data', label: 'Data', icon: 'data' }
  ];
  const isCurrent = (id) => (id ? section === id : !section);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <header className="app-header no-print">
        <div className="header-row">
          <a href="#/" className="brand" aria-label="Measure Twice, back to the tool board">
            <img src={`${import.meta.env.BASE_URL}logo-mark.svg`} alt="" width="40" height="40" />
            <div className="brand-text">
              <h1>Measure Twice</h1>
              <span className="tagline">Cut once. Buy right.</span>
            </div>
          </a>
          <fieldset className="segmented">
            <legend className="sr-only">Units</legend>
            {['imperial', 'metric'].map((u) => (
              <label key={u} className={units === u ? 'on' : ''}>
                <input type="radio" name="units" value={u} checked={units === u} onChange={() => setUnits(u)} />
                {u === 'imperial' ? 'Imperial' : 'Metric'}
              </label>
            ))}
          </fieldset>
        </div>
        <nav aria-label="Tools">
          <ul className="tabs">
            {tabs.map((t) => (
              <li key={t.id || 'board'}>
                <a href={`#/${t.id}`} aria-current={isCurrent(t.id) ? 'page' : undefined}>
                  <Icon name={t.icon} size={18} />
                  {t.label}
                  {t.count != null ? (
                    <span className="tab-count" aria-label={`, ${t.count} saved`}>
                      {t.count}
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className={calc ? 'has-answer-bar' : undefined}>
        {view}
      </main>
      <footer className="app-footer">
        <div className="footer-inner">
          <p className="disclaimer">
            <strong>Estimates only:</strong> results are estimates based on common rules of thumb. Always confirm quantities,
            coverage and product specifications with your supplier before buying.
          </p>
          <section className="feedback no-print" aria-labelledby="feedback-heading">
            <h2 id="feedback-heading" className="feedback-heading">
              Feedback
            </h2>
            <div className="feedback-actions">
              <a
                className="feedback-link"
                href={buildIssueUrl('bug', { version: __APP_VERSION__, userAgent: navigator.userAgent })}
                target="_blank"
                rel="noopener noreferrer"
              >
                Report a bug<span className="sr-only"> (opens GitHub in a new tab)</span>
              </a>
              <a
                className="feedback-link"
                href={buildIssueUrl('feature', { version: __APP_VERSION__ })}
                target="_blank"
                rel="noopener noreferrer"
              >
                Request a feature<span className="sr-only"> (opens GitHub in a new tab)</span>
              </a>
            </div>
            <p className="feedback-note">Opens GitHub, where a free account is needed. Please don't include personal details.</p>
          </section>
          <p className="version">
            Measure Twice <span>v{__APP_VERSION__}</span> ·{' '}
            <a href="https://github.com/lance6x5/diy-calc-suite/blob/main/CHANGELOG.md">Changelog</a>
          </p>
          <p className="visits no-print" aria-live="polite" hidden={!visits}>
            {visits?.label}
          </p>
          <p className="studio-credit no-print">
            <img src={`${import.meta.env.BASE_URL}silverlight-mark.svg`} alt="" width="16" height="16" />
            <span>A Silverlight DevTech project</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Silverlight DevTech</span>
            <span aria-hidden="true">·</span>
            <a href="https://github.com/lance6x5/diy-calc-suite/blob/main/LICENSE.md">Noncommercial license</a>
            <span aria-hidden="true">·</span>
            <a href="https://lance6x5.github.io/">More apps</a>
          </p>
        </div>
      </footer>
    </>
  );
}
