import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  ids: string[];
  active: number;
  direction?: number;
  expandedId?: string | null;
  select: (index: number) => void;
  onExpand?: (index: number) => void;
  render: (index: number) => ReactNode;
}

export function IndustryDeck({
  ids,
  active,
  direction: externalDirection = 1,
  expandedId = null,
  select,
  onExpand,
  render,
}: Props) {
  const reduced = Boolean(useReducedMotion());
  const deck = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const [swipeDir, setSwipeDir] = useState(externalDirection);

  const dragX = useMotionValue(0);
  const hoverX = useMotionValue(0);
  const hoverY = useMotionValue(0);

  const angleZ = useTransform(dragX, [-440, 0, 440], [-7, 0, 7]);
  const dragRotateY = useTransform(dragX, [-440, 0, 440], [-10, 0, 10]);
  const tiltX = useTransform(hoverY, [-0.5, 0.5], [2.2, -2.2]);
  const tiltY = useTransform(hoverX, [-0.5, 0.5], [-2.8, 2.8]);
  const combinedRotateY = useTransform(() => dragRotateY.get() + tiltY.get());

  const wrap = (i: number) => (i + ids.length) % ids.length;

  useLayoutEffect(() => {
    dragX.set(0);
    hoverX.set(0);
    hoverY.set(0);
  }, [active, dragX, hoverX, hoverY]);

  function advance(delta: number) {
    setSwipeDir(delta);
    dragX.set(0);
    select(wrap(active + delta));
  }

  const effectiveDir = externalDirection !== 0 ? externalDirection : swipeDir;
  const activeId = ids[active];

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

      <div
        className="ds-deck-stage"
        ref={deck}
        data-cursor="DRAG"
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            advance(-1);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            advance(1);
          }
        }}
      >
        {/* Decorative silent card-stack backplates (zero duplicated DOM text) */}
        <div className="ds-deck-backplate" data-depth="2" aria-hidden="true" />
        <div className="ds-deck-backplate" data-depth="1" aria-hidden="true" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeId}
            initial={reduced ? false : { x: effectiveDir >= 0 ? 40 : -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? undefined : { x: effectiveDir >= 0 ? -40 : 40, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: 'relative', zIndex: 3 }}
          >
            <motion.div
              role="tabpanel"
              id={`panel-${activeId}`}
              aria-labelledby={`tab-${activeId}`}
              data-flip-id={expandedId !== activeId ? `blueprint-${activeId}` : undefined}
              className="ds-deck-card"
              data-front="true"
              style={{
                x: dragX,
                rotateZ: reduced ? 0 : angleZ,
                rotateX: reduced ? 0 : tiltX,
                rotateY: reduced ? 0 : combinedRotateY,
              }}
              onPointerMove={(e) => {
                if (reduced || e.pointerType !== 'mouse' || dragged.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                hoverX.set((e.clientX - rect.left) / rect.width - 0.5);
                hoverY.set((e.clientY - rect.top) / rect.height - 0.5);
              }}
              onPointerLeave={() => {
                animate(hoverX, 0, { duration: 0.25 });
                animate(hoverY, 0, { duration: 0.25 });
              }}
              onPointerDownCapture={() => {
                dragged.current = false;
              }}
              onClick={(e) => {
                if (dragged.current || !onExpand) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest('button, a, input, [role="button"]')) return;
                onExpand(active);
              }}
              onClickCapture={(e) => {
                if (e.detail && dragged.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
              onPanStart={() => {
                dragX.stop();
              }}
              onPan={(_, info) => {
                if (Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
                const dx = info.offset.x;
                if (Math.abs(dx) > 6) dragged.current = true;
                setSwipeDir(dx < 0 ? 1 : -1);
                if (!reduced && deck.current) {
                  dragX.set(dx / (1 + (Math.abs(dx) / deck.current.clientWidth) * 0.42));
                }
              }}
              onPanEnd={(_, info) => {
                if (!deck.current) return;
                const { x: dx, y: dy } = info.offset;
                const threshold = Math.min(125, deck.current.clientWidth * 0.2);
                if (
                  Math.abs(dx) > Math.abs(dy) &&
                  (Math.abs(dx) > threshold || (Math.abs(dx) > 22 && Math.abs(info.velocity.x) > 420))
                ) {
                  advance(dx < 0 ? 1 : -1);
                } else {
                  animate(dragX, 0, { type: 'spring', stiffness: 360, damping: 26 });
                }
              }}
            >
              {render(active)}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
