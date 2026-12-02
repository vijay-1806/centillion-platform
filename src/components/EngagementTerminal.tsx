import { useEffect, useState } from 'react';
import { siteData } from '../data/siteData';

const { projects, contact, workbench: { scales } } = siteData;

export function EngagementTerminal() {
  const [ids, setIds] = useState([projects[0].id]);
  const [scaleIndex, setScale] = useState(0);
  const [organization, setOrganization] = useState('');
  const [objective, setObjective] = useState('');
  const [copiedBrief, setCopiedBrief] = useState('');
  const [copyError, setCopyError] = useState(false);
  useEffect(() => {
    const section = document.getElementById('contact');
    const add = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (projects.some(project => project.id === id)) setIds(current => current.includes(id) ? current : [...current, id]);
    };
    section?.addEventListener('scope:add', add);
    return () => section?.removeEventListener('scope:add', add);
  }, []);
  const scale = scales[scaleIndex];
  const selected = projects.filter(project => ids.includes(project.id));
  const brief = [
    'CENTILLION / EXECUTION ARCHITECTURE BRIEF',
    'Organization: ' + (organization.trim() || 'Unspecified'),
    'Operational objective: ' + (objective.trim() || 'Define measurable acceptance criteria during discovery.'),
    '', 'DEPLOYMENT', scale.name + ' — ' + scale.topology,
    '', 'DELIVERY SCOPE', ...selected.map((project, i) =>
      (i + 1) + '. ' + project.title + '\n   ' + project.architectureFlow.join(' → ')),
    '', 'ROLLOUT', scale.rollout, '', 'READINESS GATE', scale.gate,
  ].join('\n');
  async function copy() {
    try { await navigator.clipboard.writeText(brief); setCopiedBrief(brief); setCopyError(false); }
    catch { setCopyError(true); }
  }
  function exportBrief() {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'centillion-execution-architecture-brief.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const mailto = 'mailto:' + contact.email + '?subject=' + encodeURIComponent('Centillion AIP scope / ' + scale.name) + '&body=' + encodeURIComponent(brief);
  return <section id="contact" className="w-full">
    <div className="ops-panel"><header className="ops-heading"><div><p className="eyebrow">04 // Executive readiness</p>
      <h2>AIP engagement scope builder</h2></div><a href={'mailto:' + contact.email}>{contact.email}</a></header>
      <div className="blueprint-grid"><div className="brief-controls">
        <label>Organization<input maxLength={100} value={organization} placeholder="Organization name" onChange={e => setOrganization(e.target.value)}/></label>
        <label>Operational objective<textarea rows={2} maxLength={400} value={objective} onChange={e => setObjective(e.target.value)} placeholder="Define the production outcome"/></label>
        <fieldset><legend>Target offerings</legend>{projects.map(project => <button key={project.id} aria-pressed={ids.includes(project.id)} onClick={() => setIds(current => current.includes(project.id) ? current.filter(id => id !== project.id) : [...current, project.id])}>
          <span>{project.title}</span><span aria-hidden="true">{ids.includes(project.id) ? '[ ● ]' : '[ ○ ]'}</span></button>)}</fieldset>
        <label>Deployment scale<select value={scaleIndex} onChange={e => setScale(Number(e.target.value))}>{scales.map((item,i) => <option key={item.name} value={i}>{item.name}</option>)}</select></label>
      </div><div className="brief-preview"><div className="module-caption"><h3>Execution architecture brief</h3><span>{selected.length} offerings</span></div>
        <pre>{selected.length ? brief : 'Select at least one offering to generate a brief.'}</pre>
        <div className="ops-toolbar"><button disabled={!selected.length} onClick={copy}>{copiedBrief === brief ? '[ Copied ]' : '[ Copy brief ]'}</button>
          <button disabled={!selected.length} onClick={exportBrief}>[ Export brief // .txt ]</button>
          {!!selected.length && <a href={mailto}>[ Dispatch via email ↗ ]</a>}</div>
        {copyError && <p role="status">Clipboard unavailable. Select and copy the brief above.</p>}
      </div></div>
    </div></section>;
}
