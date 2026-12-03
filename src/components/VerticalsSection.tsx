import { useState } from 'react';
import { IndustryDeck } from './IndustryDeck';
import { layers, siteData } from '../data/siteData';
import { ArchitectureTabs } from './ArchitectureTabs';
import { jumpTo, useInspector } from './inspectorActions';

const { verticals, nav } = siteData;
const ids = verticals.map(v => v.id);
const labels = verticals.map((v,i) => '0' + (i+1) + ' // ' + v.tab);

export function VerticalsSection() {
  const [active, select] = useState(0);
  const [chosen, choose] = useState(0);
  const inspect = useInspector();
  const change = (i:number) => { select(i); choose(0); };
  return <section id="verticals" aria-labelledby="industry-title">
    <header data-section-motion className="section-motion section-inset">
      <div data-section-track className="section-track"><span>{nav[2].label}</span></div>
      <h2 id="industry-title" data-section-title className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">INDUSTRY BLUEPRINTS</h2>
    </header>
    <ArchitectureTabs label="Industry blueprints" ids={ids} labels={labels} active={active}
      select={change}/>
    <IndustryDeck ids={ids} active={active} select={change} render={i=>{
      const v=verticals[i];
      return <div className="industry-grid">
        <div>
          <p className="eyebrow">{v.title}</p>
          <h3 className="my-5 text-3xl tracking-tight">{v.headline}</h3>
          <p className="text-sm leading-relaxed">{v.summary}</p>
          <p className="eyebrow mt-6">Illustrative targets and design assumptions</p>
          <ul className="industry-metrics">{v.metrics.map(metric => <li key={metric}>{metric}</li>)}</ul>
          <h4 className="eyebrow mb-2">Inspect a use case</h4>
          {v.useCases.map((item,j) => <button key={item.name} id={'case-'+v.id+j} className="case-row"
            aria-haspopup="dialog" aria-pressed={chosen===j} onClick={() => {
              choose(j);
              inspect({title:item.name, fields:{industry:v.title, architecture:item.architecture, illustrative_impact:item.impact},
                description:item, action:{label:'[ Scope this use case ↗ ]',run:()=>{
                  document.getElementById('contact')?.dispatchEvent(new CustomEvent('scope:industry',{detail:{industry:i, useCase:item}}));
                  jumpTo('contact');
                }}});
            }}><span>0{j+1} / {item.name}</span><span aria-hidden="true">↗</span></button>)}
        </div>
        <div className="industry-map bg-arch-grid">
          <h4 className="eyebrow">Centillion // Cloud &amp; AI reference architecture</h4>
          <ol>{layers.map((layer,n) => <li key={layer}>
            <span className="eyebrow">Layer 0{n+1} / {layer}</span><strong>{v.layers[n]}</strong>
          </li>)}</ol>
          <p className="text-sm">Reference design with illustrative outcomes. Customer results depend on implementation and validation.</p>
        </div>
      </div>;
    }}/>
  </section>;
}
