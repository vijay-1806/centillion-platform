import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { scopes, siteData } from '../data/siteData';
import { useInspector } from './inspectorActions';

const { projects, contact, verticals, skills, workbench: { scales } } = siteData;

type UseCase = (typeof verticals)[number]['useCases'][number];

export function EngagementTerminal() {
  const inspect = useInspector();
  const reduced = useReducedMotion();
  const [ids, setIds] = useState(scopes[0].projects);
  const [industry, setIndustry] = useState(0);
  const [useCase, setUseCase] = useState<UseCase>();
  const [scaleIndex, setScale] = useState(0);
  const [organization, setOrganization] = useState('');
  const [objective, setObjective] = useState('');
  const [copiedBrief, setCopiedBrief] = useState('');
  const [copyError, setCopyError] = useState(false);

  const scope = scopes[industry];

  function chooseIndustry(i: number, item?: UseCase) {
    if (i < 0 || i >= scopes.length) return;
    setUseCase(item);
    setIndustry(i);
    setIds(scopes[i].projects);
  }

  useEffect(() => {
    const section = document.getElementById('contact');
    const add = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (projects.some((project) => project.id === id)) {
        setIds((current) => (current.includes(id) ? current : [...current, id]));
      }
    };
    const change = (event: Event) => {
      const detail = (event as CustomEvent<{ industry: number; useCase?: UseCase }>).detail;
      chooseIndustry(detail.industry, detail.useCase);
    };
    section?.addEventListener('scope:add', add);
    section?.addEventListener('scope:industry', change);
    return () => {
      section?.removeEventListener('scope:add', add);
      section?.removeEventListener('scope:industry', change);
    };
  }, []);

  const scale = scales[scaleIndex];
  const selected = projects.filter((project) => ids.includes(project.id));
  const specialties = skills
    .flatMap((group) => group.items)
    .filter((item) => 'scope' in item && item.scope === industry);
  const allCapabilities = [...new Set([...specialties.map((item) => item.name), ...selected.flatMap((p) => p.tech)])];
  const matchingVertical = verticals[industry];

  const brief = [
    'CENTILLION / EXECUTION ARCHITECTURE BRIEF',
    'Organization: ' + (organization.trim() || 'Unspecified'),
    'Operational objective: ' + (objective.trim() || 'Define measurable acceptance criteria during discovery.'),
    '',
    'TARGET INDUSTRY / PRACTICE',
    scope.name,
    'Potential scope: ' + (useCase?.name ?? scope.goal),
    ...(useCase ? ['Reference pipeline: ' + useCase.architecture] : []),
    'Integrations to assess: ' + scope.integration,
    'Governance review: ' + scope.governance,
    'Technical capabilities: ' + allCapabilities.join(', '),
    '',
    'DEPLOYMENT',
    scale.name + ' — ' + scale.topology,
    '',
    'DELIVERY SCOPE',
    ...selected.map((project, i) => (i + 1) + '. ' + project.title + '\n   ' + project.architectureFlow.join(' → ')),
    '',
    'ROLLOUT',
    scale.rollout,
    '',
    'READINESS GATE',
    scale.gate,
  ].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedBrief(brief);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  function exportBrief() {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'centillion-execution-architecture-brief.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const mailto =
    'mailto:' +
    contact.email +
    '?subject=' +
    encodeURIComponent('Centillion AIP scope / ' + scope.name + ' / ' + scale.name) +
    '&body=' +
    encodeURIComponent(brief);

  return (
    <section id="contact" className="w-full" aria-labelledby="scope-builder-title">
      <div className="ops-panel">
        <header className="ops-heading">
          <div>
            <p className="eyebrow">05 // Centillion executive readiness</p>
            <h2 id="scope-builder-title">CENTILLION ENGAGEMENT SCOPE BUILDER</h2>
          </div>
          <a href={'mailto:' + contact.email}>{contact.email}</a>
        </header>

        {/* Step 1: Target Industry Selector Matrix */}
        <div className="scope-industry-bar">
          <div className="scope-bar-meta">
            <span className="eyebrow">01 // Select target industry or practice</span>
            <span className="eyebrow">ACTIVE // {scope.name}</span>
          </div>
          <div className="scope-industry-grid" role="group" aria-label="Target industry">
            {scopes.map((item, i) => (
              <button
                key={item.name}
                id={'scope-industry-' + i}
                type="button"
                aria-pressed={i === industry}
                className="scope-industry-pill"
                onClick={() => chooseIndustry(i)}
              >
                <span className="eyebrow">0{i + 1}</span>
                <strong>{item.name}</strong>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Dynamic Portrait Scope Breakdown Cards */}
        <motion.div
          key={scope.name + (useCase?.name ?? '') + scaleIndex}
          initial={reduced ? false : { opacity: 0.65, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="scope-portrait-grid"
          aria-live="polite"
        >
          <article className="scope-portrait-card bg-arch-grid">
            <header className="scope-card-head">
              <span className="eyebrow">SCOPE // 01</span>
              <h4>POTENTIAL ENGAGEMENT SCOPE</h4>
            </header>
            <div className="scope-card-body">
              <p className="scope-card-lead">{useCase?.name ?? scope.goal}</p>
              {useCase && <p className="scope-card-sub">{useCase.architecture}</p>}
              {matchingVertical && (
                <div className="scope-usecase-pills">
                  <span className="eyebrow">Attach vertical blueprint</span>
                  {matchingVertical.useCases.map((uc) => (
                    <button
                      key={uc.name}
                      type="button"
                      aria-pressed={useCase?.name === uc.name}
                      onClick={() => setUseCase((current) => (current?.name === uc.name ? undefined : uc))}
                    >
                      {uc.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <footer className="scope-card-foot">
              <span>{scope.name}</span>
            </footer>
          </article>

          <article className="scope-portrait-card">
            <header className="scope-card-head">
              <span className="eyebrow">OFFERINGS // 02</span>
              <h4>ARCHITECTURE OFFERINGS</h4>
            </header>
            <div className="scope-card-body">
              {selected.length ? (
                <ul className="scope-offering-summary">
                  {selected.map((project) => (
                    <li key={project.id}>
                      <strong>{project.id} // {project.title}</strong>
                      <span>{project.architectureFlow.join(' → ')}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="scope-card-sub">Select one or more target offerings below to populate delivery stages.</p>
              )}
            </div>
            <footer className="scope-card-foot">
              <span>{selected.length} OF {projects.length} SELECTED</span>
            </footer>
          </article>

          <article className="scope-portrait-card">
            <header className="scope-card-head">
              <span className="eyebrow">INTEGRATION // 03</span>
              <h4>INTEGRATION &amp; DEPLOYMENT</h4>
            </header>
            <div className="scope-card-body">
              <p className="scope-card-lead">{scope.integration}</p>
              <dl className="scope-card-dl">
                <div>
                  <dt>Scale</dt>
                  <dd>{scale.name}</dd>
                </div>
                <div>
                  <dt>Topology</dt>
                  <dd>{scale.topology}</dd>
                </div>
                <div>
                  <dt>Rollout</dt>
                  <dd>{scale.rollout}</dd>
                </div>
              </dl>
            </div>
            <footer className="scope-card-foot">
              <span>TOPOLOGY // {scale.name}</span>
            </footer>
          </article>

          <article className="scope-portrait-card">
            <header className="scope-card-head">
              <span className="eyebrow">GOVERNANCE // 04</span>
              <h4>GOVERNANCE &amp; CAPABILITIES</h4>
            </header>
            <div className="scope-card-body">
              <p className="scope-card-sub">{scope.governance}</p>
              <p className="scope-card-gate">
                <strong className="eyebrow">Readiness gate: </strong>
                {scale.gate}
              </p>
              <div className="scope-cap-tags">
                {allCapabilities.map((cap) => {
                  const detail = skills.flatMap((g) => g.items).find((item) => item.name === cap);
                  return (
                    <button
                      key={cap}
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() =>
                        inspect({
                          title: cap,
                          fields: {
                            target_industry: scope.name,
                            specification: detail?.impact ?? 'Core Centillion platform capability',
                            governance_context: scope.governance,
                          },
                        })
                      }
                    >
                      {cap} ↗
                    </button>
                  );
                })}
              </div>
            </div>
            <footer className="scope-card-foot">
              <span>{allCapabilities.length} CAPABILITIES</span>
            </footer>
          </article>
        </motion.div>

        {/* Step 3: Interactive Configuration & Brief Output */}
        <div className="blueprint-grid">
          <div className="brief-controls">
            <label>
              Organization
              <input
                maxLength={100}
                value={organization}
                placeholder="Organization name"
                onChange={(e) => setOrganization(e.target.value)}
              />
            </label>
            <label>
              Operational objective
              <textarea
                rows={2}
                maxLength={400}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Define the production outcome"
              />
            </label>
            <label>
              Deployment scale
              <select value={scaleIndex} onChange={(e) => setScale(Number(e.target.value))}>
                {scales.map((item, i) => (
                  <option key={item.name} value={i}>
                    {item.name} — {item.topology}
                  </option>
                ))}
              </select>
            </label>

            <fieldset className="mt-4">
              <legend>Target architecture offerings</legend>
              <div className="offering-portrait-picker">
                {projects.map((project) => {
                  const active = ids.includes(project.id);
                  return (
                    <button
                      key={project.id}
                      type="button"
                      aria-pressed={active}
                      className="offering-picker-card"
                      onClick={() =>
                        setIds((current) =>
                          current.includes(project.id)
                            ? current.filter((id) => id !== project.id)
                            : [...current, project.id],
                        )
                      }
                    >
                      <div className="offering-picker-top">
                        <span className="eyebrow">OFFERING // {project.id}</span>
                        <span>{active ? '[ ● ]' : '[ ○ ]'}</span>
                      </div>
                      <strong>{project.title}</strong>
                      <small>{project.category}</small>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div className="brief-preview">
            <div className="module-caption">
              <h3>Execution architecture brief</h3>
              <span>{selected.length} offerings · Local draft</span>
            </div>
            <pre>{selected.length ? brief : 'Select at least one offering to generate a brief.'}</pre>
            <div className="ops-toolbar">
              <button disabled={!selected.length} onClick={copy}>
                {copiedBrief === brief ? '[ Copied ]' : '[ Copy brief ]'}
              </button>
              <button disabled={!selected.length} onClick={exportBrief}>
                [ Export brief // .txt ]
              </button>
              {!!selected.length && <a href={mailto}>[ Dispatch via email ↗ ]</a>}
            </div>
            {copyError && <p role="status">Clipboard unavailable. Select and copy the brief above.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
