import { createContext, useContext } from 'react';
import { scrollToPosition } from '../scrollMotion';

export interface Inspection {
  title: string;
  fields: Record<string, unknown>;
  rate?: number;
  action?: { label: string; run: () => void };
}

export const InspectorContext = createContext<(item: Inspection) => void>(() => {});
export const useInspector = () => useContext(InspectorContext);

export function jumpTo(id: string, after?: () => void) {
  const target = document.getElementById(id);
  if (target) scrollToPosition(target, after);
}

