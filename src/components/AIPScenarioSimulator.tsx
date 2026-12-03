import { useEffect, useRef, useState } from 'react';
import { BaselineWaveform } from './BaselineWaveform';
import { siteData } from '../data/siteData';
import { useExecutionTrace } from './useExecutionTrace';

const scenarios = siteData.workbench.scenarios;
const metrics = ['P95 latency', 'Compute cost', 'Policy compliance'];
const units = [' ms', ' USD/h', '%'];

function ScenarioRun({ scenario }: { scenario: (typeof scenarios)[number] }) {
  const log = useRef<HTMLPreElement>(null);
  const [baselineLog, setBaselineLog] = useState<string[]>([]);
  const trace = useExecutionTrace(360);
  const { baseline, target, objects, action } = scenario;
  useEffect(() => {
    if (trace.lines.length) return;
    let sample = 0;
    const collect = () => {
      const stamp = new Date().toISOString().slice(11, 23);
      const latency = baseline[0] + Math.round(Math.sin(sample++ * 1.6) * 5);
      const entry = '[' + stamp + '] BASELINE: p95 ' + latency + ' ms / ' + baseline[1] + ' USD/h / ' + baseline[2] + '% compliance';
      setBaselineLog(previous => [...previous.slice(-5), entry]);
    };
    collect();
    const interval = window.setInterval(collect, 1100);
    return () => clearInterval(interval);
  }, [baseline, trace.lines.length]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [trace.lines.length, baselineLog]);
  const stages = [
    'INGEST: ' + scenario.event,
    'PROFILE: baseline p95 ' + baseline[0] + ' ms',
    'ONTOLOGY_SYNC: ' + objects.toLocaleString('en-US') + ' objects resolved',
    'POLICY_CHECK: evaluate execution scope and resource quotas',
    'PLAN: stage ' + action,
    'CANARY: apply proposed change to sample partition',
    'VERIFY: compare canary throughput and cost',
    'PROMOTE: expand to remaining simulated partitions',
    'AUDIT: attach policy decisions to the run',
    'COMPLETE: production KPI snapshot recorded',
  ];
  // Both the KPI table and the plotted series use the same transition curve.
  const recovery = [0, -0.32, -0.88, -0.25, 0.17, 0.41, 0.35, 0.66, 0.81, 0.96, 1];
  const value = (metric: number, step: number) => Math.round(baseline[metric] + (target[metric] - baseline[metric]) * recovery[step]);
  const n = trace.lines.length;
  const samples = Array.from({ length: n + 1 }, (_, i) =>
    [10 + i / stages.length * 500, 52 + (baseline[0] - value(0, i)) / (baseline[0] - target[0]) * 42]);
  return <div className="scenario-grid"><div>
    <p className="scenario-event">{scenario.event}</p>
    <div className="module-caption"><h3>P95 latency / ms</h3><span>{n ? n + ' / ' + stages.length + ' steps' : 'Baseline / ' + baseline[0] + ' ms'}</span></div>
    <svg className="sparkline" viewBox="0 0 520 106" role="img" aria-label={'Simulated latency trend, current p95 ' + value(0, n) + ' milliseconds'}>
      {[12,52,92].map(y => <path key={y} d={'M10 '+y+'H510'} className="gridline"/>)}
      {n ? <>
        <polyline points={samples.map(point => point.join(',')).join(' ')} />
        {samples.map(([x,y], i) => <rect key={i} x={x-2} y={y-2} width="4" height="4"/>)}
      </> : <BaselineWaveform />}
    </svg>
    <table className="kpi-table"><thead><tr><th>KPI</th><th>Before</th><th>{n === stages.length ? 'After' : 'Current'}</th><th>Change</th></tr></thead>
      <tbody>{metrics.map((name,i) => {
        const current = value(i,n);
        const delta = i === 2 ? current - baseline[i] : Math.round((current - baseline[i]) / baseline[i] * 100);
        return <tr key={name}><th>{name}</th><td>{baseline[i]}{units[i]}</td><td>{current}{units[i]}</td><td>{delta > 0 ? '+' : ''}{delta}{i === 2 ? ' pp' : '%'}</td></tr>;
      })}</tbody></table>
  </div><div><div className="trace-head"><h3>Run log / UTC</h3><span>{trace.running ? 'Running' : n ? 'Completed' : 'Baseline streaming'}</span></div>
    <pre ref={log} className="console scenario-log" role="log">{(n ? trace.lines : baselineLog).join('\n')}</pre>
    <button disabled={trace.running} onClick={() => trace.run(stages)}>[ ▶ Run production simulation ]</button>
  </div></div>;
}

export function AIPScenarioSimulator({ index, setIndex }: { index:number; setIndex:(i:number)=>void }) {
  return <section className="ops-panel" aria-labelledby="scenario-title"><header className="ops-heading"><div><p className="eyebrow">Centillion / Scenario lab</p>
    <h2 id="scenario-title">Pipeline stress test</h2></div><span className="eyebrow">Simulation / Illustrative KPIs</span></header>
    <div className="ops-toolbar" role="group" aria-label="Simulation scenarios">{scenarios.map((item, i) =>
      <button key={item.name} id={'scenario-option-' + i} aria-pressed={i === index} onClick={() => setIndex(i)}>{item.name}</button>)}</div>
    <ScenarioRun key={index} scenario={scenarios[index]}/>
  </section>;
}
