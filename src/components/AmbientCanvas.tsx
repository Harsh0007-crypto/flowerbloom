import React, { useEffect, useRef } from 'react';

interface AmbientCanvasProps {
  /** Show extra drifting silk petals (e.g. during Final Scene) */
  showFloatingPetals?: boolean;
  /** Incrementing counter that triggers a soft luminous stardust burst */
  burstTrigger?: number;
  /** Boost particle glow slightly when flower is in full bloom */
  bloomIntensity?: number;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  vx: number;
  vy: number;
  hue: string;
}

interface GlowParticle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  pulseOffset: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

interface DriftingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  swayOffset: number;
  swaySpeed: number;
  flipOffset: number;
  alpha: number;
  colorA: string;
  colorB: string;
}

const STAR_COLORS = ['#fdf2f8', '#fbcfe8', '#e9d5ff', '#fef3c7'];
const GLOW_COLORS = [
  'rgba(249, 168, 212, ',
  'rgba(216, 180, 254, ',
  'rgba(253, 230, 138, ',
  'rgba(244, 114, 182, ',
];
const PETAL_PALETTES: [string, string][] = [
  ['rgba(251, 207, 232, 0.72)', 'rgba(244, 114, 182, 0.42)'],
  ['rgba(249, 168, 212, 0.68)', 'rgba(219, 39, 119, 0.36)'],
  ['rgba(233, 213, 255, 0.64)', 'rgba(192, 132, 252, 0.35)'],
  ['rgba(253, 230, 138, 0.5)', 'rgba(249, 168, 212, 0.35)'],
];

export const AmbientCanvas: React.FC<AmbientCanvasProps> = ({
  showFloatingPetals = false,
  burstTrigger = 0,
  bloomIntensity = 0.5,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const showPetalsRef = useRef(showFloatingPetals);
  const bloomIntensityRef = useRef(bloomIntensity);
  const burstParticlesRef = useRef<BurstParticle[]>([]);

  showPetalsRef.current = showFloatingPetals;
  bloomIntensityRef.current = bloomIntensity;

  // Trigger a luminous particle wave when burstTrigger increments
  useEffect(() => {
    if (burstTrigger <= 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const cx = width * 0.5;
    const cy = height * 0.46;

    for (let i = 0; i < 48; i++) {
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.3;
      const speed = 1.1 + Math.random() * 3.4;
      burstParticlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        radius: 1.4 + Math.random() * 2.8,
        life: 0,
        maxLife: 65 + Math.random() * 55,
        color: GLOW_COLORS[i % GLOW_COLORS.length],
      });
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Initialize stars
    const stars: Star[] = Array.from({ length: 88 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.55 + Math.random() * 1.35,
      alpha: 0.25 + Math.random() * 0.65,
      twinkleSpeed: 0.008 + Math.random() * 0.02,
      twinkleOffset: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.06,
      vy: -0.03 - Math.random() * 0.06,
      hue: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    }));

    // Initialize floating bioluminescent particles
    const particles: GlowParticle[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.4 + Math.random() * 3.1,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.14 - Math.random() * 0.34,
      alpha: 0.2 + Math.random() * 0.5,
      pulseOffset: Math.random() * Math.PI * 2,
      color: GLOW_COLORS[Math.floor(Math.random() * GLOW_COLORS.length)],
    }));

    // Initialize drifting silk petals
    const createPetal = (randomY = false): DriftingPetal => {
      const [colorA, colorB] =
        PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 120,
        vx: (Math.random() - 0.35) * 0.45,
        vy: 0.45 + Math.random() * 0.65,
        size: 7 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        swayOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.014 + Math.random() * 0.015,
        flipOffset: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.45,
        colorA,
        colorB,
      };
    };

    const driftingPetals: DriftingPetal[] = Array.from({ length: 24 }, () =>
      createPetal(true)
    );

    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle moving stars
      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }
        if (s.x < -4) s.x = width + 4;
        if (s.x > width + 4) s.x = -4;

        const twinkle =
          0.45 + 0.55 * Math.sin(tick * s.twinkleSpeed + s.twinkleOffset);
        ctx.save();
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Floating glowing ambient particles
      const intensity = bloomIntensityRef.current;
      for (const p of particles) {
        p.x += p.vx + Math.sin(tick * 0.012 + p.pulseOffset) * 0.16;
        p.y += p.vy;

        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.025 + p.pulseOffset);
        const alpha = Math.min(1, p.alpha * (0.65 + intensity * 0.55) * (0.6 + pulse * 0.4));
        const glowRadius = p.radius * (3.6 + intensity * 1.4);

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, `${p.color}${alpha.toFixed(3)})`);
        grad.addColorStop(0.45, `${p.color}${(alpha * 0.38).toFixed(3)})`);
        grad.addColorStop(1, `${p.color}0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Burst transition particles
      const bursts = burstParticlesRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.975;
        b.vy = b.vy * 0.975 - 0.012;

        const progress = b.life / b.maxLife;
        if (progress >= 1) {
          bursts.splice(i, 1);
          continue;
        }

        const alpha = Math.sin(progress * Math.PI) * 0.9;
        const r = b.radius * (1.2 - progress * 0.5);
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 4.5);
        grad.addColorStop(0, `${b.color}${alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `${b.color}${(alpha * 0.35).toFixed(3)})`);
        grad.addColorStop(1, `${b.color}0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Gentle floating petals (Final Scene)
      if (showPetalsRef.current) {
        for (const petal of driftingPetals) {
          petal.y += petal.vy;
          petal.x +=
            petal.vx + Math.sin(tick * petal.swaySpeed + petal.swayOffset) * 0.55;
          petal.rotation += petal.rotationSpeed;

          if (petal.y > height + 35) {
            Object.assign(petal, createPetal(false));
          }
          if (petal.x < -40) petal.x = width + 30;
          if (petal.x > width + 40) petal.x = -30;

          const flipScale =
            0.52 + 0.48 * Math.abs(Math.cos(tick * 0.02 + petal.flipOffset));

          ctx.save();
          ctx.translate(petal.x, petal.y);
          ctx.rotate(petal.rotation);
          ctx.scale(1, flipScale);
          ctx.globalAlpha = petal.alpha;

          const grad = ctx.createLinearGradient(
            -petal.size,
            -petal.size,
            petal.size,
            petal.size
          );
          grad.addColorStop(0, petal.colorA);
          grad.addColorStop(1, petal.colorB);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, -petal.size);
          ctx.bezierCurveTo(
            petal.size * 0.95,
            -petal.size * 0.55,
            petal.size * 0.85,
            petal.size * 0.7,
            0,
            petal.size
          );
          ctx.bezierCurveTo(
            -petal.size * 0.85,
            petal.size * 0.7,
            -petal.size * 0.95,
            -petal.size * 0.55,
            0,
            -petal.size
          );
          ctx.fill();
          ctx.restore();
        }
      }

      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
