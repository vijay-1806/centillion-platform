import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '../scrollMotion';
import { prefersReducedMotion } from '../design/motion';
import './systems-behaviour.css';

export interface PuzzlePiece {
  id: string;
  content: ReactNode;
  scatterX?: number;
  scatterY?: number;
  scatterRotate?: number;
}

interface PuzzleAssembleProps {
  pieces: PuzzlePiece[];
  containerClassName?: string;
  pieceClassName?: string;
  onAssemblyChange?: (assembly: number) => void;
  showBar?: boolean;
}

/**
 * <PuzzleAssemble>
 * Content pieces start scattered/rotated. Scroll progress, cursor proximity,
 * or touch dragging pull them magnetically into assembled alignment.
 * On pointer leave (while scroll hasn't locked), pieces loosen slightly.
 */
export function PuzzleAssemble({
  pieces,
  containerClassName = '',
  pieceClassName = '',
  onAssemblyChange,
  showBar = true,
}: PuzzleAssembleProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [assembly, setAssembly] = useState(() => (prefersReducedMotion() ? 1 : 0));
  const scrollAssemblyRef = useRef(0);
  const cursorBoostRef = useRef(0);
  const manualLockRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; base: number } | null>(null);

  // Deterministic scatter vectors per index if omitted
  const vectors = useMemo(
    () =>
      pieces.map((p, idx) => ({
        x: p.scatterX ?? (idx % 2 === 0 ? -1 : 1) * (18 + ((idx * 17) % 44)),
        y: p.scatterY ?? (idx % 3 === 0 ? -1 : 1) * (14 + ((idx * 23) % 36)),
        r: p.scatterRotate ?? (idx % 2 === 0 ? -1 : 1) * (5 + ((idx * 7) % 14)),
      })),
    [pieces],
  );

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const pieceEls = Array.from(stage.querySelectorAll<HTMLElement>('[data-puzzle-piece]'));
      const movers = pieceEls.map((el) => ({
        x: gsap.quickTo(el, 'x', { duration: 0.42, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.42, ease: 'power3.out' }),
        r: gsap.quickTo(el, 'rotation', { duration: 0.42, ease: 'power3.out' }),
      }));

      const apply = () => {
        const raw =
          manualLockRef.current !== null
            ? manualLockRef.current
            : Math.min(1, Math.max(0, scrollAssemblyRef.current * 0.72 + cursorBoostRef.current * 0.45));
        const scatter = 1 - raw;

        for (let i = 0; i < movers.length; i++) {
          const v = vectors[i];
          if (!v) continue;
          movers[i].x(v.x * scatter);
          movers[i].y(v.y * scatter);
          movers[i].r(v.r * scatter);
        }
        setAssembly(raw);
        onAssemblyChange?.(raw);
      };

      const st = ScrollTrigger.create({
        trigger: stage,
        start: 'top 84%',
        end: 'center 46%',
        scrub: true,
        onUpdate: (self) => {
          scrollAssemblyRef.current = self.progress;
          apply();
        },
      });

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const rect = stage.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const maxDist = Math.max(rect.width, rect.height) * 0.75;
        cursorBoostRef.current = Math.max(0, 1 - dist / Math.max(1, maxDist));
        apply();
      };

      const onPointerLeave = () => {
        // Loosen slightly when cursor exits
        cursorBoostRef.current = 0;
        apply();
      };

      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerleave', onPointerLeave);
      apply();

      return () => {
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerleave', onPointerLeave);
        st.kill();
      };
    });

    return () => media.revert();
  }, [vectors, onAssemblyChange]);

  // Sync manualLock / touch drag updates immediately into piece transforms
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion() || manualLockRef.current === null) return;
    const pieceEls = Array.from(stage.querySelectorAll<HTMLElement>('[data-puzzle-piece]'));
    const scatter = 1 - assembly;
    pieceEls.forEach((el, i) => {
      const v = vectors[i];
      if (!v) return;
      gsap.to(el, {
        x: v.x * scatter,
        y: v.y * scatter,
        rotation: v.r * scatter,
        duration: 0.35,
        ease: 'power3.out',
      });
    });
  }, [assembly, vectors]);

  const pct = Math.round(assembly * 100);

  return (
    <div
      ref={stageRef}
      className="ds-puzzle-stage"
      data-cursor={pct < 92 ? 'DRAG' : 'VIEW'}
      onPointerDown={(e) => {
        if (e.pointerType !== 'touch' && e.button !== 0) return;
        dragStartRef.current = { x: e.clientX, base: assembly };
      }}
      onPointerMove={(e) => {
        if (!dragStartRef.current || e.buttons === 0) return;
        const dx = e.clientX - dragStartRef.current.x;
        if (Math.abs(dx) < 6) return;
        const next = Math.min(1, Math.max(0, dragStartRef.current.base + dx / 180));
        manualLockRef.current = next;
        setAssembly(next);
        onAssemblyChange?.(next);
      }}
      onPointerUp={() => {
        dragStartRef.current = null;
      }}
    >
      {showBar && (
        <div className="ds-puzzle-bar">
          <span className="ds-type-micro">
            ASSEMBLY · {pct}% {pct >= 92 ? '// LOCKED' : '// MOVE CURSOR OR DRAG'}
          </span>
          <div className="ds-puzzle-meter" aria-hidden="true">
            <div className="ds-puzzle-meter-fill" style={{ width: `${pct}%` }} />
          </div>
          <button
            type="button"
            data-ds
            className="ds-chip"
            onClick={() => {
              const next = assembly >= 0.9 ? 0 : 1;
              manualLockRef.current = next;
              setAssembly(next);
              onAssemblyChange?.(next);
            }}
          >
            {assembly >= 0.9 ? 'Scatter' : 'Snap all'}
          </button>
        </div>
      )}

      <div className={containerClassName}>
        {pieces.map((piece, idx) => (
          <div
            key={piece.id}
            data-puzzle-piece={idx}
            className={`ds-puzzle-piece ${pieceClassName}`}
          >
            {piece.content}
          </div>
        ))}
      </div>
    </div>
  );
}
