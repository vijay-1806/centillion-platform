import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { architectures, scopes, siteData } from '../data/siteData';
import { jumpTo, buildCapabilityInspection, useInspector } from './inspectorActions';
import type { Tab } from './Workbench';
import { ScrambleText } from './ScrambleText';

interface Props {
  closeMenu: () => void;
  selectOffering: (id: string, after?: () => void) => void;
  revealWorkbench: (tab: Tab, after: () => void) => void;
  runPreset: (index: number) => void;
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
  const text = name + ' ' + normalize(metadata);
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

export const CommandPalette = memo(function CommandPalette({
  closeMenu,
  selectOffering,
  runPreset,
  revealWorkbench,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);

  const open = useCallback(() => {
    closeMenu();
    setQuery('');
    setSelected(0);
    dialog.current?.showModal();
    input.current?.focus();
  }, [closeMenu]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey) return;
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
    const button = document.getElementById('architecture-' + i);
    if (button?.getAttribute('aria-pressed') !== 'true') button?.click();
  };

  const commands = [
    { group: 'Stories', label: 'Centillion Wrapped', run: () => click('wrapped-launch') },
    ...siteData.nav.map((section) => ({
      group: 'Section',
      label: section.label,
      keywords: section.short + ' Centillion Architecture',
      run: () => jumpTo(section.id),
    })),
    ...siteData.verticals.flatMap((v) => [
      {
        group: 'Industry',
        label: v.tab,
        keywords: [v.code, v.title, v.headline, v.summary, ...v.metrics, ...v.layers].join(' '),
        run: () => {
          click('tab-' + v.id);
          requestAnimationFrame(() => jumpTo('verticals'));
        },
      },
      ...v.useCases.map((item, i) => ({
        group: 'Use case',
        label: item.name,
        keywords: [
          v.tab,
          v.headline,
          item.architecture,
          item.impact,
          item.name.includes('Fraud') ? 'fraud detection' : '',
          item.name.includes('Trial') ? 'clinical trials gxp hipaa' : '',
          item.name.includes('Cold-Chain') ? 'cold chain gxp' : '',
        ].join(' '),
        run: () => {
          click('tab-' + v.id);
          requestAnimationFrame(() => jumpTo('verticals', () => click('case-' + v.id + i)));
        },
      })),
    ]),
    ...architectures.map((a, i) => ({
      group: 'Architecture preset',
      label: a.name,
      keywords: a.flow + ' ' + scopes[a.scope].name + ' ' + scopes[a.scope].governance,
      run: () => {
        click('architecture-' + i);
        revealWorkbench('ontology', () => {});
      },
    })),
    ...projects.map((project) => ({
      group: groups.offering,
      label: project.title,
      keywords: [project.code, project.category, ...project.tech, ...project.architectureFlow].join(' '),
      run: () =>
        selectOffering(project.id, () => {
          inspect({
            title: project.title,
            fields: {
              category: project.category,
              deliverables: project.tech,
              stages: project.architectureFlow,
            },
          });
        }),
    })),
    ...architectures.flatMap((a, i) =>
      a.nodes.map((node) => ({
        uid: a.name,
        group: groups.node,
        label: node.id,
        keywords: a.name + ' ' + node.kind,
        run: () => {
          activate(i);
          revealWorkbench('ontology', () => {
            const button = document.getElementById('lineage-' + node.id);
            button?.scrollIntoView({ block: 'nearest', inline: 'center' });
            button?.click();
          });
        },
      })),
    ),
    ...skills.flatMap((group, domainIndex) =>
      group.items.map((item) => {
        const scopeIndex = 'scope' in item && typeof item.scope === 'number' ? item.scope : undefined;
        const scopeName = scopeIndex !== undefined ? scopes[scopeIndex]?.name ?? '' : '';
        return {
          group: groups.capability,
          label: item.name,
          keywords: [group.domain, item.impact, scopeName].join(' '),
          run: () => {
            document.getElementById('index')?.dispatchEvent(
              new CustomEvent('book:open-domain', { detail: { domainIndex } }),
            );
            jumpTo('index', () => inspect(buildCapabilityInspection(group, item)));
          },
        };
      }),
    ),
    ...credentials.map((entry, idx) => {
      const [heading, detail] = entry.split(' // ');
      return {
        group: 'Principle',
        label: heading,
        keywords: detail,
        run: () =>
          jumpTo('principle-' + idx, () => {
            inspect({
              title: heading,
              fields: { principle_index: '0' + (idx + 1), guarantee: detail },
              action: { label: '[ Initiate engagement ↗ ]', run: () => jumpTo('contact') },
            });
          }),
      };
    }),
    ...[...workbench.policies, ...ui.capacity].map((control, i) => ({
      group: groups.control,
      label: control,
      keywords: 'governance finops rbac compliance',
      run: () =>
        revealWorkbench('governance', () => {
          const panel = document.getElementById('panel-governance');
          const policy = panel?.querySelector('[data-control-index="' + i + '"]');
          const slider = panel?.querySelectorAll<HTMLInputElement>('input[type=range]')[i - workbench.policies.length];
          inspect({
            title: control,
            fields: {
              state: policy ? (policy.getAttribute('aria-checked') === 'true' ? 'Enabled' : 'Bypassed') : slider?.value,
              metrics: Array.from(panel?.querySelectorAll('[role=meter]') ?? [], (meter) => ({
                label: meter.getAttribute('aria-label'),
                value: meter.getAttribute('aria-valuenow'),
              })),
            },
          });
        }),
    })),
    ...workbench.scenarios.map((scenario, i) => ({
      group: groups.scenario,
      label: scenario.name,
      keywords: scenario.event + ' ' + scenario.action,
      run: () =>
        jumpTo('scenario-title', () => {
          click('scenario-option-' + i);
          inspect({
            title: scenario.name,
            fields: {
              incident: scenario.event,
              action: scenario.action,
              baseline_p95_ms: scenario.baseline[0],
              target_p95_ms: scenario.target[0],
            },
          });
        }),
    })),
    ...workbench.presets.map((preset, i) => ({
      group: groups.preset,
      label: preset.name,
      keywords: preset.tab,
      run: () => runPreset(i),
    })),
    ...scopes.map((scope, i) => ({
      group: groups.engagement,
      label: 'Scope // ' + scope.name,
      keywords: [scope.name, scope.goal, scope.integration, scope.governance].join(' '),
      run: () => {
        document.getElementById('contact')?.dispatchEvent(
          new CustomEvent('scope:industry', { detail: { industry: i } }),
        );
        jumpTo('contact');
      },
    })),
    {
      group: groups.engagement,
      label: ui.engagement,
      keywords: 'brief scope contact mailto',
      run: () =>
        jumpTo('contact', () =>
          document.querySelector<HTMLInputElement>('#contact input')?.focus({ preventScroll: true }),
        ),
    },
  ]
    .map((command) => ({
      ...command,
      score: matchScore(command.label, command.group + ' ' + ('keywords' in command ? command.keywords : ''), query),
    }))
    .filter((command) => Number.isFinite(command.score))
    .sort((a, b) => a.score - b.score);

  function execute(index: number) {
    const command = commands[index];
    if (!command) return;
    dialog.current?.close();
    requestAnimationFrame(command.run);
  }

  return (
    <>
      <button className="cmd-trigger" onClick={open} aria-label="Open command palette" aria-haspopup="dialog">
        [ <ScrambleText text={ui.search} /> ]
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="cmd-title"
        className="command-dialog"
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dialog.current) {
            const rect = dialog.current!.getBoundingClientRect();
            if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
              dialog.current?.close();
            }
          }
        }}
      >
        <div className="cmd-heading">
          <h2 id="cmd-title">{ui.searchTitle}</h2>
          <button onClick={() => dialog.current?.close()} aria-label="Close command palette">
            [ ESC ]
          </button>
        </div>
        <input
          ref={input}
          role="combobox"
          aria-label="Search commands"
          aria-expanded="true"
          aria-controls="cmd-results"
          aria-autocomplete="list"
          aria-activedescendant={commands.length ? 'cmd-' + selected : undefined}
          placeholder={ui.searchPlaceholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              execute(selected);
            }
            if (!commands.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
            e.preventDefault();
            const next = (selected + (e.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length;
            setSelected(next);
            document.getElementById('cmd-' + next)?.scrollIntoView({ block: 'nearest' });
          }}
        />
        <div role="listbox" id="cmd-results" aria-label="Commands" className="cmd-results">
          {commands.map((item, i) => (
            <button
              role="option"
              tabIndex={-1}
              id={'cmd-' + i}
              key={item.group + '::' + item.label + ('uid' in item ? '::' + item.uid : '')}
              aria-selected={selected === i}
              onPointerMove={() => setSelected(i)}
              onClick={() => execute(i)}
            >
              <small>{item.group}</small>
              {item.label}
            </button>
          ))}
        </div>
        {!commands.length && <p role="status">{ui.noResults}</p>}
        <div className="cmd-footer">
          <span>{commands.length} RESULTS</span>
          <span>↑↓ NAVIGATE · ↵ EXECUTE · ESC CLOSE</span>
        </div>
      </dialog>
    </>
  );
});
