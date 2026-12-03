import { ArrowUpRight } from 'lucide-react';
import { siteData } from '../data/siteData';
import { RollText } from './RollText';
import { jumpTo } from './inspectorActions';

interface SubOfferingDetailProps {
  project: (typeof siteData.projects)[number];
  offeringIndex: number;
  stageIndex: number;
  deliverable: string;
}

/**
 * Shared 12-column wide landscape detail layout for every offering sub-stage
 * (Foundry/AIP, Cloud/Data, Strategy/Execution Roadmaps/Responsible AI, Governance).
 * Uses normal-flow header pills above the title and balanced clamp() typography so
 * titles never clip or collide across 360px–2560px viewports.
 */
export function SubOfferingDetail({
  project,
  offeringIndex,
  stageIndex,
  deliverable,
}: SubOfferingDetailProps) {
  const { ontology } = siteData;
  const stageName = project.architectureFlow[stageIndex] ?? project.title;
  const ontologyMatch = ontology[offeringIndex] ?? ontology[0];
  const shortCode = project.code.split('—')[0]?.trim() || project.code;
  const stageNum = String(stageIndex + 1).padStart(2, '0');
  const stageTotal = String(project.architectureFlow.length).padStart(2, '0');

  return (
    <div className="ds-suboffering-grid">
      {/* Left 7 columns: normal-flow pills + balanced title + description + capability chips */}
      <div className="ds-suboffering-left">
        <div className="ds-suboffering-pills">
          <span className="ds-sticker">
            SUB-OFFERING {stageNum} / {stageTotal}
          </span>
          <span className="ds-sticker ds-sticker--inverted">{shortCode}</span>
        </div>

        <h4 className="ds-suboffering-title">{stageName}</h4>

        <p className="ds-suboffering-desc">{project.description}</p>

        <ul className="ds-offering-tech" aria-label={`${stageName} capabilities`}>
          {project.tech.map((capability) => (
            <li key={capability}>{capability}</li>
          ))}
        </ul>
      </div>

      {/* Right 5 columns: Practice deliverable panel + The result metric block */}
      <div className="ds-suboffering-right">
        <div className="ds-suboffering-panel">
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--ds-border)]">
            <span className="ds-type-micro">Practice Deliverable // 0{stageIndex + 1}</span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em]">
              {project.status}
            </span>
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-[var(--ds-ink)] m-0 mb-3">
            {deliverable}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--ds-border)]">
            <span className="ds-type-micro opacity-75">{project.category}</span>
            <a
              href="#contact"
              data-ds
              data-cursor="OPEN"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] hover:underline underline-offset-4"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById('contact')
                  ?.dispatchEvent(new CustomEvent('scope:add', { detail: project.id }));
                jumpTo('contact');
              }}
            >
              <RollText text="Add to scope" />
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="ds-suboffering-result">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="ds-type-micro">The result</span>
            <strong className="font-display text-sm sm:text-base font-medium">
              {ontologyMatch?.action ?? project.status}
            </strong>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(ontologyMatch?.metrics ?? []).map((metric) => (
              <span key={metric} className="ds-sticker">
                {metric}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
