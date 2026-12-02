import { useState } from 'react';
import { jumpTo, useInspector } from './inspectorActions';
import { siteData } from '../data/siteData';

export function OfferingBlueprint({ project }: { project: (typeof siteData.projects)[number] }) {
  const inspect = useInspector();
  const deliverables: Record<string, string[]> = siteData.blueprintDeliverables;
  const [stage, setStage] = useState(0);
  return <div className="offering-blueprint">
    <h4 className="eyebrow">Architectural blueprint / {project.code}</h4>
    <ol className="blueprint-stages" aria-label="Architecture stages">
      {project.architectureFlow.map((step, index) => <li key={step}>
        <button aria-pressed={stage === index} onClick={() => {
          setStage(index);
          inspect({ title: step, fields: { offering: project.title, stage: index + 1,
            deliverable: deliverables[project.id]?.[index], milestone: project.architectureFlow[index + 1] ?? 'Production handoff' },
            action: { label: siteData.ui.addToScope, run: () => {
              document.getElementById('contact')?.dispatchEvent(new CustomEvent('scope:add', { detail: project.id }));
              jumpTo('contact');
            } },
          });
        }}>
          <span>{String(index + 1).padStart(2, '0')} /</span> {step}
        </button>
      </li>)}
    </ol>
    <div className="blueprint-inspector" aria-live="polite">
      <h4 className="eyebrow">Stage {String(stage + 1).padStart(2, '0')} / Technical deliverables</h4>
      <p>{deliverables[project.id]?.[stage] ?? project.architectureFlow[stage]}</p>
    </div>
  </div>;
}
