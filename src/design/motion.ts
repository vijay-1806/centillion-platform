export const MOTION_RULES = {
  lenis: {
    lerp: 0.085,
    smoothWheel: true,
  },
  gsap: {
    easeOut: 'power4.out',
    easeInOut: 'power2.inOut',
    revealDuration: 0.9,
    staggerWords: 0.045,
    staggerLines: 0.12,
    scrubSmooth: 0.4,
  },
  spring: {
    snappy: { type: 'spring' as const, stiffness: 420, damping: 32 },
    gentle: { type: 'spring' as const, stiffness: 260, damping: 28 },
    magnetic: { duration: 0.28, ease: 'power3.out' },
  },
  cursorLabels: {
    drag: 'DRAG',
    open: 'OPEN',
    play: 'PLAY',
    dive: 'DIVE',
    inspect: 'INSPECT',
    explore: 'EXPLORE',
    flip: 'FLIP',
  },
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => {
    finished: Promise<void>;
    ready: Promise<void>;
    updateCallbackDone?: Promise<void>;
  };
};

/**
 * Wraps UI state switches or section transitions in the native View Transitions API
 * when supported and motion is not reduced; otherwise runs the update synchronously.
 */
export function withViewTransition(update: () => void): void {
  const doc = document as ViewTransitionDoc;
  if (prefersReducedMotion() || typeof doc.startViewTransition !== 'function') {
    update();
    return;
  }
  try {
    const vt = doc.startViewTransition(() => {
      update();
    });
    vt?.ready?.catch(() => {});
    vt?.finished?.catch(() => {});
    vt?.updateCallbackDone?.catch(() => {});
  } catch {
    update();
  }
}
