import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { bloomConfig } from '../config/bloomConfig';

interface OpeningSceneProps {
  onStart: () => void;
}

export const OpeningScene: React.FC<OpeningSceneProps> = ({ onStart }) => {
  const { opening } = bloomConfig;

  return (
    <motion.section
      key="opening"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97, filter: 'blur(8px)' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-6 text-center"
    >
      {/* Soft pink ambient spotlight behind typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500/14 blur-[110px] sm:h-[460px] sm:w-[460px]"
      />

      <div className="relative flex max-w-2xl flex-col items-center">
        {/* Subtle eyebrow badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-pink-300/20 bg-pink-300/5 px-4 py-1.5 text-[11px] font-medium tracking-[0.26em] text-pink-200/80 uppercase backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-pink-300 shadow-[0_0_10px_#f9a8d4]" />
          {opening.eyebrow}
        </motion.div>

        {/* First cinematic line */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.15, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="font-sans text-xs font-medium tracking-[0.34em] text-pink-200/85 uppercase sm:text-sm"
        >
          {opening.leadLine}
        </motion.p>

        {/* Second poetic headline */}
        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.35, delay: 1.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 font-serif text-3xl leading-[1.2] font-light tracking-[0.06em] text-pink-50 drop-shadow-[0_0_28px_rgba(244,114,182,0.28)] sm:text-5xl md:text-[3.4rem]"
        >
          {opening.subLine}
        </motion.h1>

        {/* Delicate horizontal hairline */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.1, delay: 2.15, ease: 'easeOut' }}
          className="mt-8 h-px w-28 bg-gradient-to-r from-transparent via-pink-300/55 to-transparent"
        />

        {/* Luminous CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 2.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10"
        >
          <button
            type="button"
            onClick={onStart}
            className="bloom-glow-btn group inline-flex cursor-pointer items-center gap-3 rounded-full px-8 py-4 text-xs font-medium tracking-[0.26em] text-pink-50 uppercase sm:px-10 sm:py-4 sm:text-[13px]"
          >
            <Sparkles className="h-4 w-4 text-pink-200 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" />
            <span>{opening.buttonLabel}</span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  );
};
