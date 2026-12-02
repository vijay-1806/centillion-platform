import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { siteData } from '../data/siteData';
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

export function Workbench({ ref }: { ref: Ref<WorkbenchControls> }) {
  const reduced = useReducedMotion();
  const [tab, setTab] = useState<Tab>('ontology');
  const [enabled, setEnabled] = useState(lineage.filter(node => node.kind === 'source').map(node => node.id));
  const [users, setUsers] = useState(750);
  const [pipelines, setPipelines] = useState(80);
  const [policy, setPolicy] = useState([true, false, false]);
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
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
    <div ref={tabs} role="tablist" aria-label="Workbench simulator" className="wb-tabs">
      {(['ontology', 'governance'] as const).map((id, i) => <button id={'tab-' + id} key={id} role="tab" aria-selected={tab === id} aria-controls={'panel-' + id} tabIndex={tab === id ? 0 : -1}
        onClick={() => setTab(id)} onKeyDown={event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const index = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - i;
          setTab(index ? 'governance' : 'ontology');
          tabs.current?.querySelectorAll('button')[index].focus();
        }}>{tab === id && <motion.span className="tab-surface" layoutId={reduced ? undefined : 'workbench-active-tab'}
          transition={{ type: 'spring', stiffness: 520, damping: 42 }}><i /></motion.span>}
          <span className="tab-label">{siteData.ui.tabs[i]}</span></button>)}
    </div>
    <div role="tabpanel" id="panel-ontology" aria-labelledby="tab-ontology" hidden={tab !== 'ontology'}>
      {tab === 'ontology' && <OntologyWorkbench enabled={enabled} toggle={id => setEnabled(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])}/>}
    </div>
    <div role="tabpanel" id="panel-governance" aria-labelledby="tab-governance" hidden={tab !== 'governance'}>
      <div className="wb-grid"><div className="wb-pane"><h3>Platform capacity</h3>
        <label className="wb-slider">{siteData.ui.capacity[0]} <b>{users.toLocaleString('en-US')}</b><input type="range" min={50} max={5000} value={users} onChange={e => setUsers(e.target.valueAsNumber)}/><small>50 — 5,000</small></label>
        <label className="wb-slider">{siteData.ui.capacity[1]} <b>{pipelines}</b><input type="range" min={10} max={500} value={pipelines} onChange={e => setPipelines(e.target.valueAsNumber)}/><small>10 — 500</small></label>
      </div><div className="wb-pane"><h3>Governance policies</h3>
        {policies.map((name, i) => <button key={name} role="switch" aria-checked={policy[i]} data-control-index={i} className="wb-policy" onClick={() => setPolicy(values => values.map((v, j) => i === j ? !v : v))}>{name}<b aria-hidden="true">{policy[i] ? '[ ● ENABLED ]' : '[ ○ BYPASSED ]'}</b></button>)}
      </div><div className="wb-pane"><h3>Projected outcomes</h3>
        <Meter label="Cost Efficiency" value={efficiency} max={100} unit="%"/><Meter label="Governance Compliance Score" value={compliance} max={100} unit="/100"/><Meter label="Projected Production ROI" value={roi} max={160} unit="%"/>
      </div></div>
    </div>
  </section>;
}
