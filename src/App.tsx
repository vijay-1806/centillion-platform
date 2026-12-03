import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { startScrollMotion } from './scrollMotion';
import { bindScramble } from './scrambleMotion';
import { QuadrantHud } from './components/QuadrantHud';
import { HeroSection } from './components/HeroSection';
import { SystemsSection, type OfferingNavigation } from './components/SystemsSection';
import { IndexSection } from './components/IndexSection';
import { InspectorProvider } from './components/Inspector';
import { Workbench, type WorkbenchControls } from './components/Workbench';
import { EngagementTerminal } from './components/EngagementTerminal';

import { VerticalsSection } from './components/VerticalsSection';
import { AIPScenarioSimulator } from './components/AIPScenarioSimulator';
import { siteData } from './data/siteData';

import { FoundationEffects } from './components/FoundationEffects';

export function App() {
  const [scenario, setScenario] = useState(0);
  const appRef = useRef<HTMLDivElement>(null);
  const workbenchRef = useRef<WorkbenchControls>(null);
  const offeringsRef = useRef<OfferingNavigation>(null);
  const selectOffering = useCallback((id: string, after?: () => void) => offeringsRef.current?.goToOffering(id, after), []);

  useLayoutEffect(() => {
    const root = appRef.current!;
    const stopMotion = startScrollMotion(root);
    const stopScramble = bindScramble(root);
    return () => {
      stopScramble();
      stopMotion();
    };
  }, []);

  return (
    <div ref={appRef} className="min-h-screen bg-[var(--mono-bg)] text-[var(--mono-text)] transition-colors duration-200">
      <FoundationEffects />
      <InspectorProvider>
        <QuadrantHud
          runPreset={index => workbenchRef.current?.runPreset(index)}
          revealWorkbench={(tab, after) => workbenchRef.current?.reveal(tab, after)}
          onSelectOffering={selectOffering}
        />

        <main>
          <HeroSection selectOffering={selectOffering}><Workbench ref={workbenchRef} setScenario={setScenario} /></HeroSection>
          <SystemsSection ref={offeringsRef} />
          <AIPScenarioSimulator index={scenario} setIndex={setScenario}/>
          <VerticalsSection />
          <IndexSection />
          <EngagementTerminal />
        </main>
        <footer className="ops-toolbar"><a href="#ontology">{siteData.profile.name} // Architecture ↑</a><a href="#contact">{siteData.contact.heading}</a></footer>
      </InspectorProvider>
    </div>
  );
}

export default App;
