import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ChevronDown, ChevronUp, Play, ShieldCheck } from 'lucide-react';
import { siteData } from '../data/siteData';
import { MOTION_RULES, withViewTransition } from '../design/motion';
import { RollText } from './RollText';
import { useExecutionTrace } from './useExecutionTrace';

const scenarios = siteData.workbench.scenarios;
const metrics = ['P95 latency', 'Compute cost', 'Policy compliance'];
const units = [' ms', ' USD/h', '%'];
const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

function Odometer({ value }: { value: number }) {
  const chars = String(Math.max(0, Math.round(value))).split('');
  return (
    <span className="ds-odometer" aria-label={String(value)}>
      {chars.map((ch, idx) => {
        const digit = Number(ch);
        if (Number.isNaN(digit)) return <span key={idx}>{ch}</span>;
        return (
          <span key={`${chars.length}-${idx}`} className="ds-odometer-digit" aria-hidden="true">
            <span
              className="ds-odometer-reel"
              style={{ transform: `translateY(-${digit * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function ScenarioRun({ scenario }: { scenario: (typeof scenarios)[number] }) {
  const logRef = useRef<HTMLPreElement>(null);
  const [baselineLog, setBaselineLog] = useState<string[]>([]);
  const [showLog, setShowLog] = useState(false);
  const [compareSplit, setCompareSplit] = useState(54);
  const [loadPct, setLoadPct] = useState(35);
  const [healed, setHealed] = useState(false);
  const reduced = Boolean(useReducedMotion());
  const trace = useExecutionTrace(340);
  const { baseline, target, objects, action } = scenario;

  useEffect(() => {
    if (trace.lines.length) return;
    let sample = 0;
    const collect = () => {
      const stamp = new Date().toISOString().slice(11, 23);
      const latency = baseline[0] + Math.round(Math.sin(sample++ * 1.6) * 5);
      const entry = `[${stamp}] BASELINE: p95 ${latency} ms / ${baseline[1]} USD/h / ${baseline[2]}% compliance`;
      setBaselineLog((prev) => [...prev.slice(-5), entry]);
    };
    collect();
    const interval = window.setInterval(collect, 1100);
    return () => window.clearInterval(interval);
  }, [baseline, trace.lines.length]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [trace.lines.length, baselineLog]);

  const stages = [
    `INGEST: ${scenario.event}`,
    `PROFILE: baseline p95 ${baseline[0]} ms`,
    `ONTOLOGY_SYNC: ${objects.toLocaleString('en-US')} objects resolved`,
    'POLICY_CHECK: evaluate execution scope and resource quotas',
    `PLAN: stage ${action}`,
    'CANARY: apply proposed change to sample partition',
    'VERIFY: compare canary throughput and cost',
    'PROMOTE: expand to remaining simulated partitions',
    'AUDIT: attach policy decisions to the run',
    'COMPLETE: production KPI snapshot recorded',
  ];

  const isBroken = loadPct >= 68 && !healed;
  const loadFactor = loadPct / 100;
  const n = trace.lines.length;
  const recovery = [0, -0.32, -0.88, -0.25, 0.17, 0.41, 0.35, 0.66, 0.81, 0.96, 1];

  const value = (metric: number, step: number) => {
    if (healed || step > 0) {
      const progress = healed ? 1 : recovery[step];
      return Math.round(baseline[metric] + (target[metric] - baseline[metric]) * progress);
    }
    // Load slider dynamically stresses unguarded baseline
    if (metric === 0) return Math.round(baseline[0] * (1 + loadFactor * (isBroken ? 1.45 : 0.45)));
    if (metric === 1) return Math.round(baseline[1] * (1 + loadFactor * (isBroken ? 0.95 : 0.3)));
    return Math.max(42, Math.round(baseline[2] - loadFactor * (isBroken ? 28 : 8)));
  };

  const currentLatency = value(0, n);
  const currentCost = value(1, n);
  const currentCompliance = value(2, n);
  const latencyDelta = Math.round(((currentLatency - baseline[0]) / baseline[0]) * 100);

  const projectedSamples = Array.from({ length: stages.length + 1 }, (_, i) => {
    const stepVal = healed || n > 0 ? value(0, i) : Math.round(baseline[0] * (1 + (i / 10) * loadFactor * (isBroken ? 1.4 : 0.4)));
    const y = Math.max(
      24,
      Math.min(
        196,
        118 + ((baseline[0] - stepVal) / Math.max(1, baseline[0] - target[0])) * 64,
      ),
    );
    return [24 + (i / stages.length) * 552, y];
  });

  const activeSamples = n ? projectedSamples.slice(0, n + 1) : projectedSamples;
  const polylineString = activeSamples.map((p) => p.join(',')).join(' ');
  const pathD = activeSamples
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  const areaPoints = `${activeSamples[0][0]},204 ${polylineString} ${
    activeSamples[activeSamples.length - 1][0]
  },204`;

  const triggerSelfHeal = () => {
    setHealed(true);
    trace.run(stages);
  };

  return (
    <motion.div
      key={scenario.name}
      className="ds-stress-stage"
      data-broken={isBroken}
      initial={reduced ? false : { opacity: 0.55, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={MOTION_RULES.spring.gentle}
    >
      <div className="ds-grid items-start">
        <div className="ds-col-5">
          {/* Interactive Load Slider */}
          <div className="ds-load-slider-box">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="ds-type-micro">Traffic Load Simulator</span>
              <strong className="font-mono text-xs">{loadPct * 100} req/s</strong>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={loadPct}
              aria-label="Simulate pipeline traffic load"
              className="w-full cursor-pointer accent-black"
              onChange={(e) => {
                setHealed(false);
                setLoadPct(e.target.valueAsNumber);
              }}
            />
            <div className="flex items-center justify-between mt-1.5 font-mono text-[10px] uppercase opacity-80">
              <span>1,000 req/s (Nominal)</span>
              <span>{isBroken ? 'THRESHOLD BREACHED' : '10,000 req/s'}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="ds-type-micro">Dominant Result · P95 Latency</span>
            <span className="ds-sticker">
              {isBroken
                ? 'PIPELINE BROKEN'
                : healed || n === stages.length
                  ? `${latencyDelta}% RESOLVED`
                  : `${latencyDelta > 0 ? `+${latencyDelta}%` : `${latencyDelta}%`} LOAD`}
            </span>
          </div>

          <div className="ds-stress-hero-numeral" aria-live="polite">
            <Odometer value={currentLatency} />
            <span className="text-[0.34em] font-mono ml-1.5">ms</span>
          </div>

          <p className="ds-type-body mb-0">
            {isBroken ? (
              <span className="inline-flex items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Backpressure threshold exceeded at {loadPct * 100} req/s. Self-heal with Centillion
                AIP.
              </span>
            ) : (
              scenario.event
            )}
          </p>

          <div className="ds-stress-submetrics">
            <div>
              <span className="ds-type-micro block mb-1">Compute Cost</span>
              <strong className="font-display text-2xl font-medium">
                <Odometer value={currentCost} /> <small className="font-mono text-xs">USD/h</small>
              </strong>
            </div>
            <div>
              <span className="ds-type-micro block mb-1">Policy Compliance</span>
              <strong className="font-display text-2xl font-medium">
                <Odometer value={currentCompliance} />
                <small className="font-mono text-xs">%</small>
              </strong>
            </div>
          </div>

          <button
            type="button"
            data-ds
            data-magnetic
            data-cursor="PLAY"
            className="ds-btn-primary"
            disabled={trace.running}
            onClick={triggerSelfHeal}
          >
            {isBroken ? (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <RollText
              text={
                trace.running
                  ? 'Self-healing…'
                  : isBroken
                    ? 'Self-heal with Centillion'
                    : healed
                      ? 'Replay recovery'
                      : 'Run production simulation'
              }
            />
          </button>

          {/* Animated Before / After KPI Table */}
          <table className="ds-kpi-table" aria-label="Before and after KPI comparison">
            <thead>
              <tr>
                <th>KPI</th>
                <th>Before</th>
                <th>{healed || n === stages.length ? 'After' : 'Current'}</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((name, i) => {
                const current = value(i, n);
                const delta =
                  i === 2
                    ? current - baseline[i]
                    : Math.round(((current - baseline[i]) / baseline[i]) * 100);
                return (
                  <tr key={name}>
                    <th>{name}</th>
                    <td>
                      {baseline[i]}
                      {units[i]}
                    </td>
                    <td>
                      <Odometer value={current} />
                      {units[i]}
                    </td>
                    <td>
                      {delta > 0 ? '+' : ''}
                      {delta}
                      {i === 2 ? ' pp' : '%'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="ds-col-7">
          <div className="ds-stress-chart-box">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="ds-type-micro">
                {isBroken
                  ? 'UNBOUNDED QUEUE SPIKE'
                  : n
                    ? `Live execution step ${n} / ${stages.length}`
                    : 'Live load response curve'}
              </span>
              <span className="ds-type-micro">Action: {action}</span>
            </div>

            <svg
              className="ds-stress-svg"
              viewBox="0 0 600 220"
              role="img"
              aria-label={`Simulated latency trend for ${scenario.name}, current p95 ${currentLatency} milliseconds`}
            >
              <defs>
                <linearGradient id="ds-stress-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isBroken ? '#FFFFFF' : '#000000'} stopOpacity="0.18" />
                  <stop offset="100%" stopColor={isBroken ? '#FFFFFF' : '#000000'} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[36, 108, 180].map((y) => (
                <path
                  key={y}
                  d={`M20 ${y} H580`}
                  stroke={isBroken ? '#525252' : '#D4D4D8'}
                  strokeDasharray="3 5"
                  strokeWidth="1"
                />
              ))}

              <polygon points={areaPoints} fill="url(#ds-stress-fill)" />

              <motion.path
                key={`${scenario.name}-${healed}-${isBroken}-${n > 0 ? 'run' : 'idle'}`}
                d={pathD}
                fill="none"
                stroke={isBroken ? '#FFFFFF' : '#000000'}
                strokeWidth={n || isBroken ? 2.6 : 1.8}
                strokeDasharray={n || isBroken ? undefined : '5 4'}
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={reduced || n > 0 ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              />

              {activeSamples.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={i === activeSamples.length - 1 ? 5 : 3}
                  fill={isBroken ? '#000000' : i === activeSamples.length - 1 ? '#FFFFFF' : '#000000'}
                  stroke={isBroken ? '#FFFFFF' : '#000000'}
                  strokeWidth="1.5"
                />
              ))}
            </svg>

            <div className="ds-compare-wrap" data-cursor="DRAG">
              <div className="ds-compare-layer" aria-hidden="true">
                <div>
                  <span className="ds-type-micro block">BEFORE // BASELINE</span>
                  <strong className="font-display text-lg">{baseline[0]} ms</strong>
                </div>
                <div>
                  <span className="ds-type-micro block">COMPUTE</span>
                  <strong className="font-display text-lg">${baseline[1]}/h</strong>
                </div>
                <div>
                  <span className="ds-type-micro block">COMPLIANCE</span>
                  <strong className="font-display text-lg">{baseline[2]}%</strong>
                </div>
              </div>

              <div
                className="ds-compare-layer ds-compare-after"
                style={{ clipPath: `inset(0 0 0 ${compareSplit}%)` }}
                aria-hidden="true"
              >
                <div>
                  <span className="ds-type-micro block text-white">AFTER // CENTILLION</span>
                  <strong className="font-display text-lg">{target[0]} ms</strong>
                </div>
                <div>
                  <span className="ds-type-micro block text-white">COMPUTE</span>
                  <strong className="font-display text-lg">${target[1]}/h</strong>
                </div>
                <div>
                  <span className="ds-type-micro block text-white">COMPLIANCE</span>
                  <strong className="font-display text-lg">{target[2]}%</strong>
                </div>
              </div>

              <div className="ds-compare-handle" style={{ left: `${compareSplit}%` }} aria-hidden="true">
                <span className="ds-compare-knob">↔</span>
              </div>

              <input
                type="range"
                min={5}
                max={95}
                value={compareSplit}
                aria-label="Drag to compare baseline before and Centillion after metrics"
                className="ds-compare-range"
                onChange={(e) => setCompareSplit(e.target.valueAsNumber)}
              />
            </div>

            <div className="ds-stress-log-wrap">
              <button
                type="button"
                data-ds
                className="ds-stress-log-toggle"
                aria-expanded={showLog}
                onClick={() => setShowLog((v) => !v)}
              >
                <span>{showLog ? 'Hide execution log' : 'Inspect execution log'}</span>
                {showLog ? (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              {showLog && (
                <pre ref={logRef} className="ds-drawer-pre mt-3 max-h-44 overflow-auto" role="log">
                  {(n ? trace.lines : baselineLog).join('\n')}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function AIPScenarioSimulator({
  index,
  setIndex,
}: {
  index: number;
  setIndex: (i: number) => void;
}) {
  return (
    <section id="stress-test" className="ds-section" aria-labelledby="scenario-title">
      <div className="ds-container">
        <header data-section-motion className="ds-section-header">
          <div data-section-track className="ds-type-micro">
            <span>04 / 07 — PIPELINE STRESS TEST</span>
          </div>

          <div className="ds-section-header-row">
            <h2 id="scenario-title" data-section-title className="ds-type-h2">
              Real-time <em className="kw-paren">(resilience)</em>{' '}
              <span className="kw-marker">under load.</span>
            </h2>

            <p className="ds-type-lead ds-section-sub">
              Drag traffic load past threshold to trigger pipeline backpressure, then self-heal
              with Centillion AIP.
            </p>
          </div>
        </header>

        <div className="ds-stress-chips" role="group" aria-label="Simulation scenarios">
          {scenarios.map((item, i) => (
            <button
              key={item.name}
              type="button"
              data-ds
              data-cursor="VIEW"
              id={`scenario-option-${i}`}
              className="ds-chip"
              aria-pressed={i === index}
              onClick={() => withViewTransition(() => setIndex(i))}
            >
              {item.name}
            </button>
          ))}
        </div>

        <ScenarioRun key={index} scenario={scenarios[index]} />
      </div>
    </section>
  );
}
