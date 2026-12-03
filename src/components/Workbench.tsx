import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { architectures, scopes, siteData } from '../data/siteData';
import { withViewTransition } from '../design/motion';
import { ScrollTrigger, scrollToPosition } from '../scrollMotion';
import { jumpTo } from './inspectorActions';
import { OntologyWorkbench } from './OntologyWorkbench';
import { ScrambleText } from './ScrambleText';
import './workbench.css';

const { lineage, policies, presets } = siteData.workbench;
export type Tab = 'ontology' | 'governance';
export interface WorkbenchControls {
  runPreset: (index: number) => void;
  reveal: (tab: Tab, after: () => void) => void;
}

function Meter({
  label,
  value,
  max,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span>{label}</span>
        <strong className="font-mono">
          {value}
          {unit}
        </strong>
      </div>
      <div
        className="ds-gov-meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div className="ds-gov-meter-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Workbench({
  ref,
  setScenario,
}: {
  ref: Ref<WorkbenchControls>;
  setScenario: (i: number) => void;
}) {
  const [presetIndex, setPreset] = useState(0);
  const [tab, setTab] = useState<Tab>('ontology');
  const [enabled, setEnabled] = useState(
    lineage.filter((node) => node.kind === 'source').map((node) => node.id),
  );
  const [users, setUsers] = useState(750);
  const [pipelines, setPipelines] = useState(80);
  const [policy, setPolicy] = useState([true, false, false]);
  const root = useRef<HTMLElement>(null);

  const architecture = architectures[presetIndex];

  function loadArchitecture(i: number) {
    const next = architectures[i];
    withViewTransition(() => {
      setPreset(i);
      setEnabled(next.nodes.filter((node) => node.kind === 'source').map((node) => node.id));
      setScenario(next.scenario);
      setTab('ontology');
    });
  }

  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
    if (root.current) observer.observe(root.current);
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
        if (root.current) {
          scrollToPosition(root.current, () => root.current?.focus({ preventScroll: true }));
        }
      });
    },
  }));

  const load = (0.4 * (users - 50)) / 4950 + (0.6 * (pipelines - 10)) / 490;
  const [rbac, finops, gate] = policy.map(Number);
  const efficiency = Math.round(66 - 21 * load + 24 * finops + 7 * gate);
  const compliance = Math.round(48 - 13 * load + 30 * rbac + 8 * finops + 14 * gate);
  const roi = Math.round(
    60 + 28 * (users / 5000) - 36 * (pipelines / 500) + 34 * finops + 28 * gate + 9 * rbac,
  );

  return (
    <section
      id="workbench"
      ref={root}
      tabIndex={-1}
      className="ds-section"
      aria-labelledby="wb-title"
    >
      <div className="ds-container">
        <header data-section-motion className="ds-section-header">
          <div data-section-track className="ds-type-micro">
            <ScrambleText text="03 / 07 — LIVE ONTOLOGY WORKBENCH" />
          </div>

          <div className="ds-section-header-row">
            <h2 id="wb-title" data-section-title className="ds-type-h2">
              Lineage &amp; <em className="kw-paren">(governed)</em>{' '}
              <span className="kw-circle">execution.</span>
            </h2>

            <p className="ds-type-lead ds-section-sub">
              Explore live data flows from raw ingestion to semantic ontology objects and
              permissioned AIP actions.
            </p>
          </div>
        </header>

        <div className="ds-workbench-bar">
          <div className="ds-workbench-presets" role="group" aria-label="Architecture presets">
            {architectures.map((arch, i) => (
              <button
                key={arch.name}
                type="button"
                data-ds
                id={`architecture-${i}`}
                className="ds-chip"
                aria-pressed={i === presetIndex}
                onClick={() => loadArchitecture(i)}
              >
                {arch.name}
              </button>
            ))}
          </div>

          <div className="ds-workbench-tabs" role="tablist" aria-label="Workbench simulator">
            {siteData.ui.tabs.map((label, idx) => {
              const id = idx === 0 ? 'ontology' : 'governance';
              const selected = tab === id;
              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  type="button"
                  role="tab"
                  data-ds
                  aria-selected={selected}
                  aria-controls={`panel-${id}`}
                  className="ds-workbench-tab"
                  onClick={() => withViewTransition(() => setTab(id))}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ds-workbench-stage">
          <div className="ds-workbench-summary">
            <div>
              <span className="ds-type-micro block mb-1">
                Reference flow · {scopes[architecture.scope].name}
              </span>
              <p>{architecture.flow}</p>
            </div>

            <button
              type="button"
              data-ds
              className="ds-btn-ghost"
              onClick={() => {
                setScenario(architecture.scenario);
                jumpTo('scenario-title');
              }}
            >
              <span>Stress test / {siteData.workbench.scenarios[architecture.scenario].name}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div
            role="tabpanel"
            id="panel-ontology"
            aria-labelledby="tab-ontology"
            hidden={tab !== 'ontology'}
          >
            {tab === 'ontology' && (
              <OntologyWorkbench
                key={presetIndex}
                nodes={architecture.nodes}
                enabled={enabled}
                toggle={(id) =>
                  setEnabled((current) =>
                    current.includes(id)
                      ? current.filter((item) => item !== id)
                      : [...current, id],
                  )
                }
              />
            )}
          </div>

          <div
            role="tabpanel"
            id="panel-governance"
            aria-labelledby="tab-governance"
            hidden={tab !== 'governance'}
          >
            <div className="ds-gov-grid">
              <div className="ds-gov-card">
                <h3 className="ds-type-micro">Platform capacity</h3>
                <label className="wb-slider">
                  {siteData.ui.capacity[0]} <b>{users.toLocaleString('en-US')}</b>
                  <input
                    type="range"
                    min={50}
                    max={5000}
                    value={users}
                    onChange={(e) => setUsers(e.target.valueAsNumber)}
                  />
                  <small>50 — 5,000</small>
                </label>

                <label className="wb-slider">
                  {siteData.ui.capacity[1]} <b>{pipelines}</b>
                  <input
                    type="range"
                    min={10}
                    max={500}
                    value={pipelines}
                    onChange={(e) => setPipelines(e.target.valueAsNumber)}
                  />
                  <small>10 — 500</small>
                </label>
              </div>

              <div className="ds-gov-card">
                <h3 className="ds-type-micro">Centillion governance policies</h3>
                <div className="flex flex-col gap-2.5">
                  {policies.map((name, i) => (
                    <button
                      key={name}
                      type="button"
                      data-ds
                      role="switch"
                      aria-checked={policy[i]}
                      data-control-index={i}
                      className="ds-gov-switch"
                      onClick={() =>
                        setPolicy((values) => values.map((v, j) => (i === j ? !v : v)))
                      }
                    >
                      <span>{name}</span>
                      <span>{policy[i] ? '● ENABLED' : '○ BYPASSED'}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ds-gov-card">
                <h3 className="ds-type-micro">Projected outcomes</h3>
                <div className="flex flex-col gap-4">
                  <Meter label="Cost Efficiency" value={efficiency} max={100} unit="%" />
                  <Meter
                    label="Governance Compliance Score"
                    value={compliance}
                    max={100}
                    unit="/100"
                  />
                  <Meter label="Projected Production ROI" value={roi} max={160} unit="%" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
