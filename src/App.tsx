import { useCallback, useLayoutEffect, useRef } from 'react';
import { startScrollMotion } from './scrollMotion';
import { bindScramble } from './scrambleMotion';
import { QuadrantHud } from './components/QuadrantHud';
import { HeroSection } from './components/HeroSection';
import { SystemsSection, type OfferingNavigation } from './components/SystemsSection';
import { IndexSection } from './components/IndexSection';
import { InspectorProvider } from './components/Inspector';
import { Workbench, type WorkbenchControls } from './components/Workbench';
import { EngagementTerminal } from './components/EngagementTerminal';

export function App() {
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
      <InspectorProvider>
        <QuadrantHud
          runPreset={index => workbenchRef.current?.runPreset(index)}
          revealWorkbench={(tab, after) => workbenchRef.current?.reveal(tab, after)}
          onSelectOffering={selectOffering}
        />

        <main>
          <HeroSection><Workbench ref={workbenchRef} /></HeroSection>
          <SystemsSection ref={offeringsRef} />
          <IndexSection />
          <EngagementTerminal />
        </main>
      </InspectorProvider>
    </div>
  );
}

export default App;
