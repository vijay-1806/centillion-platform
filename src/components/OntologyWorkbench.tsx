import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronRight, Download, FileCode2, Folder, Play, X } from 'lucide-react';
import type { LineageNode } from '../data/siteData';
import { MOTION_RULES, prefersReducedMotion, withViewTransition } from '../design/motion';
import { RollText } from './RollText';
import { useExecutionTrace } from './useExecutionTrace';

const BOARD_W = 770;
const BOARD_H = 240;

interface SimNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  anchorX: number;
  anchorY: number;
}

function graph(nodes: LineageNode[]) {
  const columns = ['source', 'model', 'action'].map((kind) =>
    nodes.filter((node) => node.kind === kind),
  );
  const edges = nodes.flatMap((to) => to.parents.map((from) => ({ from, to: to.id })));
  const anchors = new Map(
    columns.flatMap((column, c) =>
      column.map(
        (node, r) =>
          [
            node.id,
            {
              x: c * 265 + 115,
              y: r * 54 + (BOARD_H - column.length * 54) / 2 + 27,
            },
          ] as const,
      ),
    ),
  );
  return { columns, edges, anchors };
}

function relatives(
  edges: ReturnType<typeof graph>['edges'],
  start: string,
  direction: 'up' | 'down',
) {
  const found = new Set([start]);
  const pending = [start];
  while (pending.length) {
    const id = pending.pop();
    for (const edge of edges) {
      const [from, to] = direction === 'down' ? [edge.from, edge.to] : [edge.to, edge.from];
      if (from === id && !found.has(to)) {
        found.add(to);
        pending.push(to);
      }
    }
  }
  return found;
}

function useCountUp(target: number, active: boolean, durationMs = 420): number {
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    if (!active || prefersReducedMotion()) {
      currentRef.current = target;
      return;
    }
    const startVal = currentRef.current === target ? 0 : currentRef.current;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(startVal + (target - startVal) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, durationMs]);

  return !active || prefersReducedMotion() ? target : display;
}

function fileExt(kind: LineageNode['kind']): string {
  return kind === 'source' ? '.stream' : kind === 'model' ? '.ont' : '.act';
}

export function OntologyWorkbench({
  nodes,
  enabled,
  toggle,
}: {
  nodes: LineageNode[];
  enabled: string[];
  toggle: (id: string) => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const { columns, edges, anchors } = useMemo(() => graph(nodes), [nodes]);
  const [selected, setSelected] = useState(columns[1][0].id);
  const [hovered, setHovered] = useState<string | null>(null);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    source: true,
    model: true,
    action: true,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [visible, setVisible] = useState(false);

  // Physics positions state (updated at 60fps when settling or dragging)
  const [coords, setCoords] = useState<Array<{ id: string; x: number; y: number }>>(() =>
    nodes.map((n) => {
      const a = anchors.get(n.id) ?? { x: BOARD_W / 2, y: BOARD_H / 2 };
      return { id: n.id, x: a.x, y: a.y };
    }),
  );

  // Typing export schema animation state
  const [exporting, setExporting] = useState(false);
  const [exportLen, setExportLen] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<SimNode[]>([]);
  const dragRef = useRef<{
    id: string;
    lastX: number;
    lastY: number;
    vx: number;
    vy: number;
    moved: boolean;
  } | null>(null);
  const trace = useExecutionTrace(480);

  // Sync physics nodes when architecture preset changes
  useEffect(() => {
    simRef.current = nodes.map((n) => {
      const a = anchors.get(n.id) ?? { x: BOARD_W / 2, y: BOARD_H / 2 };
      return { id: n.id, x: a.x, y: a.y, vx: 0, vy: 0, anchorX: a.x, anchorY: a.y };
    });
    setCoords(simRef.current.map((s) => ({ id: s.id, x: s.x, y: s.y })));
  }, [nodes, anchors]);

  // 2D spring + link-pull physics loop
  useEffect(() => {
    if (reduced || !visible) return;
    let raf = 0;

    const step = () => {
      const sim = simRef.current;
      const byId = new Map(sim.map((s) => [s.id, s]));
      let moving = false;

      for (const s of sim) {
        if (dragRef.current?.id === s.id) continue;
        // Anchor spring back to organized column slot
        s.vx += (s.anchorX - s.x) * 0.045;
        s.vy += (s.anchorY - s.y) * 0.045;
      }

      // Edge spring tug so throwing one node tugs connected nodes
      for (const edge of edges) {
        const a = byId.get(edge.from);
        const b = byId.get(edge.to);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const restX = b.anchorX - a.anchorX;
        const restY = b.anchorY - a.anchorY;
        const fx = (dx - restX) * 0.025;
        const fy = (dy - restY) * 0.025;
        if (dragRef.current?.id !== a.id) {
          a.vx += fx;
          a.vy += fy;
        }
        if (dragRef.current?.id !== b.id) {
          b.vx -= fx;
          b.vy -= fy;
        }
      }

      for (const s of sim) {
        if (dragRef.current?.id === s.id) continue;
        s.vx *= 0.86;
        s.vy *= 0.86;
        if (Math.abs(s.vx) > 0.04 || Math.abs(s.vy) > 0.04 || Math.hypot(s.anchorX - s.x, s.anchorY - s.y) > 0.35) {
          s.x = Math.max(92, Math.min(BOARD_W - 92, s.x + s.vx));
          s.y = Math.max(24, Math.min(BOARD_H - 24, s.y + s.vy));
          moving = true;
        }
      }

      if (moving || dragRef.current) {
        setCoords(sim.map((s) => ({ id: s.id, x: s.x, y: s.y })));
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [edges, reduced, visible]);

  useEffect(() => {
    let clock: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(clock);
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) {
        clock = window.setInterval(() => setTick((v) => v + 1), 1100);
      }
    });
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      clearInterval(clock);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        withViewTransition(() => setDrawerOpen(false));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const node = nodes.find((item) => item.id === selected) ?? nodes[0];
  const focusId = hovered ?? node.id;
  const upstream = relatives(edges, focusId, 'up');
  const downstream = relatives(edges, focusId, 'down');

  const live = new Set(enabled);
  for (const item of nodes) {
    if (item.parents.some((parent) => live.has(parent))) live.add(item.id);
  }
  const activeEdges = edges.filter((edge) => live.has(edge.from));
  const action = columns[2].find((item) => relatives(edges, node.id, 'down').has(item.id));

  function telemetry(item: LineageNode, ancestors: Set<string>) {
    const sources = columns[0].filter((source) => ancestors.has(source.id));
    const count = sources.filter((source) => live.has(source.id)).length;
    return {
      count,
      rate: sources.length ? Math.round((item.rate * count) / sources.length) : item.rate,
      latency: count ? 4 + count * 3 + ancestors.size : 0,
    };
  }

  const current = telemetry(node, relatives(edges, node.id, 'up'));
  const rate = Math.round(
    current.rate * (1 + 0.055 * Math.sin(tick * 1.3 + nodes.indexOf(node))),
  );
  const confidence = enabled.length
    ? Math.round(56 + enabled.length * 9 + Math.min(current.count, 3) * 2)
    : 0;

  const animatedRate = useCountUp(rate, drawerOpen);
  const animatedLatency = useCountUp(current.latency, drawerOpen);
  const animatedConfidence = useCountUp(rate ? confidence : 0, drawerOpen);

  function openNodeDrawer(id: string) {
    withViewTransition(() => {
      setSelected(id);
      setDrawerOpen(true);
    });
  }

  function closeNodeDrawer() {
    withViewTransition(() => setDrawerOpen(false));
  }

  function execute() {
    if (!action || !rate) return;
    trace.run([
      `BEGIN  ${action.id} · simulated transaction`,
      `READ   ${node.id} @ ${rate} events/sec`,
      `CHECK  Validated ${Object.keys(node.fields).join(', ')}`,
      `BIND   ${action.parents.join(' + ')}`,
      `APPLY  ${action.id} against workspace snapshot`,
      'COMMIT Action recorded in simulated audit log',
    ]);
  }

  const fullExportSchema = useMemo(
    () =>
      [
        `// CENTILLION ONTOLOGY EXPORT // ${nodes.length} OBJECTS`,
        ...nodes.map(
          (n) =>
            `export interface ${n.id.replace('()', '')} {\n` +
            Object.entries(n.fields)
              .map(([k, v]) => `  ${k}: ${v ?? 'unknown'};`)
              .join('\n') +
            `\n}`,
        ),
      ].join('\n\n'),
    [nodes],
  );

  // Typing animation for Export Schema ending
  useEffect(() => {
    if (!exporting || reduced) return;
    let raf = 0;
    let cur = 0;
    const tickExport = () => {
      cur = Math.min(fullExportSchema.length, cur + 14);
      setExportLen(cur);
      if (cur < fullExportSchema.length) raf = requestAnimationFrame(tickExport);
    };
    raf = requestAnimationFrame(tickExport);
    return () => cancelAnimationFrame(raf);
  }, [exporting, fullExportSchema, reduced]);

  const visibleExportLen = reduced ? fullExportSchema.length : exportLen;

  const posMap = new Map(coords.map((c) => [c.id, c]));

  const schemaLines = [
    `// ${node.kind.toUpperCase()} // ${node.id}${fileExt(node.kind)}`,
    `type ${node.id.replace('()', '')} {`,
    ...Object.entries(node.fields).map(([k, v]) => `  ${k}: ${v ?? 'unknown'};`),
    `  parents: [${node.parents.length ? node.parents.join(', ') : 'root_stream'}];`,
    '}',
  ];

  const folderMeta: Array<{ kind: LineageNode['kind']; label: string; items: LineageNode[] }> = [
    { kind: 'source', label: 'sources/', items: columns[0] },
    { kind: 'model', label: 'ontology/', items: columns[1] },
    { kind: 'action', label: 'actions/', items: columns[2] },
  ];

  return (
    <div ref={root}>
      <div className="ds-feed-bar">
        <span className="ds-type-micro mr-2">Ingestion feeds</span>
        {columns[0].map((feed) => {
          const isOn = enabled.includes(feed.id);
          return (
            <button
              key={feed.id}
              type="button"
              data-ds
              className="ds-chip"
              aria-label={`Toggle ${feed.id}`}
              aria-pressed={isOn}
              onClick={() => toggle(feed.id)}
            >
              <span>{feed.id.split('_')[0]}</span>
              <span>{isOn ? '● ON' : '○ OFF'}</span>
            </button>
          );
        })}
      </div>

      <div className="ds-ide-shell">
        <aside className="ds-ide-sidebar" aria-label="Ontology file explorer">
          <div className="flex items-center justify-between">
            <span className="ds-type-micro">EXPLORER</span>
            <span className="ds-type-micro">{nodes.length} FILES</span>
          </div>

          {folderMeta.map((folder) => {
            const expanded = openFolders[folder.kind];
            return (
              <div key={folder.kind}>
                <button
                  type="button"
                  data-ds
                  className="ds-ide-folder-btn"
                  aria-expanded={expanded}
                  onClick={() =>
                    setOpenFolders((prev) => ({ ...prev, [folder.kind]: !prev[folder.kind] }))
                  }
                >
                  {expanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{folder.label}</span>
                </button>

                {expanded && (
                  <ul className="ds-ide-file-list" role="tree">
                    {folder.items.map((item) => (
                      <li key={item.id} role="treeitem" aria-selected={item.id === node.id}>
                        <button
                          type="button"
                          data-ds
                          className="ds-ide-file"
                          aria-selected={item.id === node.id}
                          onMouseEnter={() => setHovered(item.id)}
                          onMouseLeave={() => setHovered(null)}
                          onClick={() => setSelected(item.id)}
                        >
                          <FileCode2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {item.id}
                            {fileExt(item.kind)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </aside>

        <div className="min-w-0">
          <div className="ds-dag-canvas" data-lenis-prevent-horizontal>
            <div className="ds-dag-board">
              <div className="ds-dag-cols">
                <span>01 / Raw Ingestion</span>
                <span>02 / Ontology Objects</span>
                <span>03 / AIP Actions</span>
              </div>

              <div
                ref={diagramRef}
                className="ds-dag-diagram"
                style={{ height: BOARD_H }}
                onPointerMove={(e) => {
                  const d = dragRef.current;
                  const box = diagramRef.current?.getBoundingClientRect();
                  if (!d || !box) return;
                  const scaleX = BOARD_W / Math.max(1, box.width);
                  const scaleY = BOARD_H / Math.max(1, box.height);
                  const dx = (e.clientX - d.lastX) * scaleX;
                  const dy = (e.clientY - d.lastY) * scaleY;
                  if (Math.hypot(dx, dy) > 2) d.moved = true;
                  d.vx = dx * 0.8;
                  d.vy = dy * 0.8;
                  d.lastX = e.clientX;
                  d.lastY = e.clientY;
                  const simNode = simRef.current.find((s) => s.id === d.id);
                  if (simNode) {
                    simNode.x = Math.max(92, Math.min(BOARD_W - 92, simNode.x + dx));
                    simNode.y = Math.max(24, Math.min(BOARD_H - 24, simNode.y + dy));
                    simNode.vx = d.vx;
                    simNode.vy = d.vy;
                  }
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerCancel={() => {
                  dragRef.current = null;
                }}
              >
                <svg viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <marker
                      id="ds-arrow-lit"
                      viewBox="0 0 8 8"
                      refX="7"
                      refY="4"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M0 0 L8 4 L0 8 Z" fill="#000000" />
                    </marker>
                    <marker
                      id="ds-arrow-dim"
                      viewBox="0 0 8 8"
                      refX="7"
                      refY="4"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M0 0 L8 4 L0 8 Z" fill="#D4D4D8" />
                    </marker>
                  </defs>

                  {edges.map((edge) => {
                    const a = posMap.get(edge.from);
                    const b = posMap.get(edge.to);
                    if (!a || !b) return null;
                    const lit =
                      (upstream.has(edge.from) && upstream.has(edge.to)) ||
                      (downstream.has(edge.from) && downstream.has(edge.to));
                    const isHoverGlow = Boolean(hovered && lit);
                    const x1 = a.x + 86;
                    const y1 = a.y;
                    const x2 = b.x - 86;
                    const y2 = b.y;
                    const cx = (x1 + x2) / 2;
                    const path = `M${x1.toFixed(1)},${y1.toFixed(1)} C${cx.toFixed(
                      1,
                    )},${y1.toFixed(1)} ${cx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(
                      1,
                    )},${y2.toFixed(1)}`;

                    return (
                      <g key={edge.from + edge.to}>
                        <path
                          d={path}
                          className={
                            isHoverGlow
                              ? 'ds-dag-edge-glow'
                              : lit
                                ? 'ds-dag-edge-lit'
                                : 'ds-dag-edge-dim'
                          }
                          markerEnd={`url(#ds-arrow-${lit ? 'lit' : 'dim'})`}
                        />
                        {!reduced && visible && live.has(edge.from) && (
                          <g className="wb-packet">
                            <circle r="5" className="ds-dag-particle-halo" />
                            <circle r="2.6" className="ds-dag-particle" />
                            <animateMotion
                              path={path}
                              begin={`${-a.y / 85}s`}
                              dur={isHoverGlow ? '1.35s' : '2.1s'}
                              repeatCount="indefinite"
                            />
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {nodes.map((item) => {
                  const pos = posMap.get(item.id) ?? { x: 115, y: 80 };
                  const isRelated = upstream.has(item.id) || downstream.has(item.id);
                  const isHoverChain = Boolean(hovered && isRelated);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-ds
                      data-cursor="DRAG"
                      id={`lineage-${item.id}`}
                      style={{
                        left: `${(pos.x / BOARD_W) * 100}%`,
                        top: `${(pos.y / BOARD_H) * 100}%`,
                      }}
                      className={`ds-dag-node ${isRelated ? 'is-related' : ''} ${
                        isHoverChain ? 'is-hovered-chain' : ''
                      }`}
                      aria-pressed={item.id === node.id}
                      onMouseEnter={() => setHovered(item.id)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(item.id)}
                      onBlur={() => setHovered(null)}
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        dragRef.current = {
                          id: item.id,
                          lastX: e.clientX,
                          lastY: e.clientY,
                          vx: 0,
                          vy: 0,
                          moved: false,
                        };
                      }}
                      onClick={() => {
                        if (dragRef.current?.moved) return;
                        openNodeDrawer(item.id);
                      }}
                    >
                      {item.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Line-Numbered Schema Preview */}
          <div className="ds-ide-code-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="ds-type-micro">
                SCHEMA // {node.id}
                {fileExt(node.kind)}
              </span>
              <span className="ds-type-micro">
                {activeEdges.length} ACTIVE LINKS · DRAG &amp; THROW NODES OR CLICK FOR DRAWER
              </span>
            </div>
            <pre className="ds-ide-code-lines" aria-label="Ontology schema with line numbers">
              {schemaLines.map((line, i) => (
                <div key={`${node.id}-${i}`} className="ds-ide-code-line">
                  <span className="ds-ide-lineno">{String(i + 1).padStart(2, '0')}</span>
                  <code>{line}</code>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>

      {/* Ending: Export Schema Typing Animation */}
      <div className="ds-workbench-foot">
        <span className="ds-type-micro">
          SELECTED: {node.id} · {rate.toLocaleString('en-US')} EVENTS/SEC
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-ds
            data-cursor="OPEN"
            className="ds-chip"
            onClick={() => openNodeDrawer(node.id)}
          >
            Open telemetry drawer ↗
          </button>
          <button
            type="button"
            data-ds
            data-magnetic
            data-cursor="OPEN"
            className="ds-btn-primary py-2 px-4"
            onClick={() => {
              setExporting(true);
              setExportLen(reduced ? fullExportSchema.length : 0);
            }}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <RollText text="Export schema" />
          </button>
        </div>
      </div>

      {exporting && (
        <div className="p-4 border-t border-[var(--ds-border)] bg-[var(--ds-surface)]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="ds-type-micro">
              centillion@ontology:~$ tsc --emitDeclaration ontology.d.ts
            </span>
            <button
              type="button"
              data-ds
              className="ds-chip"
              onClick={() => setExporting(false)}
            >
              Close export
            </button>
          </div>
          <pre className="ds-drawer-pre max-h-52 overflow-auto" aria-live="polite">
            {fullExportSchema.slice(0, visibleExportLen)}
            {visibleExportLen < fullExportSchema.length ? '▌' : ''}
          </pre>
        </div>
      )}

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="ds-drawer-backdrop"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeNodeDrawer();
            }}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={`Lineage inspector for ${node.id}`}
              data-lenis-prevent
              className="ds-drawer"
              initial={reduced ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reduced ? undefined : { x: '100%' }}
              transition={MOTION_RULES.spring.snappy}
            >
              <div className="ds-drawer-head">
                <div>
                  <span className="ds-type-micro">
                    {node.kind.toUpperCase()} // {live.has(node.id) ? 'STREAMING' : 'STANDBY'}
                  </span>
                  <h3 className="ds-type-h3 mt-1">{node.id}</h3>
                </div>
                <button
                  type="button"
                  data-ds
                  className="hero-node-close"
                  aria-label="Close telemetry drawer"
                  onClick={closeNodeDrawer}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="ds-drawer-body">
                <div className="ds-drawer-kpis">
                  <div className="ds-drawer-kpi">
                    <span>Throughput</span>
                    <strong>{animatedRate.toLocaleString('en-US')}/s</strong>
                  </div>
                  <div className="ds-drawer-kpi">
                    <span>Latency</span>
                    <strong>{animatedLatency} ms</strong>
                  </div>
                  <div className="ds-drawer-kpi">
                    <span>Confidence</span>
                    <strong>{animatedConfidence}%</strong>
                  </div>
                </div>

                <div>
                  <span className="ds-type-micro block mb-2">Schema definition</span>
                  <pre className="ds-drawer-pre">{JSON.stringify(node.fields, null, 2)}</pre>
                </div>

                <div>
                  <span className="ds-type-micro block mb-2">Recommended AIP action</span>
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--ds-border)] rounded-[var(--ds-radius-sm)] p-3">
                    <strong className="font-mono text-xs">
                      {rate ? action?.id ?? 'No downstream action' : 'Awaiting upstream feed'}
                    </strong>
                    <button
                      type="button"
                      data-ds
                      data-magnetic
                      className="ds-btn-primary"
                      disabled={!rate || !action || trace.running}
                      onClick={execute}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Execute AIP action</span>
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="ds-type-micro">Execution trace · UTC</span>
                    <span className="ds-type-micro">
                      {trace.running ? 'Executing' : trace.lines.length ? 'Committed' : 'Ready'}
                    </span>
                  </div>
                  <pre className="ds-drawer-pre" role="log">
                    {trace.lines.join('\n') ||
                      `SESSION  Simulated workspace ready\nNODE     ${node.id} (${node.parents.length} upstream parents)\nACTION   Click Execute AIP action to run trace.`}
                  </pre>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
