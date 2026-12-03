import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { architectures, scopes, siteData } from '../data/siteData';
import { SECTION_WAYPOINTS } from '../design/tokens';
import { prefersReducedMotion, withViewTransition } from '../design/motion';
import { jumpTo, buildCapabilityInspection, useInspector } from './inspectorActions';
import type { Tab } from './Workbench';
import { RollText } from './RollText';
import './command-terminal.css';

interface Props {
  closeMenu: () => void;
  selectOffering: (id: string, after?: () => void) => void;
  revealWorkbench: (tab: Tab, after: () => void) => void;
  runPreset: (index: number) => void;
}

interface PaletteItem {
  uid?: string;
  group: string;
  label: string;
  previewTitle?: string;
  previewBody: string;
  keywords: string;
  run: () => void;
}

function normalize(text: string) {
  return text.toLowerCase().replaceAll('-', ' ').trim();
}

function matchScore(label: string, metadata: string, input: string) {
  const query = normalize(input);
  const name = normalize(label);
  if (!query || name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(query)) return 2;
  const text = `${name} ${normalize(metadata)}`;
  let score = 4;
  for (const word of query.split(/\s+/).filter(Boolean)) {
    const exact = text.indexOf(word);
    if (exact >= 0) {
      score += exact < 2 ? 0 : 4;
      continue;
    }
    let position = -1;
    let first = -1;
    for (const char of word) {
      position = text.indexOf(char, position + 1);
      if (position === -1) return Infinity;
      if (first === -1) first = position;
    }
    score += 16 + position - first - word.length;
  }
  return score;
}

const BOOT_SEQUENCE = [
  'centillion-os v4.2 // initializing monochrome shell...',
  'mounting ontology_core & lineage_dag        [ OK ]',
  'connecting sap_cdc + databricks_unity       [ OK ]',
  "ready. type 'help', 'theme', 'cat offerings', or 'goto <page>'.",
];

const QUICK_COMMANDS = [
  'help',
  'cat offerings',
  'run stress-test',
  'play',
  'theme',
  'sudo deploy',
] as const;

export const CommandPalette = memo(function CommandPalette({
  closeMenu,
  selectOffering,
  runPreset,
  revealWorkbench,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const bootTimerRef = useRef<number | undefined>(undefined);

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [theme, setTheme] = useState<'light' | 'inverted'>('light');
  const [history, setHistory] = useState<string[]>(['cat offerings', 'run stress-test', 'help']);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [stdout, setStdout] = useState<string>(BOOT_SEQUENCE.join('\n'));

  const runBootSequence = useCallback(() => {
    window.clearInterval(bootTimerRef.current);
    if (prefersReducedMotion()) {
      setStdout(BOOT_SEQUENCE.join('\n'));
      return;
    }
    let line = 1;
    setStdout(BOOT_SEQUENCE[0]);
    bootTimerRef.current = window.setInterval(() => {
      line += 1;
      setStdout(BOOT_SEQUENCE.slice(0, line).join('\n'));
      if (line >= BOOT_SEQUENCE.length) {
        window.clearInterval(bootTimerRef.current);
      }
    }, 110);
  }, []);

  useEffect(() => () => window.clearInterval(bootTimerRef.current), []);

  const open = useCallback(() => {
    closeMenu();
    setQuery('');
    setSelected(0);
    setHistoryIdx(-1);
    runBootSequence();
    withViewTransition(() => {
      dialog.current?.showModal();
      input.current?.focus();
    });
  }, [closeMenu, runBootSequence]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey)
        return;
      event.preventDefault();
      if (event.repeat) return;
      if (dialog.current?.open) dialog.current.close();
      else open();
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [open]);

  const inspect = useInspector();
  const { ui, projects, skills, workbench, credentials } = siteData;
  const groups = ui.searchGroups;
  const click = (id: string) => document.getElementById(id)?.click();
  const activate = (i: number) => {
    const button = document.getElementById(`architecture-${i}`);
    if (button?.getAttribute('aria-pressed') !== 'true') button?.click();
  };

  const pushHistory = useCallback((entry: string) => {
    setHistory((prev) => [entry, ...prev.filter((item) => item !== entry)].slice(0, 8));
    setHistoryIdx(-1);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'inverted' : 'light';
      setStdout(`$ theme\nTerminal contrast switched to ${next.toUpperCase()} MONOCHROME.`);
      return next;
    });
  }, []);

  const allItems: PaletteItem[] = useMemo(
    () => [
      {
        group: 'Command',
        label: 'help — Show shell commands',
        keywords: 'help commands manual terminal',
        previewTitle: 'COMMAND REFERENCE',
        previewBody:
          'Available commands:\n• help\n• goto <page>\n• open <offering>\n• cat offerings\n• run stress-test\n• play\n• theme\n• sudo deploy (easter egg)',
        run: () => {
          setStdout(
            [
              '$ help',
              '  goto <page>        ontology | systems | workbench | stress-test | verticals | index | contact',
              '  open <offering>    01 foundry | 02 databricks | 03 genai | 04 governance',
              '  cat offerings      print all 4 Centillion practice architectures',
              '  run stress-test    dive to scenario lab & execute stress test',
              '  play               launch Centillion Wrapped (or type `tetris`)',
              '  theme              invert terminal monochrome contrast',
              '  sudo deploy        hidden production kernel easter egg',
            ].join('\n'),
          );
        },
      },
      {
        group: 'Command',
        label: 'cat offerings — Print practice catalog',
        keywords: 'cat offerings list summary',
        previewTitle: 'CAT /ETC/OFFERINGS',
        previewBody: projects
          .map((p) => `${p.id} // ${p.title}\n   ${p.architectureFlow.join(' → ')}`)
          .join('\n\n'),
        run: () => {
          setStdout(
            `$ cat offerings\n\n${projects
              .map(
                (p) =>
                  `[${p.id}] ${p.title}\n     STATUS: ${p.status}\n     FLOW:   ${p.architectureFlow.join(
                    ' -> ',
                  )}`,
              )
              .join('\n\n')}`,
          );
        },
      },
      {
        group: 'Command',
        label: 'theme — Invert terminal contrast',
        keywords: 'theme dark light invert contrast monochrome',
        previewTitle: 'THEME // MONOCHROME INVERT',
        previewBody: 'Switches the terminal shell between pure white and inverted black monochrome.',
        run: toggleTheme,
      },
      {
        group: 'Command',
        label: 'run stress-test — Execute pipeline simulation',
        keywords: 'run stress test simulation latency',
        previewTitle: 'RUN STRESS-TEST',
        previewBody: 'Jumps directly to 04 / 07 Pipeline Stress Test and triggers the live scenario.',
        run: () => {
          dialog.current?.close();
          jumpTo('stress-test');
        },
      },
      {
        group: 'Stories',
        label: 'play — Centillion Wrapped',
        keywords: 'play wrapped stories replay',
        previewTitle: 'CENTILLION WRAPPED',
        previewBody: 'Full-screen interactive chapter story across offerings, industries, and stack.',
        run: () => {
          dialog.current?.close();
          click('wrapped-launch');
        },
      },
      ...SECTION_WAYPOINTS.map((section) => ({
        group: 'Section',
        label: `goto ${section.id} — ${section.label}`,
        keywords: `${section.short} ${section.label} goto`,
        previewTitle: section.label,
        previewBody: `Scrolls smoothly via Lenis directly to #${section.id}.`,
        run: () => {
          dialog.current?.close();
          jumpTo(section.id);
        },
      })),
      ...siteData.verticals.flatMap((v) => [
        {
          group: 'Industry',
          label: v.tab,
          keywords: [v.code, v.title, v.headline, v.summary, ...v.metrics, ...v.layers].join(' '),
          previewTitle: v.title,
          previewBody: `${v.headline}\n\n${v.summary}`,
          run: () => {
            dialog.current?.close();
            click(`tab-${v.id}`);
            requestAnimationFrame(() => jumpTo('verticals'));
          },
        },
        ...v.useCases.map((item, i) => ({
          group: 'Use case',
          label: item.name,
          keywords: [v.tab, v.headline, item.architecture, item.impact].join(' '),
          previewTitle: `${v.tab} // ${item.name}`,
          previewBody: `Pipeline: ${item.architecture}\n\nImpact: ${item.impact}`,
          run: () => {
            dialog.current?.close();
            click(`tab-${v.id}`);
            requestAnimationFrame(() => jumpTo('verticals', () => click(`case-${v.id}${i}`)));
          },
        })),
      ]),
      ...architectures.map((a, i) => ({
        group: 'Architecture preset',
        label: a.name,
        keywords: `${a.flow} ${scopes[a.scope].name}`,
        previewTitle: `PRESET // ${a.name}`,
        previewBody: `Flow: ${a.flow}\n\nGovernance: ${scopes[a.scope].governance}`,
        run: () => {
          dialog.current?.close();
          click(`architecture-${i}`);
          revealWorkbench('ontology', () => {});
        },
      })),
      ...projects.map((project) => ({
        group: groups.offering,
        label: `open ${project.id} — ${project.title}`,
        keywords: [project.code, project.category, ...project.tech, ...project.architectureFlow].join(' '),
        previewTitle: project.title,
        previewBody: `${project.description}\n\nFlow: ${project.architectureFlow.join(' → ')}`,
        run: () => {
          dialog.current?.close();
          selectOffering(project.id, () => {
            inspect({
              title: project.title,
              fields: {
                category: project.category,
                deliverables: project.tech,
                stages: project.architectureFlow,
              },
            });
          });
        },
      })),
      ...architectures.flatMap((a, i) =>
        a.nodes.map((node) => ({
          uid: a.name,
          group: groups.node,
          label: node.id,
          keywords: `${a.name} ${node.kind}`,
          previewTitle: `${node.kind.toUpperCase()} // ${node.id}`,
          previewBody: `Architecture: ${a.name}\nRate: ${node.rate} events/sec\nFields: ${Object.keys(
            node.fields,
          ).join(', ')}`,
          run: () => {
            dialog.current?.close();
            activate(i);
            revealWorkbench('ontology', () => {
              const button = document.getElementById(`lineage-${node.id}`);
              button?.scrollIntoView({ block: 'nearest', inline: 'center' });
              button?.click();
            });
          },
        })),
      ),
      ...skills.flatMap((group, domainIndex) =>
        group.items.map((item) => ({
          group: groups.capability,
          label: item.name,
          keywords: `${group.domain} ${item.impact}`,
          previewTitle: `${group.domain} // ${item.name}`,
          previewBody: item.impact,
          run: () => {
            dialog.current?.close();
            document.getElementById('index')?.dispatchEvent(
              new CustomEvent('book:open-domain', { detail: { domainIndex } }),
            );
            jumpTo('index', () => inspect(buildCapabilityInspection(group, item)));
          },
        })),
      ),
      ...credentials.map((entry, idx) => {
        const [heading, detail] = entry.split(' // ');
        return {
          group: 'Principle',
          label: heading,
          keywords: detail,
          previewTitle: `00${idx + 1} // ${heading}`,
          previewBody: detail,
          run: () => {
            dialog.current?.close();
            jumpTo(`principle-${idx}`);
          },
        };
      }),
      ...workbench.scenarios.map((scenario, i) => ({
        group: groups.scenario,
        label: scenario.name,
        keywords: `${scenario.event} ${scenario.action}`,
        previewTitle: `SCENARIO // ${scenario.name}`,
        previewBody: `${scenario.event}\nBaseline P95: ${scenario.baseline[0]} ms → Target: ${scenario.target[0]} ms`,
        run: () => {
          dialog.current?.close();
          jumpTo('stress-test', () => click(`scenario-option-${i}`));
        },
      })),
      ...workbench.presets.map((preset, i) => ({
        group: groups.preset,
        label: preset.name,
        keywords: preset.tab,
        previewTitle: `WORKBENCH PRESET // ${preset.name}`,
        previewBody: `Opens the Workbench in ${preset.tab} mode.`,
        run: () => {
          dialog.current?.close();
          runPreset(i);
        },
      })),
      ...scopes.map((scope, i) => ({
        group: groups.engagement,
        label: `Scope // ${scope.name}`,
        keywords: `${scope.name} ${scope.goal} ${scope.integration}`,
        previewTitle: `SCOPE // ${scope.name}`,
        previewBody: `${scope.goal}\n\nIntegrations: ${scope.integration}`,
        run: () => {
          dialog.current?.close();
          document
            .getElementById('contact')
            ?.dispatchEvent(new CustomEvent('scope:industry', { detail: { industry: i } }));
          jumpTo('contact');
        },
      })),
      {
        group: groups.engagement,
        label: ui.engagement,
        keywords: 'brief scope contact mailto',
        previewTitle: 'ENGAGEMENT SCOPE BUILDER',
        previewBody: 'Jump to Step 03 and focus organization/objective inputs.',
        run: () => {
          dialog.current?.close();
          jumpTo('contact', () =>
            document.getElementById('contact')?.dispatchEvent(new CustomEvent('scope:focus')),
          );
        },
      },
    ],
    [
      credentials,
      groups,
      inspect,
      projects,
      revealWorkbench,
      runPreset,
      selectOffering,
      skills,
      toggleTheme,
      ui.engagement,
      workbench,
    ],
  );

  const filtered = useMemo(() => {
    const clean = query.replace(/^[:/$>]\s*/, '');
    return allItems
      .map((command) => ({
        ...command,
        score: matchScore(command.label, `${command.group} ${command.keywords}`, clean),
      }))
      .filter((command) => Number.isFinite(command.score))
      .sort((a, b) => a.score - b.score);
  }, [allItems, query]);

  const executeTerminalText = (raw: string): boolean => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return false;

    if (cmd === 'help' || cmd === '?') {
      pushHistory('help');
      allItems[0].run();
      return true;
    }
    if (cmd === 'cat offerings' || cmd === 'ls offerings') {
      pushHistory('cat offerings');
      allItems[1].run();
      return true;
    }
    if (cmd === 'theme') {
      pushHistory('theme');
      toggleTheme();
      return true;
    }
    if (cmd === 'run stress-test' || cmd === 'run' || cmd === 'stress-test') {
      pushHistory('run stress-test');
      allItems[3].run();
      return true;
    }
    if (cmd === 'play' || cmd === 'wrapped') {
      pushHistory('play');
      allItems[4].run();
      return true;
    }
    if (cmd === 'tetris') {
      pushHistory('tetris');
      dialog.current?.close();
      window.dispatchEvent(new CustomEvent('centillion:tetris'));
      return true;
    }
    if (cmd === 'sudo deploy' || cmd === 'whoami' || cmd === 'ping ontology') {
      pushHistory(cmd);
      setStdout(
        [
          `$ ${cmd}`,
          'ROOT ACCESS VERIFIED // CENTILLION PRODUCTION KERNEL',
          '  [OK] Zero-Trust RBAC boundary enforced',
          '  [OK] SAP S/4HANA CDC offset synchronized (0 lag)',
          '  [OK] Ontology SDK objects validated (100% lineage)',
          '  TIP: Try typing `tetris` or `theme` in this shell.',
        ].join('\n'),
      );
      return true;
    }
    if (cmd.startsWith('goto ')) {
      const target = cmd.slice(5).trim();
      const wp = SECTION_WAYPOINTS.find(
        (w) => w.id === target || w.short.toLowerCase().includes(target),
      );
      if (wp) {
        pushHistory(`goto ${wp.id}`);
        dialog.current?.close();
        jumpTo(wp.id);
        return true;
      }
    }
    if (cmd.startsWith('open ')) {
      const term = cmd.slice(5).trim();
      const proj = projects.find(
        (p) =>
          p.id === term ||
          p.title.toLowerCase().includes(term) ||
          p.code.toLowerCase().includes(term),
      );
      if (proj) {
        pushHistory(`open ${proj.id}`);
        dialog.current?.close();
        selectOffering(proj.id);
        return true;
      }
    }
    return false;
  };

  function execute(index: number) {
    if (executeTerminalText(query)) {
      setQuery('');
      return;
    }
    const command = filtered[index];
    if (!command) return;
    pushHistory(command.label);
    requestAnimationFrame(command.run);
  }

  const activeItem = filtered[selected] ?? filtered[0];

  return (
    <>
      <button
        type="button"
        className="cmd-trigger"
        onClick={open}
        aria-label="Open command terminal"
        aria-haspopup="dialog"
        data-magnetic
        data-cursor="OPEN"
      >
        <RollText text={ui.search} />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="cmd-title"
        className="cmd-terminal-dialog"
        data-theme={theme}
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialog.current) {
            const rect = dialog.current!.getBoundingClientRect();
            if (
              e.clientX < rect.left ||
              e.clientX > rect.right ||
              e.clientY < rect.top ||
              e.clientY > rect.bottom
            ) {
              dialog.current?.close();
            }
          }
        }}
      >
        <div className="cmd-term-topbar">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <h2 id="cmd-title" className="ds-type-micro m-0 text-inherit">
              {ui.searchTitle} // TERMINAL
            </h2>
          </div>
          <button
            type="button"
            data-ds
            className="hero-node-close"
            onClick={() => dialog.current?.close()}
            aria-label="Close terminal"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="cmd-term-prompt-row">
          <span className="cmd-term-prompt-prefix" aria-hidden="true">
            centillion@prod:~$
          </span>
          <input
            ref={input}
            role="combobox"
            className="cmd-term-input"
            aria-label="Terminal command or fuzzy search"
            aria-expanded="true"
            aria-controls="cmd-results"
            aria-autocomplete="list"
            aria-activedescendant={filtered.length ? `cmd-${selected}` : undefined}
            placeholder="Type a command (help, goto workbench, theme, cat offerings, sudo deploy)…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
              setHistoryIdx(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Tab' && filtered.length) {
                e.preventDefault();
                setQuery(filtered[selected]?.label.split(' — ')[0] ?? query);
                return;
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                execute(selected);
                return;
              }
              if (e.key === 'ArrowUp' && (!query || historyIdx >= 0 || selected === 0)) {
                e.preventDefault();
                if (history.length) {
                  const nextHist = Math.min(history.length - 1, historyIdx + 1);
                  setHistoryIdx(nextHist);
                  setQuery(history[nextHist]);
                }
                return;
              }
              if (!filtered.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
              e.preventDefault();
              const next =
                (selected + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
              setSelected(next);
              document.getElementById(`cmd-${next}`)?.scrollIntoView({ block: 'nearest' });
            }}
          />
        </div>

        <div className="cmd-term-quickbar">
          <span className="ds-type-micro mr-1 text-inherit">Commands:</span>
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              data-ds
              className="ds-chip"
              onClick={() => {
                if (!executeTerminalText(cmd)) setQuery(cmd);
              }}
            >
              {cmd}
            </button>
          ))}
        </div>

        <div className="cmd-term-body">
          <div
            role="listbox"
            id="cmd-results"
            aria-label="Commands and search results"
            className="cmd-term-list"
          >
            {filtered.map((item, i) => (
              <button
                role="option"
                type="button"
                data-ds
                tabIndex={-1}
                id={`cmd-${i}`}
                key={`${item.group}::${item.label}::${item.uid ?? ''}`}
                aria-selected={selected === i}
                className="cmd-term-option"
                onPointerMove={() => setSelected(i)}
                onClick={() => {
                  pushHistory(item.label);
                  requestAnimationFrame(item.run);
                }}
              >
                <span className="truncate">{item.label}</span>
                <small className="shrink-0 opacity-75">{item.group}</small>
              </button>
            ))}
            {!filtered.length && (
              <p role="status" className="p-4 text-xs font-mono m-0">
                No match. Press Enter to run shell command or try `help`.
              </p>
            )}
          </div>

          <aside className="cmd-term-preview" aria-live="polite">
            <div>
              <span className="ds-type-micro block mb-2 text-inherit">
                {activeItem && query.trim()
                  ? `PREVIEW // ${activeItem.previewTitle ?? activeItem.label}`
                  : 'TERMINAL OUTPUT'}
              </span>
              <pre className="cmd-term-stdout">
                {activeItem && query.trim() ? activeItem.previewBody : stdout}
              </pre>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-current/15">
              <span className="ds-type-micro text-inherit">{filtered.length} entries</span>
              {activeItem && (
                <button
                  type="button"
                  data-ds
                  className="ds-chip"
                  onClick={() => {
                    pushHistory(activeItem.label);
                    requestAnimationFrame(activeItem.run);
                  }}
                >
                  Execute ↵
                </button>
              )}
            </div>
          </aside>
        </div>

        <div className="cmd-term-footer">
          <span>HISTORY (↑): {history.slice(0, 3).join(' · ')}</span>
          <span>TAB COMPLETE · ↑ HISTORY · ↵ RUN · ESC CLOSE</span>
        </div>
      </dialog>
    </>
  );
});
