import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AmbientCanvas } from './components/AmbientCanvas';
import { ButterflyLayer } from './components/ButterflyLayer';
import { OpeningScene } from './components/OpeningScene';
import { BloomStage } from './components/BloomStage';
import { EnvelopeScene } from './components/EnvelopeScene';

type SceneState = 'opening' | 'bloom' | 'envelope' | 'final';

export const App: React.FC = () => {
  const [scene, setScene] = useState<SceneState>('opening');
  const [isBloomed, setIsBloomed] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [scene]);

  const triggerParticleBurst = useCallback(() => {
    setBurstTrigger((prev) => prev + 1);
  }, []);

  const handleStartBloom = () => {
    triggerParticleBurst();
    setIsBloomed(false);
    setScene('bloom');
  };

  const handleBloomComplete = useCallback(() => {
    setIsBloomed(true);
    triggerParticleBurst();
  }, [triggerParticleBurst]);

  const handleSurpriseClick = () => {
    triggerParticleBurst();
    setScene('envelope');
  };

  const handleContinueToFinal = () => {
    triggerParticleBurst();
    setScene('final');
  };

  const handleReplay = () => {
    triggerParticleBurst();
    setIsBloomed(false);
    setReplayKey((prev) => prev + 1);
    setScene('bloom');
  };

  const showButterflies =
    (scene === 'bloom' && isBloomed) || scene === 'final';

  const bloomIntensity =
    scene === 'final' ? 1 : scene === 'bloom' && isBloomed ? 0.9 : 0.45;

  return (
    <main className="bloom-backdrop relative min-h-screen w-full overflow-hidden">
      {/* Persistent Starfield, Glowing Particles & Drifting Petals */}
      <AmbientCanvas
        showFloatingPetals={scene === 'final'}
        burstTrigger={burstTrigger}
        bloomIntensity={bloomIntensity}
      />

      {/* Graceful Animated Butterflies after Full Bloom */}
      <AnimatePresence>
        {showButterflies && <ButterflyLayer visible={showButterflies} />}
      </AnimatePresence>

      {/* Main Scene Transitions */}
      <AnimatePresence mode="wait">
        {scene === 'opening' && (
          <OpeningScene key="scene-opening" onStart={handleStartBloom} />
        )}

        {scene === 'bloom' && (
          <BloomStage
            key={`scene-bloom-${replayKey}`}
            mode="bloom"
            isBloomed={isBloomed}
            onBloomComplete={handleBloomComplete}
            onPetalSelectEffect={triggerParticleBurst}
            onSurpriseClick={handleSurpriseClick}
            onReopenLetter={handleSurpriseClick}
            onReplay={handleReplay}
          />
        )}

        {scene === 'envelope' && (
          <EnvelopeScene
            key="scene-envelope"
            onEnvelopeOpen={triggerParticleBurst}
            onContinue={handleContinueToFinal}
          />
        )}

        {scene === 'final' && (
          <BloomStage
            key="scene-final"
            mode="final"
            isBloomed={true}
            onBloomComplete={handleBloomComplete}
            onPetalSelectEffect={triggerParticleBurst}
            onSurpriseClick={handleSurpriseClick}
            onReopenLetter={handleSurpriseClick}
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>
    </main>
  );
};

export default App;
