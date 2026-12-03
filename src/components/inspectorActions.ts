import { createContext, useContext } from 'react';
import { scopes, type siteData } from '../data/siteData';
import { scrollToPosition } from '../scrollMotion';

export interface Inspection {
  title: string;
  fields: Record<string, unknown>;
  rate?: number;
  description?: { architecture:string; impact:string };
  action?: { label: string; run: () => void };
}

export const InspectorContext = createContext<(item: Inspection) => void>(() => {});
export const useInspector = () => useContext(InspectorContext);

export function jumpTo(id: string, after?: () => void) {
  const target = document.getElementById(id);
  if (target) scrollToPosition(target, after);
}

type SkillGroup = (typeof siteData.skills)[number];
type SkillItem = SkillGroup['items'][number];

export function buildCapabilityInspection(group: SkillGroup, item: SkillItem): Inspection {
  const scopeIndex = 'scope' in item && typeof item.scope === 'number' ? item.scope : undefined;
  const scopeInfo = scopeIndex !== undefined ? scopes[scopeIndex] : undefined;
  return {
    title: item.name,
    fields: {
      domain: group.domain,
      technical_specification: item.impact,
      ...(scopeInfo
        ? {
            industry_alignment: scopeInfo.name,
            integration_surface: scopeInfo.integration,
            governance_requirement: scopeInfo.governance,
          }
        : {
            execution_mode: 'Centillion Reference Blueprint',
          }),
    },
    action:
      scopeIndex !== undefined
        ? {
            label: '[ Scope ' + scopeInfo!.name + ' ↗ ]',
            run: () => {
              document.getElementById('contact')?.dispatchEvent(
                new CustomEvent('scope:industry', { detail: { industry: scopeIndex } }),
              );
              jumpTo('contact');
            },
          }
        : {
            label: '[ Open engagement scope builder ↗ ]',
            run: () => jumpTo('contact'),
          },
  };
}


