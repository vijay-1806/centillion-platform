import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { ArchitectureTabs } from './ArchitectureTabs';
import { jumpTo } from './inspectorActions';
import { architectures, scopes, siteData } from '../data/siteData';
import { ScrollTrigger, scrollToPosition } from '../scrollMotion';
import './workbench.css';
import { OntologyWorkbench } from './OntologyWorkbench';

const { lineage, policies, presets, title } = siteData.workbench;
export type Tab = 'ontology' | 'governance';
export interface WorkbenchControls { runPreset: (index: number) => void; reveal: (tab: Tab, after: () => void) => void }

function Meter({ label, value, max, unit }: { label: string; value: number; max: number; unit: string }) {
  return <div className="wb-meter"><div><span>{label}</span><b>{value}{unit}</b></div>
    <svg className="wb-bar" viewBox="0 0 100 5" preserveAspectRatio="none" role="meter"
      aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <rect width="100" height="5" fill="var(--mono-border)" />
      <rect width={100 * value / max} height="5" fill="currentColor" />
    </svg></div>;
}

export function Workbench({ ref, setScenario }: { ref: Ref<WorkbenchControls>; setScenario:(i:number)=>void }) {
  const [presetIndex, setPreset] = useState(0);
  const architecture = architectures[presetIndex];
  function loadArchitecture(i:number) {
    const next = architectures[i];
    setPreset(i);
    setEnabled(next.nodes.filter(node=>node.kind==='source').map(node=>node.id));
    setScenario(next.scenario);
    setTab('ontology');
  }
  const [tab, setTab] = useState<Tab>('ontology');
  const [enabled, setEnabled] = useState(lineage.filter(node => node.kind === 'source').map(node => node.id));
  const [users, setUsers] = useState(750);
  const [pipelines, setPipelines] = useState(80);
  const [policy, setPolicy] = useState([true, false, false]);
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    reveal(nextTab, after) {
      setTab(nextTab);
      requestAnimationFrame(() => {
        if (root.current) scrollToPosition(root.current, after);
      });
    },
    runPreset(index) {
      const preset = presets[index];
      if (!preset) return;
      if (preset.feeds) {
        loadArchitecture(0);
        setEnabled([...preset.feeds]);
        setTab('ontology');
      } else if (preset.policies) {
        setUsers(preset.users);
        setPipelines(preset.pipelines);
        setPolicy([...preset.policies]);
        setTab('governance');
      }
      requestAnimationFrame(() => {
        if (root.current) scrollToPosition(root.current, () => root.current?.focus({ preventScroll: true }));
      });
    },
  }));
  const load = 0.4 * (users - 50) / 4950 + 0.6 * (pipelines - 10) / 490;
  const [rbac, finops, gate] = policy.map(Number);
  const efficiency = Math.round(66 - 21 * load + 24 * finops + 7 * gate);
  const compliance = Math.round(48 - 13 * load + 30 * rbac + 8 * finops + 14 * gate);
  const roi = Math.round(60 + 28 * (users / 5000) - 36 * (pipelines / 500) + 34 * finops + 28 * gate + 9 * rbac);

  return <section className="workbench" ref={root} tabIndex={-1} aria-labelledby="wb-title">
    <header className="wb-head"><h2 id="wb-title">{title}</h2><span>SIMULATION</span></header>
    <div className="ops-toolbar" role="group" aria-label="Architecture presets">
      {architectures.map((a,i)=><button key={a.name} id={'architecture-'+i} aria-pressed={i===presetIndex} onClick={()=>loadArchitecture(i)}>{a.name}</button>)}
    </div>
    <div className="preset-detail">
      <p className="eyebrow">Centillion / Reference flow · Simulated data only</p>
      <p>{architecture.flow}</p>
      <p><strong>Governance review · </strong>{scopes[architecture.scope].governance}</p>
      <button className="mt-2" onClick={()=>{ setScenario(architecture.scenario); jumpTo('scenario-title'); }}>
        Stress test / {siteData.workbench.scenarios[architecture.scenario].name} ↗
      </button>
    </div>
    <ArchitectureTabs label="Workbench simulator" ids={['ontology','governance']} labels={siteData.ui.tabs}
      active={tab==='ontology'?0:1} select={i=>setTab(i?'governance':'ontology')}/>
    <div role="tabpanel" id="panel-ontology" aria-labelledby="tab-ontology" hidden={tab !== 'ontology'}>
      {tab === 'ontology' && <OntologyWorkbench key={presetIndex} nodes={architecture.nodes} enabled={enabled} toggle={id => setEnabled(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])}/>}
    </div>
    <div role="tabpanel" id="panel-governance" aria-labelledby="tab-governance" hidden={tab !== 'governance'}>
      <div className="wb-grid"><div className="wb-pane"><h3>Platform capacity</h3>
        <label className="wb-slider">{siteData.ui.capacity[0]} <b>{users.toLocaleString('en-US')}</b><input type="range" min={50} max={5000} value={users} onChange={e => setUsers(e.target.valueAsNumber)}/><small>50 — 5,000</small></label>
        <label className="wb-slider">{siteData.ui.capacity[1]} <b>{pipelines}</b><input type="range" min={10} max={500} value={pipelines} onChange={e => setPipelines(e.target.valueAsNumber)}/><small>10 — 500</small></label>
      </div><div className="wb-pane"><h3>Centillion governance policies</h3>
        {policies.map((name, i) => <button key={name} role="switch" aria-checked={policy[i]} data-control-index={i} className="wb-policy" onClick={() => setPolicy(values => values.map((v, j) => i === j ? !v : v))}>{name}<b aria-hidden="true">{policy[i] ? '[ ● ENABLED ]' : '[ ○ BYPASSED ]'}</b></button>)}
      </div><div className="wb-pane"><h3>Projected outcomes</h3>
        <Meter label="Cost Efficiency" value={efficiency} max={100} unit="%"/><Meter label="Governance Compliance Score" value={compliance} max={100} unit="/100"/><Meter label="Projected Production ROI" value={roi} max={160} unit="%"/>
      </div></div>
    </div>
  </section>;
}
