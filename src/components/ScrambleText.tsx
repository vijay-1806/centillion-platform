import type { ReactNode } from 'react';

export function ScrambleText({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <span className="scramble-text" data-scramble-text>
      <span>{children ?? text}</span>
      <span aria-hidden="true" className="scramble-overlay" />
    </span>
  );
}
