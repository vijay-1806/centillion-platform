import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { AnimatePresence, LayoutGroup, Reorder, motion, useReducedMotion } from 'framer-motion';
import { Flip } from 'gsap/Flip';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  GripVertical,
  Mail,
  RotateCcw,
  Stamp,
  Terminal,
  X,
} from 'lucide-react';
import { scopes, siteData } from '../data/siteData';
import { MOTION_RULES, prefersReducedMotion, withViewTransition } from '../design/motion';
import { gsap } from '../scrollMotion';
import { RollText } from './RollText';
import { useInspector } from './inspectorActions';

gsap.registerPlugin(Flip);

const {
  projects,
  contact,
  verticals,
  skills,
  workbench: { scales },
} = siteData;

type UseCase = (typeof verticals)[number]['useCases'][number];

const STEPS = [
  { id: 0, code: '01', title: 'Industry & Blueprint' },
  { id: 1, code: '02', title: 'Offerings & Scale' },
  { id: 2, code: '03', title: 'Priority Objectives' },
  { id: 3, code: '04', title: 'Summary & Dispatch' },
] as const;

const EDITIONS = ['Advisory & Strategy', 'Full Production Delivery'] as const;

const DEFAULT_PRIORITIES = [
  'Zero-Trust RBAC & Immutable Audit Lineage',
  'Sub-50ms Decision Latency & Event Throughput',
  'Cloud & AI FinOps Compute Ceilings',
  'Internal Engineering Runbooks & Full Handover',
] as const;

interface ScopeSnapshot {
  edition: (typeof EDITIONS)[number];
  industry: number;
  useCase?: UseCase;
  ids: string[];
  scaleIndex: number;
  organization: string;
  objective: string;
  priorities: string[];
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

function ScopeOdometer({ value }: { value: number }) {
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

function useStreamingBrief(fullText: string, reduced: boolean): { text: string; typing: boolean } {
  const [len, setLen] = useState(fullText.length);

  useEffect(() => {
    if (reduced || prefersReducedMotion()) return;
    let raf = 0;
    let current = Math.max(0, fullText.length - 120);
    const step = 12;

    const tick = () => {
      current = Math.min(fullText.length, current + step);
      setLen(current);
      if (current < fullText.length) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fullText, reduced]);

  if (reduced) {
    return { text: fullText, typing: false };
  }
  const safeLen = Math.min(fullText.length, len);
  return { text: fullText.slice(0, safeLen), typing: safeLen < fullText.length };
}

function ReceiptBarcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    const out: Array<{ x: number; w: number }> = [];
    let x = 2;
    for (let i = 0; i < 38; i++) {
      const ch = seed.charCodeAt(i % seed.length) + i * 7;
      const w = (ch % 3) + 1.2;
      out.push({ x, w });
      x += w + ((ch % 2) + 1.6);
    }
    return { bars: out, width: Math.ceil(x + 2) };
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${bars.width} 30`}
      className="h-7 w-auto"
      role="img"
      aria-label={`Verification barcode ${seed}`}
    >
      {bars.bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y="0" width={bar.w} height="30" fill="#000000" />
      ))}
    </svg>
  );
}

export function EngagementTerminal() {
  const inspect = useInspector();
  const reduced = Boolean(useReducedMotion());

  const [edition, setEdition] = useState<(typeof EDITIONS)[number]>('Full Production Delivery');
  const [letsTalkOpen, setLetsTalkOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [ids, setIds] = useState<string[]>(scopes[0].projects);
  const [industry, setIndustry] = useState(0);
  const [useCase, setUseCase] = useState<UseCase>();
  const [scaleIndex, setScale] = useState(0);
  const [organization, setOrganization] = useState('');
  const [objective, setObjective] = useState('');
  const [priorities, setPriorities] = useState<string[]>([...DEFAULT_PRIORITIES]);
  const [copiedBrief, setCopiedBrief] = useState('');
  const [copyError, setCopyError] = useState(false);

  // Dispatch ticket + hold-to-confirm state
  const [holdPct, setHoldPct] = useState(0);
  const [dispatched, setDispatched] = useState<{
    code: string;
    timestamp: string;
    channel: string;
  } | null>(null);

  // Dark terminal command + mobile bottom-sheet state
  const [termInput, setTermInput] = useState('');
  const [termLogs, setTermLogs] = useState<string[]>([
    'centillion@scope:~$ init --mode=interactive (type "help" for commands)',
  ]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [syncPulseKey, setSyncPulseKey] = useState(0);
  const [, setHistory] = useState<ScopeSnapshot[]>([]);

  const termScrollRef = useRef<HTMLDivElement>(null);
  const letsTalkRef = useRef<HTMLDivElement>(null);
  const letsTalkFlipRef = useRef<Flip.FlipState | null>(null);
  const holdRafRef = useRef<number>(0);

  const pushSnapshot = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-14),
      {
        edition,
        industry,
        useCase,
        ids,
        scaleIndex,
        organization,
        objective,
        priorities,
      },
    ]);
    setSyncPulseKey((k) => k + 1);
  }, [edition, industry, useCase, ids, scaleIndex, organization, objective, priorities]);

  const undoLast = useCallback(() => {
    setHistory((prev) => {
      if (!prev.length) {
        setTermLogs((logs) => [...logs.slice(-6), '> undo: stack empty']);
        return prev;
      }
      const last = prev[prev.length - 1];
      setEdition(last.edition);
      setIndustry(last.industry);
      setUseCase(last.useCase);
      setIds(last.ids);
      setScale(last.scaleIndex);
      setOrganization(last.organization);
      setObjective(last.objective);
      setPriorities(last.priorities);
      setSyncPulseKey((k) => k + 1);
      setTermLogs((logs) => [...logs.slice(-6), '> undo: restored previous configuration state']);
      return prev.slice(0, -1);
    });
  }, []);

  const resetScope = useCallback(() => {
    pushSnapshot();
    withViewTransition(() => {
      setEdition('Full Production Delivery');
      setIndustry(0);
      setUseCase(undefined);
      setIds(scopes[0].projects);
      setScale(0);
      setOrganization('');
      setObjective('');
      setPriorities([...DEFAULT_PRIORITIES]);
      setDispatched(null);
      setStep(0);
      setTermLogs((logs) => [...logs.slice(-6), '> reset: restored default enterprise scope']);
    });
  }, [pushSnapshot]);

  function chooseIndustry(i: number, item?: UseCase) {
    if (i < 0 || i >= scopes.length) return;
    pushSnapshot();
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
        setSyncPulseKey((k) => k + 1);
      }
      setStep(1);
    };
    const change = (event: Event) => {
      const detail = (event as CustomEvent<{ industry: number; useCase?: UseCase }>).detail;
      if (detail.industry >= 0 && detail.industry < scopes.length) {
        setUseCase(detail.useCase);
        setIndustry(detail.industry);
        setIds(scopes[detail.industry].projects);
        setSyncPulseKey((k) => k + 1);
      }
      setStep(0);
    };
    const focus = () => {
      setStep(2);
      requestAnimationFrame(() =>
        section?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true }),
      );
    };
    section?.addEventListener('scope:add', add);
    section?.addEventListener('scope:industry', change);
    section?.addEventListener('scope:focus', focus);
    return () => {
      section?.removeEventListener('scope:add', add);
      section?.removeEventListener('scope:industry', change);
      section?.removeEventListener('scope:focus', focus);
    };
  }, []);

  const toggleLetsTalk = () => {
    if (letsTalkRef.current && !reduced) {
      letsTalkFlipRef.current = Flip.getState(
        letsTalkRef.current.querySelectorAll('[data-flip-talk]'),
      );
    }
    setLetsTalkOpen((v) => !v);
  };

  useLayoutEffect(() => {
    const st = letsTalkFlipRef.current;
    if (!st || reduced) return;
    letsTalkFlipRef.current = null;
    Flip.from(st, {
      duration: 0.36,
      ease: 'power3.out',
      nested: true,
      clearProps: 'transform,width,height',
    });
  }, [letsTalkOpen, reduced]);

  const scope = scopes[industry];
  const scale = scales[scaleIndex];
  const selected = projects.filter((project) => ids.includes(project.id));
  const specialties = skills
    .flatMap((group) => group.items)
    .filter((item) => 'scope' in item && item.scope === industry);
  const allCapabilities = [
    ...new Set([...specialties.map((item) => item.name), ...selected.flatMap((p) => p.tech)]),
  ];
  const matchingVertical = verticals[industry];

  // Live Estimate (weeks & engineer-weeks)
  const estimateWeeks =
    (edition === 'Advisory & Strategy' ? 3 : 6) +
    selected.length * 3 +
    scaleIndex * 4 +
    (useCase ? 1 : 0);
  const estimateEffort = estimateWeeks * (1 + Math.max(1, selected.length));
  const scopeGrowthPct = Math.min(
    100,
    Math.round(
      20 +
        (selected.length / projects.length) * 40 +
        (scaleIndex / Math.max(1, scales.length - 1)) * 25 +
        (objective.trim() ? 10 : 0) +
        (useCase ? 5 : 0),
    ),
  );

  const briefRefCode = useMemo(() => {
    const sig =
      edition.length +
      industry * 41 +
      selected.length * 19 +
      scaleIndex * 29 +
      priorities.join('').length;
    return `CTN-${String(1000 + (sig % 8999)).padStart(4, '0')}`;
  }, [edition, industry, selected.length, scaleIndex, priorities]);

  const brief = useMemo(
    () =>
      [
        `CENTILLION // EXECUTION BRIEF [${briefRefCode}]`,
        `Edition: ${edition}`,
        `Organization: ${organization.trim() || 'Enterprise Prospect'}`,
        `Operational Objective: ${
          objective.trim() || 'Establish measurable production decisioning under governance'
        }`,
        '',
        '01 // TARGET PRACTICE',
        `${scope.name} (${scale.name})`,
        `Reference Focus: ${useCase?.name ?? scope.goal}`,
        ...(useCase ? [`Topology: ${useCase.architecture}`] : []),
        '',
        '02 // SELECTED OFFERINGS',
        ...(selected.length
          ? selected.map((p, idx) => `${idx + 1}. [${p.id}] ${p.title} -> ${p.architectureFlow.join(' / ')}`)
          : ['(None selected — toggle chips in Step 02)']),
        '',
        '03 // PRIORITY RANKING (INERTIA ORDER)',
        ...priorities.map((item, idx) => `P0${idx + 1}: ${item}`),
        '',
        '04 // GOVERNANCE & READINESS GATE',
        `Integrations: ${scope.integration}`,
        `Gate: ${scale.gate}`,
        `Estimate: ${estimateWeeks} weeks (${estimateEffort} eng-wks) · Scale ${scale.topology}`,
      ].join('\n'),
    [
      briefRefCode,
      edition,
      organization,
      objective,
      scope,
      scale,
      useCase,
      selected,
      priorities,
      estimateWeeks,
      estimateEffort,
    ],
  );

  const streamed = useStreamingBrief(brief, reduced);
  const briefLines = useMemo(() => streamed.text.split('\n'), [streamed.text]);

  useEffect(() => {
    const el = termScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [briefLines.length, termLogs.length]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedBrief(brief);
      setCopyError(false);
      setTermLogs((logs) => [...logs.slice(-6), `> copy: wrote ${brief.length} chars to clipboard`]);
    } catch {
      setCopyError(true);
      setTermLogs((logs) => [...logs.slice(-6), '> copy: clipboard unavailable in context']);
    }
  }, [brief]);

  const exportBrief = useCallback(() => {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `centillion-${briefRefCode.toLowerCase()}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setTermLogs((logs) => [
      ...logs.slice(-6),
      `> export: downloaded centillion-${briefRefCode.toLowerCase()}.txt`,
    ]);
  }, [brief, briefRefCode]);

  const mailto =
    `mailto:${contact.email}` +
    `?subject=${encodeURIComponent(`Centillion Scope [${briefRefCode}] / ${scope.name}`)}` +
    `&body=${encodeURIComponent(brief)}`;

  const triggerDispatch = useCallback(
    (channel = 'Principal Email Handoff') => {
      const ts = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
      setDispatched({ code: briefRefCode, timestamp: ts, channel });
      setHoldPct(0);
      setTermLogs((logs) => [
        ...logs.slice(-6),
        `> dispatch: stamped ${briefRefCode} [${ts}] -> ${contact.email}`,
      ]);
      const link = document.createElement('a');
      link.href = mailto;
      link.click();
    },
    [briefRefCode, mailto],
  );

  const startHold = () => {
    if (!selected.length) return;
    if (reduced) {
      triggerDispatch();
      return;
    }
    cancelAnimationFrame(holdRafRef.current);
    const start = performance.now();
    const duration = 1000;
    const stepHold = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setHoldPct(Math.round(p * 100));
      if (p < 1) {
        holdRafRef.current = requestAnimationFrame(stepHold);
      } else {
        triggerDispatch();
      }
    };
    holdRafRef.current = requestAnimationFrame(stepHold);
  };

  const cancelHold = () => {
    cancelAnimationFrame(holdRafRef.current);
    setHoldPct(0);
  };

  const goStep = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, next));
    withViewTransition(() => setStep(clamped));
  }, []);

  const toggleOffering = useCallback(
    (id: string) => {
      pushSnapshot();
      setIds((current) =>
        current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
      );
    },
    [pushSnapshot],
  );

  const movePriority = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= priorities.length) return;
    pushSnapshot();
    const copyList = [...priorities];
    const [picked] = copyList.splice(idx, 1);
    copyList.splice(nextIdx, 0, picked);
    setPriorities(copyList);
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    setTermInput('');
    if (cmd === 'help') {
      setTermLogs((logs) => [
        ...logs.slice(-5),
        `$ ${cmd}`,
        '> commands: help | undo | reset | copy | export | step 1..4',
      ]);
      return;
    }
    if (cmd === 'undo') {
      undoLast();
      return;
    }
    if (cmd === 'reset') {
      resetScope();
      return;
    }
    if (cmd === 'copy') {
      void copy();
      return;
    }
    if (cmd === 'export') {
      exportBrief();
      return;
    }
    if (cmd.startsWith('step ') || cmd.startsWith('goto ')) {
      const num = Number(cmd.split(/\s+/)[1]);
      if (num >= 1 && num <= 4) {
        goStep(num - 1);
        setTermLogs((logs) => [...logs.slice(-6), `$ ${cmd}`, `> jumped to Step 0${num}`]);
        return;
      }
    }
    setTermLogs((logs) => [...logs.slice(-6), `$ ${cmd}`, '> unknown command (try "help")']);
  };

  const handleSectionKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const isField =
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

    if (e.key === 'Escape') {
      if (isField) {
        target.blur();
      } else {
        e.preventDefault();
        resetScope();
      }
      return;
    }
    if (isField) return;

    if (e.key === 'Enter' && target.tagName !== 'BUTTON' && target.tagName !== 'A') {
      e.preventDefault();
      if (step < STEPS.length - 1) goStep(step + 1);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      if (step > 0) goStep(step - 1);
    } else if (/^[1-9]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (step === 0 && idx < scopes.length) {
        e.preventDefault();
        chooseIndustry(idx);
      } else if (step === 1 && idx < projects.length) {
        e.preventDefault();
        toggleOffering(projects[idx].id);
      } else if (step === 2 && idx < priorities.length) {
        e.preventDefault();
        movePriority(idx, idx > 0 ? -1 : 1);
      }
    }
  };

  // Build selected basket items for Flip/Spring spring flight visualization
  const basketItems = [
    { key: `ind-${scope.name}`, label: scope.name, kind: 'INDUSTRY', removable: false },
    ...(useCase
      ? [{ key: `uc-${useCase.name}`, label: useCase.name, kind: 'BLUEPRINT', removable: true }]
      : []),
    ...selected.map((p) => ({
      key: `off-${p.id}`,
      id: p.id,
      label: `[${p.id}] ${p.title.replace('Centillion ', '')}`,
      kind: 'OFFERING',
      removable: true,
    })),
  ];

  const routeProgress = ((step + 1) / STEPS.length) * 100;

  return (
    <section
      id="contact"
      className="ds-section"
      aria-labelledby="scope-builder-title"
      onKeyDown={handleSectionKeyDown}
    >
      <div className="ds-container">
        <header data-section-motion className="ds-section-header">
          <div data-section-track className="ds-type-micro">
            <span>07 / 07 — ENGAGEMENT SCOPE BUILDER</span>
          </div>

          <div className="ds-section-header-row">
            <h2 id="scope-builder-title" data-section-title className="ds-type-h2">
              Configure your <em className="kw-paren">(production)</em>{' '}
              <span className="kw-marker">brief.</span>
            </h2>

            <div className="flex flex-col items-start sm:items-end gap-3">
              <p className="ds-type-lead ds-section-sub sm:text-right">{contact.subheading}</p>

              {/* Segmented Edition Switch + Flip-Expanded Let's Talk */}
              <div ref={letsTalkRef} className="flex flex-wrap items-center gap-2.5">
                <div className="ds-edition-toggle" role="group" aria-label="Engagement edition">
                  {EDITIONS.map((ed) => (
                    <button
                      key={ed}
                      type="button"
                      data-ds
                      aria-pressed={edition === ed}
                      className="ds-edition-btn"
                      onClick={() => {
                        pushSnapshot();
                        withViewTransition(() => setEdition(ed));
                      }}
                    >
                      <RollText text={ed} />
                    </button>
                  ))}
                </div>

                {!letsTalkOpen ? (
                  <button
                    type="button"
                    data-ds
                    data-magnetic
                    data-flip-talk="container"
                    data-cursor="OPEN"
                    className="ds-btn-secondary py-2 px-4"
                    aria-expanded={false}
                    onClick={toggleLetsTalk}
                  >
                    <RollText text="Let's talk" />
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <div
                    data-flip-talk="container"
                    className="ds-talk-expanded"
                    role="group"
                    aria-label="Direct contact channels"
                  >
                    <a
                      href={`mailto:${contact.email}?subject=${encodeURIComponent(
                        `Centillion ${edition} Inquiry`,
                      )}`}
                      data-ds
                      className="ds-chip"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <RollText text="01 // Email" />
                    </a>
                    <button
                      type="button"
                      data-ds
                      className="ds-chip"
                      onClick={() => {
                        pushSnapshot();
                        setObjective((cur) =>
                          cur.trim()
                            ? cur
                            : 'Schedule technical architecture discovery call with principals.',
                        );
                        goStep(3);
                        toggleLetsTalk();
                      }}
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <RollText text="02 // Book a call" />
                    </button>
                    <button
                      type="button"
                      data-ds
                      aria-label="Collapse contact options"
                      className="ds-chip px-2"
                      onClick={toggleLetsTalk}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Stepper: Drawn route line with travelling marker (not 4 static boxes) */}
        <div className="ds-scope-route-wrap">
          <svg className="ds-scope-route-svg" viewBox="0 0 1000 16" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" y1="8" x2="1000" y2="8" stroke="#E5E5E5" strokeWidth="2" />
            <line
              x1="0"
              y1="8"
              x2="1000"
              y2="8"
              stroke="#000000"
              strokeWidth="2.5"
              strokeDasharray="1000"
              strokeDashoffset={String(1000 * (1 - routeProgress / 100))}
              style={{ transition: reduced ? 'none' : 'stroke-dashoffset 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <circle
              cx={Math.max(8, Math.min(992, routeProgress * 10))}
              cy="8"
              r="5.5"
              fill="#000000"
              style={{ transition: reduced ? 'none' : 'cx 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
          </svg>

          <div className="ds-scope-route-steps" role="tablist" aria-label="Scope builder steps">
            {STEPS.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="tab"
                  data-ds
                  data-cursor="VIEW"
                  aria-selected={active}
                  className="ds-scope-route-node"
                  onClick={() => goStep(item.id)}
                >
                  <span className="ds-route-pip" aria-hidden="true">
                    {item.code}
                  </span>
                  <span className="ds-route-label">
                    <RollText text={item.title} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Physical Scope Basket + Live Odometer Estimates */}
        <LayoutGroup id="scope-basket-group">
          <div className="ds-scope-basket-bar">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="ds-type-micro">ACTIVE SCOPE BASKET ({basketItems.length})</span>
                <span className="ds-type-micro opacity-60">
                  · CLICK CHIPS BELOW TO SNAP INTO BASKET
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <AnimatePresence initial={false}>
                  {basketItems.map((bItem) => (
                    <motion.span
                      key={bItem.key}
                      layout={!reduced}
                      layoutId={reduced ? undefined : `basket-chip-${bItem.key}`}
                      initial={reduced ? false : { opacity: 0, scale: 0.85, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={reduced ? undefined : { opacity: 0, scale: 0.85, y: -8 }}
                      transition={MOTION_RULES.spring.snappy}
                      className="ds-basket-chip"
                    >
                      <span className="font-mono text-[10px] opacity-65">{bItem.kind}</span>
                      <strong>{bItem.label}</strong>
                      {bItem.removable && (
                        <button
                          type="button"
                          data-ds
                          aria-label={`Remove ${bItem.label}`}
                          className="ds-basket-remove"
                          onClick={() => {
                            if (bItem.key.startsWith('uc-')) {
                              pushSnapshot();
                              setUseCase(undefined);
                            } else if ('id' in bItem && bItem.id) {
                              toggleOffering(bItem.id);
                            }
                          }}
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <div className="ds-scope-estimate-box" aria-live="polite">
              <div>
                <span className="ds-type-micro block">Est. Duration</span>
                <div className="font-display text-xl sm:text-2xl font-medium">
                  <ScopeOdometer value={estimateWeeks} />{' '}
                  <small className="font-mono text-[11px] uppercase">wks</small>
                </div>
              </div>
              <div>
                <span className="ds-type-micro block">Indicative Effort</span>
                <div className="font-display text-xl sm:text-2xl font-medium">
                  <ScopeOdometer value={estimateEffort} />{' '}
                  <small className="font-mono text-[11px] uppercase">eng-wks</small>
                </div>
              </div>
              <div className="ds-estimate-bar-wrap">
                <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                  <span>SCOPE DENSITY</span>
                  <span>{scopeGrowthPct}%</span>
                </div>
                <div className="ds-estimate-bar-track">
                  <div
                    className="ds-estimate-bar-fill"
                    style={{ width: `${scopeGrowthPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="ds-scope-split">
            <div className="ds-scope-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={reduced ? false : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -14 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {step === 0 && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                          <span className="ds-type-micro block mb-1">Step 01 / 04</span>
                          <h3 className="ds-type-h3 m-0">Select target industry or practice</h3>
                        </div>
                        <span className="ds-sticker">{scope.name}</span>
                      </div>

                      <div className="ds-scope-industry-grid" role="group" aria-label="Target industry">
                        {scopes.map((item, i) => {
                          const pressed = i === industry;
                          return (
                            <button
                              key={item.name}
                              id={`scope-industry-${i}`}
                              type="button"
                              data-ds
                              aria-pressed={pressed}
                              className="ds-scope-choice"
                              onClick={() => chooseIndustry(i)}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="ds-type-micro">KEY [0{i + 1}]</span>
                                {!pressed && (
                                  <motion.span
                                    layoutId={reduced ? undefined : `basket-chip-ind-${item.name}`}
                                    className="font-mono text-[10px] uppercase opacity-70"
                                  >
                                    + SNAP
                                  </motion.span>
                                )}
                              </div>
                              <strong className="font-display text-base font-medium">{item.name}</strong>
                              <span className="text-xs opacity-80">{item.goal}</span>
                            </button>
                          );
                        })}
                      </div>

                      {matchingVertical && (
                        <div className="mt-6 pt-6 border-t border-[var(--ds-border)]">
                          <span className="ds-type-micro block mb-3">
                            Optional: snap vertical blueprint into basket
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {matchingVertical.useCases.map((uc) => {
                              const picked = useCase?.name === uc.name;
                              return (
                                <button
                                  key={uc.name}
                                  type="button"
                                  data-ds
                                  className="ds-chip"
                                  aria-pressed={picked}
                                  onClick={() => {
                                    pushSnapshot();
                                    setUseCase((current) =>
                                      current?.name === uc.name ? undefined : uc,
                                    );
                                  }}
                                >
                                  {!picked && (
                                    <motion.span
                                      layoutId={reduced ? undefined : `basket-chip-uc-${uc.name}`}
                                      aria-hidden="true"
                                    >
                                      +
                                    </motion.span>
                                  )}
                                  <RollText text={uc.name} />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {step === 1 && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                          <span className="ds-type-micro block mb-1">Step 02 / 04</span>
                          <h3 className="ds-type-h3 m-0">
                            Snap offerings &amp; deployment scale
                          </h3>
                        </div>
                        <span className="ds-sticker ds-sticker--inverted">
                          {selected.length} / {projects.length} snapped
                        </span>
                      </div>

                      <div className="mb-6">
                        <span className="ds-type-micro block mb-3">Deployment scale</span>
                        <div className="ds-scope-industry-grid" role="group" aria-label="Deployment scale">
                          {scales.map((item, i) => (
                            <button
                              key={item.name}
                              type="button"
                              data-ds
                              aria-pressed={scaleIndex === i}
                              className="ds-scope-choice"
                              onClick={() => {
                                pushSnapshot();
                                setScale(i);
                              }}
                            >
                              <span className="ds-type-micro">Scale 0{i + 1}</span>
                              <strong className="font-display text-base font-medium">{item.name}</strong>
                              <span className="text-xs opacity-80">{item.topology}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="ds-type-micro block mb-3">
                          Architecture offerings (press keys 1–{projects.length} or click)
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {projects.map((project, idx) => {
                            const active = ids.includes(project.id);
                            return (
                              <button
                                key={project.id}
                                type="button"
                                data-ds
                                aria-pressed={active}
                                className="ds-scope-choice"
                                onClick={() => toggleOffering(project.id)}
                              >
                                <div className="flex w-full items-center justify-between">
                                  <span className="ds-type-micro">
                                    [0{idx + 1}] OFFERING // {project.id}
                                  </span>
                                  {!active ? (
                                    <motion.span
                                      layoutId={
                                        reduced ? undefined : `basket-chip-off-${project.id}`
                                      }
                                      className="font-mono text-[10px]"
                                    >
                                      ○ SNAP IN
                                    </motion.span>
                                  ) : (
                                    <span className="font-mono text-[10px]">● IN BASKET</span>
                                  )}
                                </div>
                                <strong className="font-display text-base font-medium">
                                  {project.title}
                                </strong>
                                <span className="text-xs opacity-80">{project.category}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-6 pt-6 border-t border-[var(--ds-border)]">
                        <span className="ds-type-micro block mb-3">
                          Included technical capabilities (inspect)
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {allCapabilities.map((cap) => {
                            const detail = skills
                              .flatMap((g) => g.items)
                              .find((item) => item.name === cap);
                            return (
                              <button
                                key={cap}
                                type="button"
                                data-ds
                                data-cursor="OPEN"
                                className="ds-chip"
                                aria-haspopup="dialog"
                                onClick={() =>
                                  inspect({
                                    title: cap,
                                    fields: {
                                      target_industry: scope.name,
                                      specification:
                                        detail?.impact ?? 'Core Centillion platform capability',
                                      governance_context: scope.governance,
                                    },
                                  })
                                }
                              >
                                <RollText text={`${cap} ↗`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                          <span className="ds-type-micro block mb-1">Step 03 / 04</span>
                          <h3 className="ds-type-h3 m-0">
                            Organization &amp; drag-to-rank objectives
                          </h3>
                        </div>
                        <span className="ds-sticker">DRAG TO RANK</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-4">
                          <label className="block">
                            <span className="ds-type-micro block mb-2">Organization</span>
                            <input
                              data-ds
                              className="ds-scope-input"
                              maxLength={100}
                              value={organization}
                              placeholder="Organization name"
                              onChange={(e) => setOrganization(e.target.value)}
                            />
                          </label>

                          <label className="block">
                            <span className="ds-type-micro block mb-2">Operational objective</span>
                            <textarea
                              data-ds
                              className="ds-scope-input min-h-[104px]"
                              maxLength={280}
                              value={objective}
                              placeholder="Target decisioning, compliance gate, or latency goal"
                              onChange={(e) => setObjective(e.target.value)}
                            />
                          </label>
                        </div>

                        <div>
                          <span className="ds-type-micro block mb-2">
                            Priority Ranking (drag cards · written to live brief)
                          </span>
                          <Reorder.Group
                            axis="y"
                            values={priorities}
                            onReorder={(nextOrder) => {
                              pushSnapshot();
                              setPriorities(nextOrder);
                            }}
                            className="ds-priority-list"
                          >
                            {priorities.map((item, idx) => (
                              <Reorder.Item
                                key={item}
                                value={item}
                                data-cursor="DRAG"
                                className="ds-priority-item"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <GripVertical
                                    className="h-4 w-4 shrink-0 opacity-60"
                                    aria-hidden="true"
                                  />
                                  <span className="font-mono text-xs shrink-0 font-semibold">
                                    P0{idx + 1}
                                  </span>
                                  <span className="text-xs sm:text-sm font-medium truncate">
                                    {item}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    data-ds
                                    aria-label={`Move ${item} up`}
                                    disabled={idx === 0}
                                    className="ds-chip px-1.5 py-1"
                                    onClick={() => movePriority(idx, -1)}
                                  >
                                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    data-ds
                                    aria-label={`Move ${item} down`}
                                    disabled={idx === priorities.length - 1}
                                    className="ds-chip px-1.5 py-1"
                                    onClick={() => movePriority(idx, 1)}
                                  >
                                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </div>
                              </Reorder.Item>
                            ))}
                          </Reorder.Group>
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div>
                          <span className="ds-type-micro block mb-1">Step 04 / 04 · REVIEW</span>
                          <h3 className="ds-type-h3 m-0">Structured scope summary</h3>
                        </div>
                        <span className="ds-sticker">{briefRefCode}</span>
                      </div>

                      {/* Numbered 001 / summary rows — brief lives ONLY in right terminal */}
                      <ol className="ds-summary-rows" aria-label="Configured scope summary">
                        <li>
                          <span className="ds-type-micro">001 /</span>
                          <div>
                            <span className="ds-type-micro block opacity-65">Edition &amp; Scale</span>
                            <strong>
                              {edition} · {scale.name} ({scale.topology})
                            </strong>
                          </div>
                        </li>
                        <li>
                          <span className="ds-type-micro">002 /</span>
                          <div>
                            <span className="ds-type-micro block opacity-65">Industry &amp; Focus</span>
                            <strong>
                              {scope.name}
                              {useCase ? ` — ${useCase.name}` : ''}
                            </strong>
                          </div>
                        </li>
                        <li>
                          <span className="ds-type-micro">003 /</span>
                          <div>
                            <span className="ds-type-micro block opacity-65">
                              Snapped Offerings ({selected.length})
                            </span>
                            <strong>
                              {selected.length
                                ? selected.map((p) => `[${p.id}] ${p.title}`).join(', ')
                                : 'None selected'}
                            </strong>
                          </div>
                        </li>
                        <li>
                          <span className="ds-type-micro">004 /</span>
                          <div>
                            <span className="ds-type-micro block opacity-65">
                              Ranked Priority #1 &amp; Objective
                            </span>
                            <strong>
                              P01: {priorities[0]} · {organization.trim() || 'Enterprise Prospect'}
                            </strong>
                          </div>
                        </li>
                      </ol>

                      <div className="flex flex-wrap items-center gap-3 mt-5">
                        <button
                          type="button"
                          data-ds
                          data-magnetic
                          data-cursor="OPEN"
                          className="ds-btn-secondary"
                          disabled={!selected.length}
                          onClick={copy}
                        >
                          {copiedBrief === brief ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <RollText text={copiedBrief === brief ? 'Copied ✓' : 'Copy brief'} />
                        </button>

                        <button
                          type="button"
                          data-ds
                          data-magnetic
                          data-cursor="OPEN"
                          className="ds-btn-secondary"
                          disabled={!selected.length}
                          onClick={exportBrief}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <RollText text="Export .txt" />
                        </button>

                        {selected.length > 0 && (
                          <button
                            type="button"
                            data-ds
                            data-magnetic
                            data-cursor="OPEN"
                            className="ds-hold-dispatch-btn"
                            onPointerDown={startHold}
                            onPointerUp={cancelHold}
                            onPointerLeave={cancelHold}
                            onPointerCancel={cancelHold}
                            onKeyDown={(e) => {
                              if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                                e.preventDefault();
                                startHold();
                              }
                            }}
                            onKeyUp={(e) => {
                              if (e.key === ' ' || e.key === 'Enter') {
                                cancelHold();
                              }
                            }}
                            onClick={() => {
                              if (reduced) triggerDispatch();
                            }}
                          >
                            <svg
                              className="ds-hold-ring"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <circle
                                cx="12"
                                cy="12"
                                r="9"
                                fill="none"
                                stroke="rgba(255,255,255,0.28)"
                                strokeWidth="2.5"
                              />
                              <circle
                                cx="12"
                                cy="12"
                                r="9"
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="2.5"
                                strokeDasharray="56.55"
                                strokeDashoffset={56.55 * (1 - holdPct / 100)}
                                transform="rotate(-90 12 12)"
                              />
                            </svg>
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            <RollText
                              text={
                                holdPct > 0
                                  ? `Holding… ${holdPct}%`
                                  : 'Hold 1s to Dispatch via email'
                              }
                            />
                          </button>
                        )}
                      </div>

                      {/* Slotted Printed Thermal Receipt Success Moment (zero confetti) */}
                      <div className="ds-ticket-slot-wrap">
                        <AnimatePresence>
                          {dispatched && (
                            <motion.div
                              initial={reduced ? false : { y: '-100%', opacity: 0.4 }}
                              animate={{ y: '0%', opacity: 1 }}
                              exit={reduced ? undefined : { y: '-100%', opacity: 0 }}
                              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                              className="ds-printed-ticket"
                              role="status"
                            >
                              <div className="ds-ticket-perforation" aria-hidden="true">
                                <span>············ PRINTED PRINCIPAL DISPATCH TICKET ············</span>
                              </div>

                              <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                                <div>
                                  <span className="ds-type-micro block">
                                    REF: {dispatched.code} · {dispatched.timestamp}
                                  </span>
                                  <span className="font-mono text-[10px] opacity-70 block mt-0.5">
                                    COORD: 37.7749° N, 122.4194° W · {contact.email}
                                  </span>
                                </div>

                                <motion.div
                                  initial={reduced ? false : { scale: 1.55, opacity: 0, rotate: -14 }}
                                  animate={{ scale: 1, opacity: 1, rotate: -3 }}
                                  transition={{
                                    type: 'spring',
                                    stiffness: 460,
                                    damping: 20,
                                    delay: reduced ? 0 : 0.2,
                                  }}
                                  className="ds-dispatched-stamp"
                                >
                                  <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>DISPATCHED</span>
                                </motion.div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-dashed border-[var(--ds-border-mid)]">
                                <ReceiptBarcode seed={dispatched.code} />
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[10px] uppercase opacity-75">
                                    {estimateWeeks} WKS · {estimateEffort} ENG-WKS
                                  </span>
                                  <button
                                    type="button"
                                    data-ds
                                    className="ds-chip"
                                    onClick={() => setDispatched(null)}
                                  >
                                    <RollText text="Close receipt" />
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {copyError && (
                        <p role="status" className="text-xs mt-3">
                          Clipboard unavailable. Use the right terminal command `export` or `DISPATCH`.
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="ds-scope-nav-row">
                <button
                  type="button"
                  data-ds
                  className="ds-chip"
                  disabled={step === 0}
                  onClick={() => goStep(step - 1)}
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <RollText text="Previous" />
                </button>

                <div className="ds-key-hints" aria-hidden="true">
                  <kbd>ENTER</kbd> next · <kbd>BACKSPACE</kbd> prev · <kbd>1–9</kbd> select ·{' '}
                  <kbd>ESC</kbd> reset
                </div>

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    data-ds
                    data-magnetic
                    data-cursor="VIEW"
                    className="ds-btn-primary"
                    onClick={() => goStep(step + 1)}
                  >
                    <RollText text="Next step" />
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" data-ds className="ds-chip" onClick={resetScope}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <RollText text="Reset scope" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Dark Panel / Mobile Bottom Sheet: ONLY location of the live brief */}
            <aside
              className={`ds-scope-live-terminal ${sheetOpen ? 'is-expanded' : ''}`}
              aria-label="Live execution brief console"
            >
              <div className="ds-terminal-topbar">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Terminal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-white truncate">
                    brief.txt · {briefRefCode}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    key={syncPulseKey}
                    className={`ds-sync-pill ${streamed.typing ? 'is-streaming' : 'is-synced'}`}
                  >
                    <span className="ds-sync-dot" aria-hidden="true" />
                    <span>{streamed.typing ? 'STREAMING' : 'SYNCED'}</span>
                  </span>

                  <button
                    type="button"
                    data-ds
                    className="ds-sheet-toggle"
                    aria-expanded={sheetOpen}
                    onClick={() => setSheetOpen((v) => !v)}
                  >
                    {sheetOpen ? (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span className="sr-only">Toggle brief drawer</span>
                  </button>
                </div>
              </div>

              <div ref={termScrollRef} className="ds-live-terminal-scroll">
                <div className="ds-terminal-lines" aria-live="polite">
                  {briefLines.map((line, i) => (
                    <div key={i} className="ds-terminal-line">
                      <span className="ds-terminal-lineno" aria-hidden="true">
                        {String(i + 1).padStart(3, '0')}
                      </span>
                      <span className="ds-terminal-linetext">
                        {line || '\u00A0'}
                        {i === briefLines.length - 1 && <span className="ds-term-cursor">▌</span>}
                      </span>
                    </div>
                  ))}
                </div>

                {termLogs.length > 0 && (
                  <div className="ds-terminal-stdout">
                    {termLogs.map((entry, idx) => (
                      <div key={idx} className="font-mono text-[11px] text-white/75">
                        {entry}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                className="ds-terminal-cmd-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  runTerminalCommand(termInput);
                }}
              >
                <label className="sr-only" htmlFor="scope-term-input">
                  Terminal command input
                </label>
                <span className="font-mono text-[11px] text-white/60 shrink-0">
                  centillion@scope:~$
                </span>
                <input
                  id="scope-term-input"
                  type="text"
                  value={termInput}
                  placeholder="help | undo | reset | copy | export"
                  className="ds-terminal-cmd-input"
                  onChange={(e) => setTermInput(e.target.value)}
                />
              </form>
            </aside>
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
}
