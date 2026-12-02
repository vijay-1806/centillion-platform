import { useCallback, useEffect, useRef, useState } from 'react';
import { siteData } from '../data/siteData';
import { jumpTo, useInspector } from './inspectorActions';
import type { Tab } from './Workbench';
import { ScrambleText } from './ScrambleText';

interface Props {
  closeMenu: () => void;
  selectOffering: (id: string, after?: () => void) => void;
  revealWorkbench: (tab: Tab, after: () => void) => void;
  runPreset: (index: number) => void;
}

function matchScore(text: string, query: string) {
  let score = 0;
  for (const word of query.toLowerCase().trim().split(/\s+/).filter(Boolean)) {
    const exact = text.indexOf(word);
    if (exact >= 0) { score += exact < 2 ? 0 : 4; continue; }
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

export function CommandPalette({ closeMenu, selectOffering, runPreset, revealWorkbench }: Props) {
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
  const { ui, projects, skills, workbench } = siteData;
  const groups = ui.searchGroups;
  const click = (id: string) => document.getElementById(id)?.click();
  const commands = [
    ...projects.map(project => ({
      group: groups.offering, label: project.title, run: () => selectOffering(project.id, () => {
        inspect({ title: project.title, fields: { category: project.category, deliverables: project.tech, stages: project.architectureFlow } });
      }),
    })),
    ...workbench.lineage.map(node => ({
      group: groups.node, label: node.id, run: () => revealWorkbench('ontology', () => click('lineage-' + node.id)),
    })),
    ...skills.flatMap(group => group.items).map(item => ({
      group: groups.capability, label: item, run: () => jumpTo('capability-' + item, () => click('capability-' + item)),
    })),
    ...[...workbench.policies, ...ui.capacity].map((control, i) => ({
      group: groups.control, label: control, run: () => revealWorkbench('governance', () => {
        const panel = document.getElementById('panel-governance');
        const policy = panel?.querySelector('[data-control-index="' + i + '"]');
        const slider = panel?.querySelectorAll<HTMLInputElement>('input[type=range]')[i - workbench.policies.length];
        inspect({ title: control, fields: {
          state: policy ? (policy.getAttribute('aria-checked') === 'true' ? 'Enabled' : 'Bypassed') : slider?.value,
          metrics: Array.from(panel?.querySelectorAll('[role=meter]') ?? [], meter => ({
            label: meter.getAttribute('aria-label'), value: meter.getAttribute('aria-valuenow'),
          })),
        } });
      }),
    })),
    ...workbench.scenarios.map((scenario, i) => ({
      group: groups.scenario, label: scenario.name, run: () => jumpTo('scenario-title', () => {
        click('scenario-option-' + i);
        inspect({ title: scenario.name, fields: { incident: scenario.event, action: scenario.action,
          baseline_p95_ms: scenario.baseline[0], target_p95_ms: scenario.target[0] } });
      }),
    })),
    ...workbench.presets.map((preset, i) => ({ group: groups.preset, label: preset.name, run: () => runPreset(i) })),
    { group: groups.engagement, label: ui.engagement, run: () => jumpTo('contact', () =>
      document.querySelector<HTMLInputElement>('#contact input')?.focus({ preventScroll: true })) },
  ].map(command => ({ ...command, score: matchScore((command.label + ' ' + command.group).toLowerCase(), query) }))
    .filter(command => Number.isFinite(command.score)).sort((a, b) => a.score - b.score);

  function execute(index: number) {
    const command = commands[index];
    if (!command) return;
    dialog.current?.close();
    requestAnimationFrame(command.run);
  }

  return <>
    <button className="cmd-trigger" onClick={open} aria-label="Open command palette" aria-haspopup="dialog">[ <ScrambleText text={ui.search}/> ]</button>
    <dialog ref={dialog} aria-labelledby="cmd-title" className="command-dialog" data-lenis-prevent onClick={e => {
      if (e.target === dialog.current) {
        const rect = dialog.current!.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.current?.close();
      }
    }}>
      <div className="cmd-heading"><h2 id="cmd-title">{ui.searchTitle}</h2><button onClick={() => dialog.current?.close()} aria-label="Close command palette">[ ESC ]</button></div>
      <input ref={input} role="combobox" aria-label="Search commands" aria-expanded="true" aria-controls="cmd-results" aria-autocomplete="list" aria-activedescendant={commands.length ? 'cmd-' + selected : undefined} placeholder={ui.searchPlaceholder} value={query}
        onChange={e => { setQuery(e.target.value); setSelected(0); }}
        onKeyDown={e => {
          if (e.key === 'Enter') { e.preventDefault(); execute(selected); }
          if (!commands.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
          e.preventDefault();
          const next = (selected + (e.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length;
          setSelected(next);
          document.getElementById('cmd-' + next)?.scrollIntoView({ block: 'nearest' });
        }}/>
      <div role="listbox" id="cmd-results" aria-label="Commands" className="cmd-results">
        {commands.map((item, i) => <button role="option" tabIndex={-1} id={'cmd-' + i} key={item.group + item.label} aria-selected={selected === i} onPointerMove={() => setSelected(i)} onClick={() => execute(i)}><small>{item.group}</small>{item.label}</button>)}
      </div>
      {!commands.length && <p role="status">{ui.noResults}</p>}
    </dialog>
  </>;
}
