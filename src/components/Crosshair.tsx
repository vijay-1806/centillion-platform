import React from 'react';

interface CrosshairProps {
  className?: string;
}

/**
 * Architectural '+' crosshair grid intersection marker.
 * Uses strict monochrome border token colors.
 */
export const Crosshair: React.FC<CrosshairProps> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none select-none font-mono text-[11px] leading-none text-[var(--mono-border-strong)] ${className}`}
  >
    +
  </span>
);

interface CornerCrosshairsProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Wraps an architectural block with crisp '+' crosshair markers at all 4 corners.
 */
export const CornerFrame: React.FC<CornerCrosshairsProps> = ({ children, className = '' }) => (
  <div className={`relative border border-[var(--mono-border)] ${className}`}>
    <Crosshair className="absolute -top-[6px] -left-[4px] z-10 bg-[var(--mono-bg)] px-[1px]" />
    <Crosshair className="absolute -top-[6px] -right-[4px] z-10 bg-[var(--mono-bg)] px-[1px]" />
    <Crosshair className="absolute -bottom-[6px] -left-[4px] z-10 bg-[var(--mono-bg)] px-[1px]" />
    <Crosshair className="absolute -bottom-[6px] -right-[4px] z-10 bg-[var(--mono-bg)] px-[1px]" />
    {children}
  </div>
);
