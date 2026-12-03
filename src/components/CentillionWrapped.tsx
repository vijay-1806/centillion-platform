import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { siteData } from '../data/siteData';
import { jumpTo } from './inspectorActions';
import { RollText } from './RollText';
import './swipe.css';

const { profile, projects, verticals, skills, contact } = siteData;
const seconds = 9;
const pad = (n: number) => String(n).padStart(2, '0');
const slides = [
  { label: 'Who we are', title: profile.headline, body: profile.summary,
    lines: projects.map(p => p.category), target: 'ontology', action: 'Explore architecture' },
  ...projects.map(p => ({
    label: 'Practice / ' + p.id, title: p.title.replace(/^Centillion /, ''), body: p.description,
    lines: p.architectureFlow, target: 'systems', action: 'Explore offering', project: p.id,
  })),
  ...verticals.map(v => ({
    label: 'Industry / ' + v.tab, title: v.headline, body: v.summary,
    lines: v.useCases.map(c => c.name), target: 'verticals', action: 'View blueprint', industry: v.id,
  })),
  { label: 'Technology', title: 'Cloud, data & AI', body: profile.roleTag,
    lines: skills.slice(0,5).map(g => g.items.map(i => i.name).join(' / ')), target: 'index', action: 'Explore stack' },
  { label: 'Engagement', title: contact.heading, body: contact.subheading,
    lines: [contact.email], target: 'contact', action: 'Build an engagement brief' },
];

// Repeated outlines form a different architectural contour on each chapter.
function ChapterPlate({ index }: { index: number }) {
  return <div className="story-plate" aria-hidden="true">
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth=".7">
      {Array.from({length:32},(_,i)=><rect key={i} x={35+i*4} y={35+i*4}
        width={330-i*8} height={330-i*8} transform={`rotate(${i*(index%5+1)*.65+index*9} 200 200)`}/>)}
    </svg>
    <strong>{pad(index+1)}</strong>
  </div>;
}

type StoryNavigation = { selectOffering: (id:string) => void; className?: string };

function StoryPlayer({ dismiss, selectOffering }: StoryNavigation & { dismiss: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, pause] = useState(!!reduced);
  const [held, hold] = useState(false);
  const [hidden, hide] = useState(document.hidden);
  const gesture = useRef<{id:number; x:number; y:number; time:number} | null>(null);
  const slide = slides[index];
  const last = index === slides.length-1;
  const stopped = paused || held || hidden;
  const step = (delta:number) => setIndex(i => Math.max(0, Math.min(slides.length-1,i+delta)));

  useEffect(() => {
    const modal = dialog.current!;
    const opener = document.activeElement;
    modal.showModal();
    const visibility = () => { hide(document.hidden); hold(false); gesture.current = null; };
    document.addEventListener('visibilitychange',visibility);
    return () => {
      document.removeEventListener('visibilitychange',visibility);
      modal.close();
      if (opener instanceof HTMLElement) opener.focus({preventScroll:true});
    };
  }, []);

  // Long chapters scroll vertically on small screens. Each new chapter starts at its title.
  useLayoutEffect(() => {
    if (stage.current) stage.current.scrollTop = 0;
    if (dialog.current?.open && !dialog.current.contains(document.activeElement))
      dialog.current.querySelector<HTMLButtonElement>('[aria-label="Close stories"]')?.focus();
  }, [index]);

  function explore() {
    dismiss();
    requestAnimationFrame(()=>{
      if ('industry' in slide) document.getElementById('tab-'+slide.industry)?.click();
      if ('project' in slide) {
        selectOffering(slide.project);
        return;
      }
      requestAnimationFrame(()=>jumpTo(slide.target));
    });
  }

  return <dialog ref={dialog} className="wrapped" aria-label="Centillion Wrapped" data-lenis-prevent
    onCancel={e=>{e.preventDefault();dismiss();}}
    onKeyDown={e=>{
      e.stopPropagation();
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault(); step(e.key==='ArrowLeft'?-1:1);
      } else if (e.key==='Home' || e.key==='End') {
        e.preventDefault(); setIndex(e.key==='Home'?0:slides.length-1);
      } else if (e.key.toLowerCase()==='p') pause(v=>!v);
    }}>
    {/* CSS owns elapsed time, so holding or backgrounding resumes the same segment. */}
    <div className="story-progress" aria-hidden="true">
      {slides.map((s,i)=><span key={s.label}><i key={index} className={i<index || (last && i===index)?'done':i===index?'playing':''}
        style={{animationDuration:seconds+'s',animationPlayState:stopped?'paused':'running'}}
        onAnimationEnd={()=>{if(i===index && !last) step(1);}}/></span>)}
    </div>
    <header className="story-bar">
      <strong>CENTILLION // WRAPPED</strong>
      {!last && <button onClick={()=>pause(v=>!v)}>{paused?'▶ Play':'Ⅱ Pause'}</button>}
      <button aria-label="Close stories" onClick={dismiss}>Close ×</button>
    </header>
    {/* Capture a single pointer so a release outside the initial tap area still resumes playback. */}
    <div ref={stage} className="story-stage" onContextMenu={e=>e.preventDefault()}
      onPointerDown={e=>{
        if (!e.isPrimary || e.button!==0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now()};
        hold(true);
      }}
      onLostPointerCapture={()=>{gesture.current=null;hold(false);}}
      onPointerUp={e=>{
        const start=gesture.current;
        if (!start || start.id!==e.pointerId) return;
        gesture.current=null;hold(false);
        const dx=e.clientX-start.x, dy=e.clientY-start.y;
        if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) step(dx<0?1:-1);
        else if (Math.hypot(dx,dy)<12 && performance.now()-start.time<300)
          step(e.clientX<e.currentTarget.clientWidth/2?-1:1);
      }}>
      <motion.article key={index} className="story-page" data-invert={index%2===1}
        initial={reduced?false:{opacity:0,x:-22}} animate={{opacity:1,x:0}} transition={{duration:.25}}>
        <ChapterPlate index={index}/>
        <div className="story-copy">
          <div className="story-kicker" aria-live="polite">{pad(index+1)} / {slides.length} · {slide.label}</div>
          <h2>{slide.title}</h2><p>{slide.body}</p>
          <ol>{slide.lines.map((line,i)=><li key={line}><span>{pad(i+1)}</span>{line}</li>)}</ol>
        </div>
      </motion.article>
    </div>
    <footer className="story-bar">
      <button aria-label="Previous story" disabled={!index} onClick={()=>step(-1)}>←</button>
      <span className="story-help">Tap sides or swipe / Hold to pause</span>
      <button className="story-action" onClick={explore}>{slide.action} ↗</button>
      <button aria-label={last?'Replay stories':'Next story'} onClick={()=>last?setIndex(0):step(1)}>{last?'↺':'→'}</button>
    </footer>
  </dialog>;
}

export function CentillionWrapped({selectOffering, className}:StoryNavigation) {
  const [open,setOpen]=useState(false);
  return <>
    <button id="wrapped-launch" type="button" data-ds data-magnetic data-cursor="PLAY" className={className} aria-haspopup="dialog" onClick={()=>setOpen(true)}><RollText text="▶ Centillion Wrapped" /></button>
    {open && createPortal(<StoryPlayer selectOffering={selectOffering} dismiss={()=>setOpen(false)}/>,document.body)}
  </>;
}
