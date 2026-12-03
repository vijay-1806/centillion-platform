import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';

export function CapabilityRail({children}:{children:ReactNode}) {
  const rail=useRef<HTMLDivElement>(null);
  const drag=useRef<{id:number;start:number;left:number;last:number;time:number;velocity:number} | null>(null);
  const moved=useRef(false);
  const reduced=useReducedMotion();
  const [position,setPosition]=useState({first:0,end:false,total:0});

  useEffect(()=>{
    const el=rail.current!;
    const update=()=>{
      const width=el.firstElementChild!.getBoundingClientRect().width;
      const first=Math.round(el.scrollLeft/width);
      const end=el.scrollLeft+el.clientWidth>=el.scrollWidth-2;
      setPosition(old=>old.first===first && old.end===end && old.total===el.childElementCount
        ?old:{first,end,total:el.childElementCount});
    };
    const observer=new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll',update,{passive:true});
    return ()=>{observer.disconnect();el.removeEventListener('scroll',update);};
  },[]);

  function snap(left:number) {
    const el=rail.current!;
    const width=el.firstElementChild!.getBoundingClientRect().width;
    el.scrollTo({left:Math.round(left/width)*width,behavior:reduced?'instant':'smooth'});
  }
  function shift(delta:number) {
    const el=rail.current!;
    snap(el.scrollLeft+delta*el.firstElementChild!.getBoundingClientRect().width);
  }
  function release() {
    const el=rail.current!, gesture=drag.current;
    drag.current=null;
    if(!gesture || !moved.current) return;
    delete el.dataset.dragging;
    // Project recent mouse velocity onto the nearest snap point. Touch uses native inertia.
    const speed=performance.now()-gesture.time<100 ? gesture.velocity : 0;
    snap(el.scrollLeft-Math.max(-el.clientWidth,Math.min(el.clientWidth,speed*190)));
  }
  return <>
    <div className="swipe-tools">
      <span className="eyebrow" aria-live="polite">Stack {position.first+1} / {position.total} · Drag to explore</span>
      <button aria-label="Previous capabilities" disabled={!position.first} onClick={()=>shift(-1)}>←</button>
      <button aria-label="Next capabilities" disabled={position.end} onClick={()=>shift(1)}>→</button>
    </div>
    <div className="capability-rail" ref={rail} role="region" aria-label="Technology capabilities"
      tabIndex={0} data-lenis-prevent-horizontal
      onKeyDown={e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);}
      }}
      onPointerDown={e=>{
        moved.current=false;
        if(e.pointerType!=='mouse'||e.button!==0)return;
        drag.current={id:e.pointerId,start:e.clientX,left:e.currentTarget.scrollLeft,last:e.clientX,time:performance.now(),velocity:0};
      }}
      onPointerMove={e=>{
        const g=drag.current;
        if(!g || g.id!==e.pointerId || !e.buttons)return;
        const dx=e.clientX-g.start;
        if(!moved.current && Math.abs(dx)<6)return;
        const el=e.currentTarget;
        if(!moved.current){el.setPointerCapture(e.pointerId);el.dataset.dragging='';moved.current=true;}
        const now=performance.now();
        g.velocity=(e.clientX-g.last)/Math.max(1,now-g.time);
        g.last=e.clientX;g.time=now;
        el.scrollLeft=g.left-dx;
      }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onClickCapture={e=>{if(moved.current && e.detail){e.preventDefault();e.stopPropagation();}}}>
      {children}
    </div>
  </>;
}
