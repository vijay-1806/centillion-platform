import { useEffect, useMemo, useRef, useState } from 'react';
import type { LineageNode } from '../data/siteData';
import { useInspector } from './inspectorActions';
import { useExecutionTrace } from './useExecutionTrace';

function graph(nodes: LineageNode[]) {
  const columns = ['source', 'model', 'action'].map(kind => nodes.filter(node => node.kind === kind));
  const edges = nodes.flatMap(to => to.parents.map(from => ({ from, to: to.id })));
  const positions = new Map(columns.flatMap((column, c) => column.map((node, r) =>
    [node.id, { x: c * 270 + 5, y: r * 48 + (205 - column.length * 48) / 2 + 9 }] as const)));
  return { columns, edges, positions };
}

function relatives(edges: ReturnType<typeof graph>["edges"], start: string, direction: 'up' | 'down') {
  const found = new Set([start]);
  const pending = [start];
  while (pending.length) {
    const id = pending.pop();
    for (const edge of edges) {
      const [from, to] = direction === 'down' ? [edge.from, edge.to] : [edge.to, edge.from];
      if (from === id && !found.has(to)) { found.add(to); pending.push(to); }
    }
  }
  return found;
}

export function OntologyWorkbench({ nodes, enabled, toggle }: { nodes:LineageNode[]; enabled: string[]; toggle: (id: string) => void }) {
  const inspect = useInspector();
  const {columns,edges,positions} = useMemo(()=>graph(nodes),[nodes]);
  const [selected, select] = useState(columns[1][0].id);
  const [tick, setTick] = useState(0);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trace = useExecutionTrace(480);
  useEffect(() => {
    let clock: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(clock);
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) clock = window.setInterval(() => setTick(value => value + 1), 1100);
    });
    observer.observe(root.current!);
    return () => { observer.disconnect(); clearInterval(clock); };
  }, []);
  const node = nodes.find(item => item.id === selected)!;
  const upstream = relatives(edges, selected, 'up');
  const downstream = relatives(edges, selected, 'down');
  const live = new Set(enabled);
  for (const item of nodes) if (item.parents.some(parent => live.has(parent))) live.add(item.id);
  const activeEdges = edges.filter(edge => live.has(edge.from));
  const action = columns[2].find(item => downstream.has(item.id));
  function telemetry(item: LineageNode, ancestors: Set<string>) {
    const sources = columns[0].filter(source => ancestors.has(source.id));
    const count = sources.filter(source => live.has(source.id)).length;
    return {
      count,
      rate: Math.round(item.rate * count / sources.length),
      latency: count ? 4 + count * 3 + ancestors.size : 0,
    };
  }
  const current = telemetry(node, upstream);
  const rate = Math.round(current.rate * (1 + 0.055 * Math.sin(tick * 1.3 + nodes.indexOf(node))));
  const inputCount = current.count;
  const confidence = enabled.length ? Math.round(56 + enabled.length * 9 + Math.min(inputCount, 3) * 2) : 0;
  function execute() {
    if (!action || !rate) return;
    trace.run([
      'BEGIN  ' + action.id + ' · simulated transaction',
      'READ   ' + selected + ' @ ' + rate + ' events/sec',
      'CHECK  Validated ' + Object.keys(node.fields).join(', '),
      'BIND   ' + action.parents.join(' + '),
      'APPLY  ' + action.id + ' against workspace snapshot',
      'COMMIT Action recorded in simulated audit log',
    ]);
  }
  return <div>
    <div className="feed-strip"><span className="eyebrow">Ingestion</span>{columns[0].map(feed =>
      <button key={feed.id} aria-label={'Toggle ' + feed.id} aria-pressed={enabled.includes(feed.id)} onClick={() => toggle(feed.id)}>
        {feed.id.split('_')[0]} {enabled.includes(feed.id) ? '[ ● ENABLED ]' : '[ ○ BYPASSED ]'}
      </button>)}</div>
    <div className="explorer-grid">
      <div className="graph-pane" ref={root}>
        <div className="module-caption"><h3>Data lineage explorer</h3><span>{activeEdges.length} active links</span></div>
        <div className="dag-scroll" data-lenis-prevent-horizontal>
          <div className="dag"><div className="dag-head"><span>Raw ingestion</span><span>Ontology objects</span><span>AIP actions</span></div>
            <div className="dag-body"><svg viewBox="0 0 770 205" preserveAspectRatio="none" aria-hidden="true">
              <defs>{['lit','dim'].map(type => <marker key={type} id={'arrow-' + type} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" className={type}/></marker>)}</defs>
              {edges.map(edge => {
                const a = positions.get(edge.from)!, b = positions.get(edge.to)!;
                const lit = (upstream.has(edge.from) && upstream.has(edge.to)) || (downstream.has(edge.from) && downstream.has(edge.to));
                const path = 'M' + (a.x + 216) + ',' + (a.y + 15) + ' C' + (a.x + 247) + ',' + (a.y + 15) + ' ' + (b.x - 28) + ',' + (b.y + 15) + ' ' + (b.x - 2) + ',' + (b.y + 15);
                return <g key={edge.from + edge.to}><path d={path} className={lit ? 'line-lit' : 'line-dim'} markerEnd={'url(#arrow-' + (lit ? 'lit' : 'dim') + ')'} />
                  {visible && live.has(edge.from) && <g className="wb-packet">
                    <rect x="-4" y="-4" width="8" height="8" className="lit pulse-halo" />
                    <rect x="-2" y="-2" width="4" height="4" className="lit" />
                    <animateMotion path={path} begin={-(positions.get(edge.from)!.y / 85) + 's'} dur="2s" repeatCount="indefinite"/>
                  </g>}</g>;
              })}
            </svg>
            {nodes.map(item => {
              const pos = positions.get(item.id)!;
              return <button key={item.id} style={{ left: pos.x / 770 * 100 + '%', top: pos.y }}
                className={upstream.has(item.id) || downstream.has(item.id) ? 'related' : ''} aria-pressed={item.id === selected}
                id={'lineage-' + item.id} onClick={() => {
                    select(item.id);
                    const sample = telemetry(item, relatives(edges, item.id, 'up'));
                    inspect({
                      title: item.id,
                      fields: { workspace:'Simulation', schema: item.fields, input_sources: item.parents, status: live.has(item.id) ? 'Streaming' : 'Standby',
                        latency_ms: sample.latency },
                      rate: sample.rate,
                    });
                  }}>{item.id}</button>;
            })}</div>
          </div>
        </div>
        <div className="trace-head"><h3>Execution trace · UTC</h3><span>{trace.running ? 'Executing' : trace.lines.length ? 'Committed' : 'Monitoring'}</span></div>
        <pre className="console" role="log">{trace.lines.join('\n') || 'SESSION    Simulated workspace initialized\nLINEAGE    ' + nodes.length + ' nodes indexed / ' + activeEdges.length + ' active links\nACTION     Select a node to inspect or execute its downstream action.'}</pre>
      </div>
      <aside className="inspector"><h3>Schema & telemetry</h3><strong>{selected}</strong>
        <pre>{JSON.stringify(node.fields, null, 2)}</pre>
        <dl><dt>Throughput</dt><dd>{rate.toLocaleString('en-US')} events/sec</dd><dt>Latency</dt><dd>{current.latency} ms</dd><dt>Confidence</dt><dd>{rate ? confidence : 0}%</dd></dl>
        <small>Recommended action</small><p>{rate ? action?.id : 'Awaiting upstream feed'}</p>
        <button disabled={!rate || trace.running} onClick={execute}>[ ▶ Execute AIP action ]</button>
      </aside>
    </div></div>;
}
