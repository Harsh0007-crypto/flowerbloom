import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export type GrowthStage =
  | 'seed'
  | 'roots'
  | 'stem'
  | 'leaves'
  | 'bud'
  | 'petals'
  | 'bloomed';

interface BotanicalFlowerProps {
  /** Whether to immediately show the fully bloomed state (e.g. Final Scene) */
  startBloomed?: boolean;
  /** Currently selected petal ID (1-6) */
  selectedPetalId: number | null;
  /** Set of petal IDs the visitor has already discovered */
  discoveredPetalIds: Set<number>;
  /** Called as growth progresses through each botanical milestone */
  onStageChange?: (stage: GrowthStage) => void;
  /** Called when full bloom is reached */
  onBloomComplete?: () => void;
  /** Called when a user clicks one of the 6 interactive petals */
  onSelectPetal: (petalId: number) => void;
}

interface InteractivePetalSpec {
  id: number;
  /** Resting open angle around the flower crown (degrees) */
  openAngle: number;
  /** Closed bud angle before unfurling (degrees) */
  closedAngle: number;
  /** Petal scale for natural botanical layering */
  scaleX: number;
  scaleY: number;
  /** Gradient ID for layered tonal depth */
  gradientId: string;
  /** Subtle order delay inside the bloom unfurl */
  delay: number;
}

const INTERACTIVE_PETALS: InteractivePetalSpec[] = [
  {
    id: 1,
    openAngle: -68,
    closedAngle: -10,
    scaleX: 0.96,
    scaleY: 0.98,
    gradientId: 'petal-grad-outer',
    delay: 0,
  },
  {
    id: 2,
    openAngle: 68,
    closedAngle: 10,
    scaleX: 0.96,
    scaleY: 0.98,
    gradientId: 'petal-grad-outer',
    delay: 0.14,
  },
  {
    id: 3,
    openAngle: -40,
    closedAngle: -6,
    scaleX: 1.0,
    scaleY: 1.06,
    gradientId: 'petal-grad-mid',
    delay: 0.28,
  },
  {
    id: 4,
    openAngle: 40,
    closedAngle: 6,
    scaleX: 1.0,
    scaleY: 1.06,
    gradientId: 'petal-grad-mid',
    delay: 0.42,
  },
  {
    id: 5,
    openAngle: -14,
    closedAngle: -2,
    scaleX: 0.94,
    scaleY: 1.08,
    gradientId: 'petal-grad-inner',
    delay: 0.56,
  },
  {
    id: 6,
    openAngle: 14,
    closedAngle: 2,
    scaleX: 0.94,
    scaleY: 1.08,
    gradientId: 'petal-grad-inner',
    delay: 0.7,
  },
];

export const BotanicalFlower: React.FC<BotanicalFlowerProps> = ({
  startBloomed = false,
  selectedPetalId,
  discoveredPetalIds,
  onStageChange,
  onBloomComplete,
  onSelectPetal,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const flowerHeadRef = useRef<SVGGElement | null>(null);
  const petalRefs = useRef<(SVGGElement | null)[]>([]);
  const isBloomedRef = useRef(startBloomed);

  const onStageChangeRef = useRef(onStageChange);
  const onBloomCompleteRef = useRef(onBloomComplete);
  onStageChangeRef.current = onStageChange;
  onBloomCompleteRef.current = onBloomComplete;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const ctx = gsap.context(() => {
      const soilMist = svg.querySelector('.soil-mist');
      const seedGroup = svg.querySelector('.seed-group');
      const rootPaths = Array.from(svg.querySelectorAll<SVGPathElement>('.root-path'));
      const stemPath = svg.querySelector<SVGPathElement>('.main-stem');
      const stemHighlight = svg.querySelector<SVGPathElement>('.stem-highlight');
      const leafLeft = svg.querySelector('.leaf-left');
      const leafRight = svg.querySelector('.leaf-right');
      const calyxGroup = svg.querySelector('.calyx-group');
      const budCore = svg.querySelector('.bud-core');
      const backPetals = Array.from(svg.querySelectorAll('.back-petal'));
      const stamenGroup = svg.querySelector('.stamen-group');
      const bloomAura = svg.querySelector('.bloom-aura');
      const pollenMotes = Array.from(svg.querySelectorAll('.pollen-mote'));

      // Prepare stroke-dashoffset for path drawing
      rootPaths.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.9 });
      });

      if (stemPath) {
        const len = stemPath.getTotalLength();
        gsap.set(stemPath, { strokeDasharray: len, strokeDashoffset: len });
      }
      if (stemHighlight) {
        const len = stemHighlight.getTotalLength();
        gsap.set(stemHighlight, { strokeDasharray: len, strokeDashoffset: len });
      }

      // Initial hidden states (use svgOrigin so GSAP rotates/scales around exact SVG canvas coords)
      gsap.set(soilMist, { opacity: 0, scale: 0.65, svgOrigin: '230 446' });
      gsap.set(seedGroup, { opacity: 0, scale: 0.25, y: -14, svgOrigin: '230 442' });
      gsap.set(leafLeft, { opacity: 0, scale: 0, rotation: 36, svgOrigin: '226 350' });
      gsap.set(leafRight, { opacity: 0, scale: 0, rotation: -36, svgOrigin: '234 306' });
      gsap.set(calyxGroup, { opacity: 0, scale: 0.2, svgOrigin: '230 226' });
      gsap.set(budCore, { opacity: 0, scale: 0.2, svgOrigin: '230 222' });
      gsap.set(stamenGroup, { opacity: 0, scale: 0.3, svgOrigin: '230 218' });
      gsap.set(bloomAura, { opacity: 0, scale: 0.4, svgOrigin: '230 180' });
      gsap.set(pollenMotes, { opacity: 0, y: 12 });

      backPetals.forEach((bp, i) => {
        gsap.set(bp, {
          opacity: 0,
          scale: 0.25,
          rotation: i === 0 ? -10 : i === 1 ? 10 : 0,
          svgOrigin: '230 220',
        });
      });

      INTERACTIVE_PETALS.forEach((spec, idx) => {
        const el = petalRefs.current[idx];
        if (el) {
          gsap.set(el, {
            opacity: 0,
            scaleX: 0.28,
            scaleY: 0.25,
            rotation: spec.closedAngle,
            svgOrigin: '230 220',
          });
        }
      });

      // Master GSAP growth timeline
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          isBloomedRef.current = true;
          onStageChangeRef.current?.('bloomed');
          onBloomCompleteRef.current?.();

          // Subtle living breath sway once fully bloomed
          if (flowerHeadRef.current) {
            gsap.to(flowerHeadRef.current, {
              rotation: 1.6,
              duration: 3.8,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              svgOrigin: '230 225',
            });
          }

          // Floating golden pollen motes around the bloom
          pollenMotes.forEach((mote, i) => {
            gsap.to(mote, {
              y: -26 - (i % 3) * 14,
              x: (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 4),
              opacity: 0.85,
              duration: 2.6 + (i % 4) * 0.6,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: i * 0.25,
            });
          });
        },
      });

      // Stage 1: Seed appears in the center
      tl.call(() => onStageChangeRef.current?.('seed'))
        .to(soilMist, { opacity: 0.85, scale: 1, duration: 1.1 })
        .to(
          seedGroup,
          { opacity: 1, scale: 1, y: 0, duration: 1.0, ease: 'back.out(1.4)' },
          '-=0.8'
        )
        .to(seedGroup, {
          scale: 1.07,
          duration: 0.45,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        });

      // Stage 2: Small roots develop underneath
      tl.call(() => onStageChangeRef.current?.('roots')).to(
        rootPaths,
        {
          strokeDashoffset: 0,
          duration: 1.35,
          stagger: 0.14,
          ease: 'power2.inOut',
        },
        '-=0.15'
      );

      // Stage 3: Green stem slowly grows
      tl.call(() => onStageChangeRef.current?.('stem')).to(
        [stemPath, stemHighlight],
        {
          strokeDashoffset: 0,
          duration: 2.0,
          ease: 'power1.inOut',
        },
        '-=0.45'
      );

      // Stage 4: Two leaves unfold gracefully
      tl.call(() => onStageChangeRef.current?.('leaves'))
        .to(
          leafLeft,
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 1.25,
            ease: 'power3.out',
          },
          '-=0.95'
        )
        .to(
          leafRight,
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 1.25,
            ease: 'power3.out',
          },
          '-=0.85'
        );

      // Stage 5: Flower bud appears
      tl.call(() => onStageChangeRef.current?.('bud'))
        .to(
          calyxGroup,
          {
            opacity: 1,
            scale: 1,
            duration: 0.85,
            ease: 'back.out(1.3)',
          },
          '-=0.55'
        )
        .to(
          budCore,
          {
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: 'power2.out',
          },
          '-=0.6'
        );

      // Stage 6: Individual petals gradually open
      tl.call(() => onStageChangeRef.current?.('petals'));

      // Back depth petals open softly first
      tl.to(
        backPetals,
        {
          opacity: 0.82,
          scale: 1,
          rotation: (i: number) => (i === 0 ? -82 : i === 1 ? 82 : 0),
          duration: 1.45,
          stagger: 0.12,
          ease: 'power2.out',
        },
        '-=0.15'
      );

      // The 6 main interactive petals unfurl smoothly
      INTERACTIVE_PETALS.forEach((spec, idx) => {
        const el = petalRefs.current[idx];
        if (!el) return;
        tl.to(
          el,
          {
            opacity: 1,
            scaleX: spec.scaleX,
            scaleY: spec.scaleY,
            rotation: spec.openAngle,
            duration: 1.55,
            ease: 'power3.out',
          },
          `-=${idx === 0 ? 1.05 : 1.41}`
        );
      });

      // Stage 7: Inner golden glow & full bloom aura
      tl.to(
        budCore,
        {
          opacity: 0.45,
          scale: 0.88,
          duration: 0.8,
        },
        '-=1.0'
      )
        .to(
          stamenGroup,
          {
            opacity: 1,
            scale: 1,
            duration: 1.1,
            ease: 'back.out(1.5)',
          },
          '-=0.9'
        )
        .to(
          bloomAura,
          {
            opacity: 0.85,
            scale: 1,
            duration: 1.4,
            ease: 'power2.out',
          },
          '-=1.1'
        )
        .to(
          pollenMotes,
          {
            opacity: 0.72,
            y: -8,
            duration: 0.9,
            stagger: 0.08,
          },
          '-=0.9'
        );

      if (startBloomed) {
        tl.progress(1);
      }
    }, svgRef);

    return () => {
      ctx.revert();
    };
  }, [startBloomed]);

  // Animate a gentle pulse when a petal is clicked/selected
  const handlePetalActivate = (petalId: number, idx: number) => {
    if (!isBloomedRef.current) return;
    const spec = INTERACTIVE_PETALS[idx];
    const el = petalRefs.current[idx];

    if (el) {
      gsap.killTweensOf(el);
      gsap
        .timeline()
        .to(el, {
          scaleX: spec.scaleX * 1.09,
          scaleY: spec.scaleY * 1.11,
          rotation: spec.openAngle + (spec.openAngle < 0 ? -4 : 4),
          duration: 0.34,
          ease: 'power2.out',
        })
        .to(el, {
          scaleX: spec.scaleX * 1.03,
          scaleY: spec.scaleY * 1.04,
          rotation: spec.openAngle,
          duration: 0.55,
          ease: 'elastic.out(1, 0.55)',
        });
    }

    onSelectPetal(petalId);
  };

  // Smoothly settle previously selected petals back to resting scale
  useEffect(() => {
    if (!isBloomedRef.current) return;
    INTERACTIVE_PETALS.forEach((spec, idx) => {
      const el = petalRefs.current[idx];
      if (!el) return;
      const isSelected = selectedPetalId === spec.id;
      gsap.to(el, {
        scaleX: isSelected ? spec.scaleX * 1.045 : spec.scaleX,
        scaleY: isSelected ? spec.scaleY * 1.055 : spec.scaleY,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  }, [selectedPetalId]);

  return (
    <div className="relative flex items-center justify-center">
      <svg
        ref={svgRef}
        viewBox="0 0 460 560"
        className="h-[58vh] max-h-[540px] min-h-[360px] w-auto select-none overflow-visible sm:h-[64vh] sm:max-h-[580px]"
        role="img"
        aria-label="An animated glowing flower blooming from a seed with six interactive petals"
      >
        <defs>
          {/* Ambient bloom halo behind flower */}
          <radialGradient id="bloom-aura-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f9a8d4" stopOpacity="0.48" />
            <stop offset="42%" stopColor="#c084fc" stopOpacity="0.22" />
            <stop offset="76%" stopColor="#7e22ce" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#070310" stopOpacity="0" />
          </radialGradient>

          {/* Soil mist aura */}
          <radialGradient id="soil-mist-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#a855f7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#070310" stopOpacity="0" />
          </radialGradient>

          {/* Seed gradient */}
          <radialGradient id="seed-grad" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="48%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>

          {/* Root gradient */}
          <linearGradient id="root-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#d6a77a" stopOpacity="0.92" />
            <stop offset="60%" stopColor="#a78bfa" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0.15" />
          </linearGradient>

          {/* Botanical stem gradient */}
          <linearGradient id="stem-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="45%" stopColor="#15803d" />
            <stop offset="85%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>

          {/* Leaf gradients */}
          <linearGradient id="leaf-grad-left" x1="100%" y1="80%" x2="0%" y2="15%">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>
          <linearGradient id="leaf-grad-right" x1="0%" y1="80%" x2="100%" y2="15%">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>

          {/* Layered Silk Petal Gradients */}
          <linearGradient id="petal-grad-back" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#581c87" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#9d174d" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0.82" />
          </linearGradient>

          <linearGradient id="petal-grad-outer" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#831843" />
            <stop offset="32%" stopColor="#be185d" />
            <stop offset="72%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#fbcfe8" />
          </linearGradient>

          <linearGradient id="petal-grad-mid" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#9d174d" />
            <stop offset="35%" stopColor="#db2777" />
            <stop offset="75%" stopColor="#f9a8d4" />
            <stop offset="100%" stopColor="#fdf2f8" />
          </linearGradient>

          <linearGradient id="petal-grad-inner" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#be185d" />
            <stop offset="38%" stopColor="#ec4899" />
            <stop offset="78%" stopColor="#fbcfe8" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          <linearGradient id="petal-grad-selected" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#be185d" />
            <stop offset="35%" stopColor="#f472b6" />
            <stop offset="75%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          {/* Soft glow filters */}
          <filter id="petal-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="selected-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Soft glowing bloom aura behind the flower head */}
        <g className="bloom-aura">
          <circle
            cx="230"
            cy="176"
            r="165"
            fill="url(#bloom-aura-grad)"
            className="aura-breath"
            style={{ transformOrigin: '230px 176px' }}
          />
        </g>

        {/* Ground / soil ethereal glow */}
        <ellipse
          className="soil-mist"
          cx="230"
          cy="448"
          rx="118"
          ry="24"
          fill="url(#soil-mist-grad)"
        />

        {/* Delicate Organic Roots */}
        <g fill="none" stroke="url(#root-grad)" strokeLinecap="round">
          <path
            className="root-path"
            d="M230 448 C228 468, 222 486, 206 504 C198 512, 190 518, 184 522"
            strokeWidth="2.4"
          />
          <path
            className="root-path"
            d="M230 448 C233 468, 240 487, 255 504 C264 514, 272 519, 278 524"
            strokeWidth="2.3"
          />
          <path
            className="root-path"
            d="M230 450 C230 474, 227 498, 232 528"
            strokeWidth="2.6"
          />
          <path
            className="root-path"
            d="M222 474 C208 480, 196 488, 186 496"
            strokeWidth="1.4"
          />
          <path
            className="root-path"
            d="M238 476 C252 482, 266 490, 276 498"
            strokeWidth="1.4"
          />
        </g>

        {/* Main Botanical Stem */}
        <path
          className="main-stem"
          d="M230 444 C224 396, 238 350, 232 300 C227 264, 230 242, 230 220"
          fill="none"
          stroke="url(#stem-grad)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          className="stem-highlight"
          d="M228.5 442 C222.5 396, 236.5 350, 230.5 300 C225.5 264, 228.5 242, 228.5 222"
          fill="none"
          stroke="rgba(220, 252, 231, 0.45)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Left Leaf */}
        <g className="leaf-left">
          <path
            d="M227 352 C194 342, 162 324, 148 296 C178 296, 208 314, 228 344 Z"
            fill="url(#leaf-grad-left)"
            stroke="rgba(187, 247, 208, 0.35)"
            strokeWidth="0.9"
          />
          <path
            d="M226 348 C202 334, 178 318, 154 300"
            fill="none"
            stroke="rgba(220, 252, 231, 0.45)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>

        {/* Right Leaf */}
        <g className="leaf-right">
          <path
            d="M233 308 C264 296, 296 276, 310 248 C280 250, 250 268, 232 298 Z"
            fill="url(#leaf-grad-right)"
            stroke="rgba(187, 247, 208, 0.35)"
            strokeWidth="0.9"
          />
          <path
            d="M234 304 C258 288, 282 272, 304 252"
            fill="none"
            stroke="rgba(220, 252, 231, 0.45)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>

        {/* Tiny Glowing Seed */}
        <g className="seed-group">
          <ellipse
            cx="230"
            cy="444"
            rx="16"
            ry="11"
            fill="rgba(253, 230, 138, 0.2)"
            filter="url(#petal-glow)"
          />
          <path
            d="M230 432 C236 437, 238 446, 230 452 C222 446, 224 437, 230 432 Z"
            fill="url(#seed-grad)"
            stroke="rgba(254, 243, 199, 0.65)"
            strokeWidth="0.8"
          />
        </g>

        {/* Flower Head Group (sways gently once bloomed) */}
        <g ref={flowerHeadRef}>
          {/* Back Depth Petals for lush sculptural fullness */}
          <g>
            <path
              className="back-petal"
              d="M230 222 C202 186, 194 128, 230 92 C266 128, 258 186, 230 222 Z"
              fill="url(#petal-grad-back)"
              stroke="rgba(249, 168, 212, 0.25)"
              strokeWidth="0.8"
            />
            <path
              className="back-petal"
              d="M230 222 C202 186, 194 128, 230 92 C266 128, 258 186, 230 222 Z"
              fill="url(#petal-grad-back)"
              stroke="rgba(249, 168, 212, 0.25)"
              strokeWidth="0.8"
            />
            <path
              className="back-petal"
              d="M230 222 C200 182, 196 118, 230 82 C264 118, 260 182, 230 222 Z"
              fill="url(#petal-grad-back)"
              stroke="rgba(249, 168, 212, 0.3)"
              strokeWidth="0.8"
            />
          </g>

          {/* Swelling Rose Bud Core */}
          <path
            className="bud-core"
            d="M230 222 C208 202, 206 160, 230 132 C254 160, 252 202, 230 222 Z"
            fill="url(#petal-grad-mid)"
          />

          {/* 6 Interactive Sculpted Petals */}
          {INTERACTIVE_PETALS.map((spec, idx) => {
            const isSelected = selectedPetalId === spec.id;
            const isDiscovered = discoveredPetalIds.has(spec.id);

            return (
              <g
                key={spec.id}
                ref={(el) => {
                  petalRefs.current[idx] = el;
                }}
                className="interactive-petal"
                role="button"
                tabIndex={0}
                aria-label={`Petal ${spec.id}${isDiscovered ? ' (discovered)' : ''}`}
                aria-pressed={isSelected}
                onClick={() => handlePetalActivate(spec.id, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePetalActivate(spec.id, idx);
                  }
                }}
                filter={isSelected ? 'url(#selected-glow)' : undefined}
              >
                {/* Sculpted botanical petal silhouette */}
                <path
                  d="M230 222 C196 188, 190 120, 230 78 C270 120, 264 188, 230 222 Z"
                  fill={`url(#${isSelected ? 'petal-grad-selected' : spec.gradientId})`}
                  fillOpacity={isSelected ? 0.98 : 0.92}
                  stroke={
                    isSelected
                      ? 'rgba(254, 243, 199, 0.92)'
                      : 'rgba(253, 242, 248, 0.38)'
                  }
                  strokeWidth={isSelected ? 1.6 : 0.9}
                />

                {/* Soft luminous silk highlight along center vein */}
                <path
                  d="M230 214 C227 174, 228 134, 230 92"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.34)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M230 192 C221 168, 217 146, 218 122"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.16)"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                />
                <path
                  d="M230 192 C239 168, 243 146, 242 122"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.16)"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                />

                {/* Subtle golden dewdrop indicator once a petal's note is discovered */}
                {isDiscovered && (
                  <circle
                    cx="230"
                    cy="104"
                    r={isSelected ? 3.5 : 2.6}
                    fill="#fef3c7"
                    fillOpacity={isSelected ? 0.98 : 0.78}
                  />
                )}
              </g>
            );
          })}

          {/* Luminous Golden Heart / Stamens */}
          <g className="stamen-group" pointerEvents="none">
            <circle
              cx="230"
              cy="204"
              r="18"
              fill="rgba(253, 230, 138, 0.36)"
              filter="url(#petal-glow)"
            />
            {[
              { x: 218, y: 184, r: 2.3 },
              { x: 224, y: 176, r: 2.6 },
              { x: 230, y: 172, r: 2.8 },
              { x: 236, y: 176, r: 2.6 },
              { x: 242, y: 184, r: 2.3 },
            ].map((s, i) => (
              <g key={i}>
                <path
                  d={`M230 214 Q${(230 + s.x) / 2} 196 ${s.x} ${s.y}`}
                  fill="none"
                  stroke="rgba(254, 243, 199, 0.72)"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
                <circle cx={s.x} cy={s.y} r={s.r} fill="#fef08a" />
              </g>
            ))}
          </g>

          {/* Green Botanical Calyx / Sepals cupping the bloom */}
          <g className="calyx-group" pointerEvents="none">
            <path
              d="M230 232 C214 228, 200 218, 194 204 C208 210, 220 215, 230 220 Z"
              fill="#15803d"
              stroke="rgba(134, 239, 172, 0.35)"
              strokeWidth="0.7"
            />
            <path
              d="M230 232 C246 228, 260 218, 266 204 C252 210, 240 215, 230 220 Z"
              fill="#15803d"
              stroke="rgba(134, 239, 172, 0.35)"
              strokeWidth="0.7"
            />
            <path
              d="M230 234 C222 224, 222 214, 230 206 C238 214, 238 224, 230 234 Z"
              fill="#22c55e"
            />
          </g>

          {/* Rising Golden Pollen Motes */}
          <g pointerEvents="none">
            {[
              { cx: 185, cy: 145, r: 2.2 },
              { cx: 210, cy: 112, r: 1.8 },
              { cx: 252, cy: 108, r: 2.1 },
              { cx: 278, cy: 142, r: 1.7 },
              { cx: 168, cy: 184, r: 1.9 },
              { cx: 292, cy: 178, r: 2.0 },
            ].map((m, idx) => (
              <circle
                key={idx}
                className="pollen-mote"
                cx={m.cx}
                cy={m.cy}
                r={m.r}
                fill={idx % 2 === 0 ? '#fde68a' : '#fbcfe8'}
                filter="url(#petal-glow)"
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
};
