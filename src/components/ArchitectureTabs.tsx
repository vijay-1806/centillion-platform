import { motion, useReducedMotion } from 'framer-motion';

export function ArchitectureTabs({ label, ids, labels, active, select }: {
  label: string; ids: readonly string[]; labels: string[]; active: number; select: (index: number) => void;
}) {
  const reduced = useReducedMotion();
  return <div role="tablist" aria-label={label} className="wb-tabs">
    {ids.map((id, i) => <button key={id} id={'tab-' + id} role="tab" aria-selected={active === i}
      aria-controls={'panel-' + id} tabIndex={active === i ? 0 : -1} onClick={() => select(i)}
      onKeyDown={event => {
        const next = ({ Home: 0, End: ids.length - 1, ArrowLeft: (i + ids.length - 1) % ids.length,
          ArrowRight: (i + 1) % ids.length } as Record<string, number>)[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next);
        document.getElementById('tab-' + ids[next])?.focus();
      }}>
      {active === i && <motion.span className="tab-surface" layoutId={reduced ? undefined : ids[0] + '-active'}
        transition={{ type:'spring', stiffness:520, damping:42 }}><i /></motion.span>}
      <span className="tab-label">{labels[i]}</span>
    </button>)}
  </div>;
}
