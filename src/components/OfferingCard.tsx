import type { ReactNode } from 'react';

export function OfferingCard({ children }: { children: ReactNode }) {
  return <div className="ds-offering-card">{children}</div>;
}
