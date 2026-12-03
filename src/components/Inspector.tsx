import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { siteData } from '../data/siteData';
import { InspectorContext, jumpTo, type Inspection } from './inspectorActions';
import { withViewTransition } from '../design/motion';
import { ScrambleText } from './ScrambleText';

function Payload({ item }: { item: Inspection }) {
  const [sample, setSample] = useState(() => ({ tick: 0, timestamp: new Date().toISOString() }));
  useEffect(() => {
    if (item.rate === undefined || item.rate === 0) return;
    const timer = window.setInterval(() => setSample(value => ({ tick: value.tick + 1, timestamp: new Date().toISOString() })), 900);
    return () => clearInterval(timer);
  }, [item.rate]);
  const fields = item.rate === undefined ? item.fields : {
    ...item.fields,
    events_per_second: Math.round(item.rate * (1 + .05 * Math.sin(sample.tick * 1.2))),
    sampled_at_utc: sample.timestamp,
  };
  return <pre className="console">{JSON.stringify(fields, null, 2)}</pre>;
}

export function InspectorProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<Inspection>();
  const dialog = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLHeadingElement>(null);
  const focusReturn = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const { close, inspector, simulator } = siteData.ui;
  useEffect(() => {
    if (!item) return;
    focusReturn.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.current?.showModal();
    header.current?.dispatchEvent(new Event('scramble:decode', { bubbles: true }));
  }, [item]);

  function closeDialog() {
    withViewTransition(() => {
      dialog.current?.close();
    });
  }

  return <InspectorContext.Provider value={(next) => withViewTransition(() => setItem(next))}>
    {children}
    <dialog ref={dialog} className="context-inspector" aria-labelledby="context-title"
      data-lenis-prevent onClose={() => {
        setItem(undefined);
        focusReturn.current?.focus({ preventScroll: true });
      }}>
      {item && <motion.div key={item.title}
        initial={reduced ? false : { opacity: 0, y: 12, scale: .98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 430, damping: 32 }}>
        <header className="cmd-heading">
          <div><p className="eyebrow">{inspector}</p><h2 id="context-title" ref={header}><ScrambleText text={item.title}/></h2></div>
          <button onClick={closeDialog}>{close}</button>
        </header>
        {item.description ? <div className="reference-detail">
          <h3 className="eyebrow">Architecture pipeline</h3><p>{item.description.architecture}</p>
          <h3 className="eyebrow">Illustrative business impact</h3><p>{item.description.impact}</p>
          <small>Example target. Customer outcomes require independent validation.</small>
        </div> : <Payload item={item}/>}
        <footer className="ops-toolbar"><button onClick={() => {
          closeDialog();
          requestAnimationFrame(() => item.action ? item.action.run() : jumpTo('scenario-title'));
        }}>{item.action?.label ?? simulator}</button></footer>
      </motion.div>}
    </dialog>
  </InspectorContext.Provider>;
}
