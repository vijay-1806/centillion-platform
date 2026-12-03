import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  ids: string[];
  active: number;
  expandedId?: string | null;
  select: (index: number) => void;
  onExpand?: (index: number) => void;
  render: (index: number) => ReactNode;
}

export function IndustryDeck({
  ids,
  active,
  expandedId = null,
  select,
  onExpand,
  render,
}: Props) {
  const reduced = useReducedMotion();
  const deck = useRef<HTMLDivElement>(null);
  const blocked = useRef(false);
  const dragged = useRef(false);
  const [direction, setDirection] = useState(1);

  const x = useMotionValue(0);
  const hoverX = useMotionValue(0);
  const hoverY = useMotionValue(0);

  const angleZ = useTransform(x, [-440, 0, 440], [-7, 0, 7]);
  const dragRotateY = useTransform(x, [-440, 0, 440], [-10, 0, 10]);
  const tiltX = useTransform(hoverY, [-0.5, 0.5], [2.4, -2.4]);
  const tiltY = useTransform(hoverX, [-0.5, 0.5], [-3, 3]);
  const combinedRotateY = useTransform(() => dragRotateY.get() + tiltY.get());

  const nextScale = useTransform(x, [-260, 0, 260], [1, 0.955, 1]);
  const nextLift = useTransform(x, [-260, 0, 260], [0, -14, 0]);
  const nextOpacity = useTransform(x, [-260, 0, 260], [1, 0.72, 1]);

  const wrap = (i: number) => (i + ids.length) % ids.length;

  useLayoutEffect(() => {
    x.stop();
    x.set(0);
    hoverX.set(0);
    hoverY.set(0);
    blocked.current = false;
    return () => x.stop();
  }, [active, x, hoverX, hoverY]);

  function advance(delta: number, velocity = 0) {
    if (blocked.current) return;
    setDirection(delta);
    if (reduced) {
      select(wrap(active + delta));
      return;
    }
    blocked.current = true;
    const width = deck.current?.clientWidth ?? 900;
    animate(x, -delta * (width + 180), {
      type: 'spring',
      stiffness: 240,
      damping: 26,
      velocity: velocity || -delta * 920,
      onComplete: () => select(wrap(active + delta)),
    });
  }

  return (
    <>
      <div className="ds-deck-controls">
        <div className="flex items-baseline gap-3">
          <span className="ds-deck-counter" aria-live="polite">
            {active + 1} / {ids.length}
          </span>
          <span className="ds-type-micro">Case Blueprint · Drag or swipe</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-ds
            data-magnetic
            className="ds-chip"
            aria-label="Previous blueprint"
            onClick={() => advance(-1)}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            data-ds
            data-magnetic
            className="ds-chip"
            aria-label="Next blueprint"
            onClick={() => advance(1)}
          >
            <span>Next</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="ds-deck-stage" ref={deck} data-cursor="DRAG">
        {ids.map((id, i) => {
          const front = i === active;
          const next = i === wrap(active + direction);
          return (
            <motion.div
              key={id}
              role="tabpanel"
              id={`panel-${id}`}
              aria-labelledby={`tab-${id}`}
              data-flip-id={front && expandedId !== id ? `blueprint-${id}` : undefined}
              className="ds-deck-card"
              data-front={front}
              inert={!front}
              aria-hidden={!front}
              style={
                front
                  ? {
                      x,
                      rotateZ: reduced ? 0 : angleZ,
                      rotateX: reduced ? 0 : tiltX,
                      rotateY: reduced ? 0 : combinedRotateY,
                      scale: 1,
                      y: 0,
                      zIndex: 3,
                    }
                  : next
                    ? {
                        x: 0,
                        rotateZ: 0,
                        scale: reduced ? 1 : nextScale,
                        y: reduced ? -12 : nextLift,
                        opacity: reduced ? 0.72 : nextOpacity,
                        zIndex: 2,
                      }
                    : { x: 0, rotateZ: 0, scale: 0.91, y: -26, opacity: 0.42, zIndex: 1 }
              }
              onPointerMove={(e) => {
                if (!front || reduced || e.pointerType !== 'mouse' || dragged.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                hoverX.set((e.clientX - rect.left) / rect.width - 0.5);
                hoverY.set((e.clientY - rect.top) / rect.height - 0.5);
              }}
              onPointerLeave={() => {
                animate(hoverX, 0, { duration: 0.3 });
                animate(hoverY, 0, { duration: 0.3 });
              }}
              onPointerDownCapture={() => {
                dragged.current = false;
              }}
              onClick={(e) => {
                if (!front || dragged.current || !onExpand) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest('button, a, input, [role="button"]')) return;
                onExpand(i);
              }}
              onClickCapture={(e) => {
                if (e.detail && dragged.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
              onPanStart={() => {
                if (!blocked.current) x.stop();
              }}
              onPan={(_, info) => {
                if (!front || blocked.current || Math.abs(info.offset.x) < Math.abs(info.offset.y))
                  return;
                const dx = info.offset.x;
                if (Math.abs(dx) > 6) dragged.current = true;
                setDirection(dx < 0 ? 1 : -1);
                if (!reduced && deck.current) {
                  x.set(dx / (1 + (Math.abs(dx) / deck.current.clientWidth) * 0.42));
                }
              }}
              onPanEnd={(_, info) => {
                if (!front || blocked.current || !deck.current) return;
                const { x: dx, y: dy } = info.offset;
                const threshold = Math.min(125, deck.current.clientWidth * 0.2);
                if (
                  Math.abs(dx) > Math.abs(dy) &&
                  (Math.abs(dx) > threshold || (Math.abs(dx) > 22 && Math.abs(info.velocity.x) > 420))
                ) {
                  advance(dx < 0 ? 1 : -1, info.velocity.x);
                } else {
                  animate(x, 0, { type: 'spring', stiffness: 360, damping: 26 });
                }
              }}
            >
              {render(i)}
            </motion.div>
          );
        })}
      </div>
    </>
  );
}
