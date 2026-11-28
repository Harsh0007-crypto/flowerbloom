import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, RotateCcw, Sparkles, X } from 'lucide-react';
import { bloomConfig } from '../config/bloomConfig';
import { BotanicalFlower, type GrowthStage } from './BotanicalFlower';

interface BloomStageProps {
  mode: 'bloom' | 'final';
  isBloomed: boolean;
  onBloomComplete: () => void;
  onPetalSelectEffect: () => void;
  onSurpriseClick: () => void;
  onReopenLetter: () => void;
  onReplay: () => void;
}

const STAGE_WHISPERS: Record<GrowthStage, string> = {
  seed: 'A tiny seed begins...',
  roots: 'Quiet roots take hold...',
  stem: 'Reaching gently upward...',
  leaves: 'Leaves unfold to the light...',
  bud: 'A soft bud appears...',
  petals: 'Opening, petal by petal...',
  bloomed: '',
};

export const BloomStage: React.FC<BloomStageProps> = ({
  mode,
  isBloomed,
  onBloomComplete,
  onPetalSelectEffect,
  onSurpriseClick,
  onReopenLetter,
  onReplay,
}) => {
  const [growthStage, setGrowthStage] = useState<GrowthStage>(
    mode === 'final' || isBloomed ? 'bloomed' : 'seed'
  );
  const [selectedPetalId, setSelectedPetalId] = useState<number | null>(null);
  const [discoveredPetalIds, setDiscoveredPetalIds] = useState<Set<number>>(
    () => new Set()
  );

  const selectedPetal = useMemo(
    () => bloomConfig.petals.find((p) => p.id === selectedPetalId) ?? null,
    [selectedPetalId]
  );

  const handleSelectPetal = (petalId: number) => {
    setSelectedPetalId(petalId);
    setDiscoveredPetalIds((prev) => {
      const next = new Set(prev);
      next.add(petalId);
      return next;
    });
    onPetalSelectEffect();
  };

  const isFinal = mode === 'final';
  const showInteractiveUi = isBloomed || isFinal;

  return (
    <motion.section
      key={mode}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(8px)' }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-between px-4 py-5 sm:px-6 sm:py-6"
    >
      {/* Top Area: Growth whisper OR Petal Prompt OR Final Poetic Headline */}
      <div className="flex min-h-[92px] w-full max-w-2xl flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {!showInteractiveUi && (
            <motion.p
              key={growthStage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.85, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.6 }}
              className="font-serif text-lg font-light italic tracking-[0.08em] text-pink-100/85 sm:text-xl"
            >
              {STAGE_WHISPERS[growthStage]}
            </motion.p>
          )}

          {showInteractiveUi && !isFinal && (
            <motion.div
              key="bloom-header"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="flex flex-col items-center gap-3"
            >
              <p className="text-[11px] font-medium tracking-[0.26em] text-pink-200/80 uppercase sm:text-xs">
                {bloomConfig.petalPrompt}
              </p>

              {/* 6 subtle petal discovery dots (also clickable for accessibility) */}
              <div
                className="flex items-center gap-2.5"
                role="group"
                aria-label="Petal notes progress"
              >
                {bloomConfig.petals.map((petal) => {
                  const discovered = discoveredPetalIds.has(petal.id);
                  const active = selectedPetalId === petal.id;
                  return (
                    <button
                      key={petal.id}
                      type="button"
                      onClick={() => handleSelectPetal(petal.id)}
                      aria-label={`Reveal ${petal.label}`}
                      className={`h-2.5 w-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                        active
                          ? 'scale-125 bg-amber-200 shadow-[0_0_12px_rgba(253,230,138,0.9)]'
                          : discovered
                            ? 'bg-pink-300 shadow-[0_0_10px_rgba(249,168,212,0.7)]'
                            : 'bg-pink-200/25 hover:bg-pink-200/55'
                      }`}
                    />
                  );
                })}
              </div>
            </motion.div>
          )}

          {isFinal && (
            <motion.div
              key="final-header"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <h2 className="font-serif text-2xl leading-snug font-light tracking-[0.07em] text-pink-50 drop-shadow-[0_0_24px_rgba(244,114,182,0.3)] sm:text-4xl">
                {bloomConfig.finalScene.lines.map((line, idx) => (
                  <span key={idx} className="block">
                    {line}
                  </span>
                ))}
              </h2>
              <p className="mt-2.5 text-xs tracking-[0.18em] text-pink-200/65 uppercase">
                {bloomConfig.finalScene.subtitle}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Center Stage: The Botanical Flower + Floating Petal Message Card */}
      <div className="relative flex w-full max-w-4xl flex-1 flex-col items-center justify-center">
        <BotanicalFlower
          startBloomed={isFinal}
          selectedPetalId={selectedPetalId}
          discoveredPetalIds={discoveredPetalIds}
          onStageChange={setGrowthStage}
          onBloomComplete={onBloomComplete}
          onSelectPetal={handleSelectPetal}
        />

        {/* Floating Glass Petal Note */}
        <div className="pointer-events-none absolute right-0 bottom-2 left-0 z-30 flex justify-center px-3 sm:bottom-5">
          <AnimatePresence mode="wait">
            {selectedPetal && showInteractiveUi && (
              <motion.div
                key={selectedPetal.id}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="bloom-glass-card pointer-events-auto relative flex w-full max-w-md flex-col items-center rounded-2xl px-6 py-5 text-center"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPetalId(null)}
                  aria-label="Close petal note"
                  className="absolute top-3 right-3 cursor-pointer rounded-full p-1 text-pink-200/55 transition-colors hover:bg-pink-300/10 hover:text-pink-100"
                >
                  <X className="h-4 w-4" />
                </button>

                <span className="mb-1.5 text-[10px] font-medium tracking-[0.28em] text-amber-200/80 uppercase">
                  {selectedPetal.label}
                </span>
                <p className="font-serif text-xl leading-relaxed font-normal text-pink-50 sm:text-2xl">
                  “{selectedPetal.message}”
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Area: Surprise Button (in Bloom mode) OR Subtle Replay Controls (in Final mode) */}
      <div className="flex min-h-[76px] w-full items-center justify-center">
        <AnimatePresence mode="wait">
          {showInteractiveUi && !isFinal && (
            <motion.div
              key="surprise-cta"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={onSurpriseClick}
                className="bloom-glow-btn group inline-flex cursor-pointer items-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-medium tracking-[0.24em] text-pink-50 uppercase sm:px-8"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-200 transition-transform duration-500 group-hover:rotate-12" />
                <span>{bloomConfig.surpriseButtonLabel}</span>
              </button>
            </motion.div>
          )}

          {isFinal && (
            <motion.div
              key="final-controls"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.45 }}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={onReopenLetter}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-300/25 bg-pink-300/8 px-5 py-2.5 text-[11px] font-medium tracking-[0.22em] text-pink-100/85 uppercase backdrop-blur-md transition-all hover:border-pink-300/50 hover:bg-pink-300/15"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Read Letter</span>
              </button>
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-300/20 bg-white/5 px-5 py-2.5 text-[11px] font-medium tracking-[0.22em] text-pink-200/75 uppercase backdrop-blur-md transition-all hover:border-pink-300/45 hover:bg-white/10 hover:text-pink-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Bloom</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};
