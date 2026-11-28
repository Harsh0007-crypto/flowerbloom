import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flower2, Sparkles } from 'lucide-react';
import { bloomConfig } from '../config/bloomConfig';

interface EnvelopeSceneProps {
  onContinue: () => void;
  onEnvelopeOpen?: () => void;
}

export const EnvelopeScene: React.FC<EnvelopeSceneProps> = ({
  onContinue,
  onEnvelopeOpen,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { envelope } = bloomConfig;

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    onEnvelopeOpen?.();
  };

  return (
    <motion.section
      key="envelope"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98, filter: 'blur(8px)' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-5 py-6"
    >
      {/* Ambient soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500/20 blur-[115px]"
      />

      <div className="relative flex w-full max-w-lg flex-col items-center">
        {/* Subtle prompt before opening */}
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.p
              key="prompt-closed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6 }}
              className="mb-6 text-xs font-medium tracking-[0.28em] text-pink-100/90 uppercase"
            >
              {envelope.sealPrompt}
            </motion.p>
          ) : (
            <motion.div
              key="prompt-open"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mb-4 inline-flex items-center gap-2 text-xs font-medium tracking-[0.28em] text-pink-200/80 uppercase"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-200/85" />
              <span>{envelope.letterHeading}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Envelope + Emerging Letter */}
        <div className="envelope-scene-perspective relative flex w-full max-w-[350px] flex-col items-center sm:max-w-[390px]">
          {/* Letter Card that glides out when opened */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: 85, scale: 0.88 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 1.05,
                  delay: 0.38,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative z-30 mb-[-76px] w-[94%] rounded-2xl border border-pink-200/45 bg-gradient-to-b from-[#fff7fa] via-[#fdf2f8] to-[#fae8ff] px-6 py-6 text-center text-[#2e1036] shadow-[0_24px_70px_rgba(7,3,16,0.68),0_0_40px_rgba(244,114,182,0.24)] sm:px-8 sm:py-7"
              >
                {/* Delicate top floral emblem */}
                <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-pink-500/12 text-pink-600">
                  <Flower2 className="h-4 w-4" />
                </div>

                <div className="space-y-3 font-serif text-[1.22rem] leading-relaxed font-normal text-[#3b1544] sm:text-[1.35rem]">
                  {envelope.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <div className="mx-auto my-4 h-px w-16 bg-gradient-to-r from-transparent via-pink-400/50 to-transparent" />

                <p className="font-serif text-xl font-medium italic text-pink-700 sm:text-2xl">
                  {envelope.closing}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Envelope Body */}
          <motion.button
            type="button"
            onClick={handleOpen}
            disabled={isOpen}
            aria-label={isOpen ? 'Envelope opened' : 'Open the envelope'}
            whileHover={!isOpen ? { y: -4, scale: 1.015 } : undefined}
            whileTap={!isOpen ? { scale: 0.99 } : undefined}
            className={`relative z-20 h-[205px] w-full overflow-hidden rounded-2xl border border-pink-300/45 bg-gradient-to-br from-[#3d1a6b] via-[#2b1250] to-[#1e0c3b] shadow-[0_24px_65px_rgba(5,2,14,0.72),0_0_50px_rgba(244,114,182,0.24)] transition-shadow duration-500 sm:h-[220px] ${
              isOpen ? 'cursor-default' : 'cursor-pointer hover:border-pink-200/70 hover:shadow-[0_24px_75px_rgba(5,2,14,0.75),0_0_68px_rgba(244,114,182,0.36)]'
            }`}
          >
            {/* Inner subtle envelope liner */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(249,168,212,0.24),transparent_65%)]" />

            {/* Left & Right Envelope Folds */}
            <svg
              viewBox="0 0 400 245"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <polygon
                points="0,0 200,132 0,245"
                fill="rgba(59, 24, 106, 0.88)"
                stroke="rgba(251, 207, 232, 0.24)"
                strokeWidth="1.2"
              />
              <polygon
                points="400,0 200,132 400,245"
                fill="rgba(50, 20, 92, 0.92)"
                stroke="rgba(251, 207, 232, 0.24)"
                strokeWidth="1.2"
              />
              {/* Bottom fold */}
              <polygon
                points="0,245 200,118 400,245"
                fill="rgba(70, 29, 122, 0.96)"
                stroke="rgba(251, 207, 232, 0.34)"
                strokeWidth="1.2"
              />
            </svg>

            {/* Top Animated 3D Flap */}
            <motion.div
              className="envelope-flap pointer-events-none absolute top-0 right-0 left-0 z-30 h-[58%]"
              initial={false}
              animate={{ rotateX: isOpen ? 180 : 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <svg
                viewBox="0 0 400 142"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_8px_18px_rgba(5,2,14,0.45)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="flap-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#582496" />
                    <stop offset="100%" stopColor="#371663" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 400,0 200,138"
                  fill="url(#flap-grad)"
                  stroke="rgba(251, 207, 232, 0.45)"
                  strokeWidth="1.4"
                />
              </svg>
            </motion.div>

            {/* Wax Seal */}
            <AnimatePresence>
              {!isOpen && (
                <motion.div
                  initial={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.4, y: -12 }}
                  transition={{ duration: 0.4 }}
                  className="absolute top-[52%] left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-pink-100/75 bg-gradient-to-br from-pink-300 via-rose-500 to-fuchsia-700 shadow-[0_0_32px_rgba(244,114,182,0.75),inset_0_2px_6px_rgba(255,255,255,0.45)]"
                >
                  <Flower2 className="h-6 w-6 text-pink-50" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Continue to Final Scene button */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.05, ease: 'easeOut' }}
              className="mt-7"
            >
              <button
                type="button"
                onClick={onContinue}
                className="bloom-glow-btn inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-xs font-medium tracking-[0.24em] text-pink-50 uppercase"
              >
                <span>{envelope.continueButtonLabel}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
};
