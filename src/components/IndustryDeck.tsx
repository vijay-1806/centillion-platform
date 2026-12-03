import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

interface Props {
  ids: string[];
  active: number;
  select: (index:number) => void;
  render: (index:number) => ReactNode;
}

export function IndustryDeck({ids,active,select,render}:Props) {
  const reduced=useReducedMotion();
  const deck=useRef<HTMLDivElement>(null);
  const blocked=useRef(false);
  const dragged=useRef(false);
  const [direction,setDirection]=useState(1);
  const x=useMotionValue(0);
  const angle=useTransform(x,[-420,0,420],[-7,0,7]);
  const scale=useTransform(x,[-230,0,230],[1,.966,1]);
  const lift=useTransform(x,[-230,0,230],[0,-10,0]);
  const wrap=(i:number)=>(i+ids.length)%ids.length;

  useLayoutEffect(()=>{
    x.stop();
    x.set(0);
    blocked.current=false;
    return ()=>x.stop();
  },[active,x]);

  function advance(delta:number) {
    if (blocked.current) return;
    setDirection(delta);
    if (reduced) { select(wrap(active+delta)); return; }
    blocked.current=true;
    animate(x,-delta*(deck.current!.clientWidth+180),{duration:.3,ease:[.32,0,.68,1],
      onComplete:()=>select(wrap(active+delta))});
  }

  return <>
    <div className="swipe-tools">
      <span className="eyebrow" aria-live="polite">Blueprint {active+1} / {ids.length} · Swipe or drag</span>
      <button aria-label="Previous blueprint" onClick={()=>advance(-1)}>←</button>
      <button aria-label="Next blueprint" onClick={()=>advance(1)}>→</button>
    </div>
    <div className="industry-deck" ref={deck}>
      {ids.map((id,i)=>{
        const front=i===active, next=i===wrap(active+direction);
        return <motion.div key={id} role="tabpanel" id={'panel-'+id} aria-labelledby={'tab-'+id}
          className="deck-card" data-front={front} inert={!front} aria-hidden={!front}
          style={front?{x,rotate:reduced?0:angle,scale:1,y:0,zIndex:3}:
            next?{x:0,rotate:0,scale:reduced?1:scale,y:reduced?-10:lift,zIndex:2}:
            {x:0,rotate:0,scale:.93,y:-20,zIndex:1}}
          onPointerDownCapture={()=>{dragged.current=false;}}
          onClickCapture={e=>{if(e.detail && dragged.current){e.preventDefault();e.stopPropagation();}}}
          onPanStart={()=>{if(!blocked.current)x.stop();}}
          onPan={(_,info)=>{
            if(!front || blocked.current || Math.abs(info.offset.x)<Math.abs(info.offset.y)) return;
            const dx=info.offset.x;
            if(Math.abs(dx)>6) dragged.current=true;
            setDirection(dx<0?1:-1);
            // Resistance increases with distance, leaving the next card visible beneath.
            if(!reduced) x.set(dx/(1+Math.abs(dx)/deck.current!.clientWidth*.55));
          }}
          onPanEnd={(_,info)=>{
            if(!front || blocked.current) return;
            const {x:dx,y:dy}=info.offset;
            const threshold=Math.min(135,deck.current!.clientWidth*.23);
            if(Math.abs(dx)>Math.abs(dy) && (Math.abs(dx)>threshold || (Math.abs(dx)>24 && Math.abs(info.velocity.x)>520)))
              advance(dx<0?1:-1);
            else animate(x,0,{type:'spring',stiffness:390,damping:28});
          }}>
          {render(i)}
        </motion.div>;
      })}
    </div>
  </>;
}
