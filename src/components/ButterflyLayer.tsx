import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface ButterflyLayerProps {
  visible: boolean;
}

interface ButterflyConfig {
  id: number;
  size: number;
  flapDuration: string;
  orbitRadiusX: number;
  orbitRadiusY: number;
  centerOffsetX: number;
  centerOffsetY: number;
  speedX: number;
  speedY: number;
  phase: number;
  cursorWeight: number;
  primaryColor: string;
  secondaryColor: string;
  trailColor: string;
}

interface TrailPoint {
  x: number;
  y: number;
  alpha: number;
  radius: number;
  color: string;
}

const BUTTERFLIES: ButterflyConfig[] = [
  {
    id: 1,
    size: 38,
    flapDuration: '0.44s',
    orbitRadiusX: 165,
    orbitRadiusY: 95,
    centerOffsetX: -30,
    centerOffsetY: -65,
    speedX: 0.42,
    speedY: 0.63,
    phase: 0.4,
    cursorWeight: 0.16,
    primaryColor: '#fbcfe8',
    secondaryColor: '#f472b6',
    trailColor: 'rgba(249, 168, 212, ',
  },
  {
    id: 2,
    size: 32,
    flapDuration: '0.39s',
    orbitRadiusX: 195,
    orbitRadiusY: 115,
    centerOffsetX: 48,
    centerOffsetY: -95,
    speedX: 0.34,
    speedY: 0.51,
    phase: 2.35,
    cursorWeight: 0.12,
    primaryColor: '#e9d5ff',
    secondaryColor: '#c084fc',
    trailColor: 'rgba(216, 180, 254, ',
  },
  {
    id: 3,
    size: 28,
    flapDuration: '0.48s',
    orbitRadiusX: 140,
    orbitRadiusY: 85,
    centerOffsetX: 10,
    centerOffsetY: -125,
    speedX: 0.48,
    speedY: 0.37,
    phase: 4.4,
    cursorWeight: 0.1,
    primaryColor: '#fef3c7',
    secondaryColor: '#f9a8d4',
    trailColor: 'rgba(253, 230, 138, ',
  },
];

export const ButterflyLayer: React.FC<ButterflyLayerProps> = ({ visible }) => {
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const butterflyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    if (!visible) return;

    const canvas = trailCanvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (canvas && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    const states = BUTTERFLIES.map((b) => ({
      x: width * 0.5 + b.centerOffsetX,
      y: height * 0.46 + b.centerOffsetY,
      angle: 0,
    }));

    const trails: TrailPoint[] = [];
    let rafId = 0;
    let frame = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = (now - startTime) * 0.001;
      frame += 1;

      const scaleFactor = Math.min(1, width / 640);
      const baseCx = width * 0.5;
      const baseCy = height * 0.45;

      BUTTERFLIES.forEach((b, idx) => {
        const st = states[idx];

        // Organic figure-8 / curved floating path around the flower
        const orbitX =
          baseCx +
          b.centerOffsetX * scaleFactor +
          Math.sin(t * b.speedX + b.phase) * b.orbitRadiusX * scaleFactor +
          Math.cos(t * b.speedX * 0.5 + b.phase) * 28 * scaleFactor;

        const orbitY =
          baseCy +
          b.centerOffsetY * scaleFactor +
          Math.sin(t * b.speedY + b.phase * 1.3) * b.orbitRadiusY * scaleFactor +
          Math.sin(t * 1.4 + b.phase) * 10;

        // Gentle, restrained attraction toward cursor
        let targetX = orbitX;
        let targetY = orbitY;
        if (pointerRef.current.active) {
          const dxCursor = pointerRef.current.x - orbitX;
          const dyCursor = pointerRef.current.y - orbitY;
          const dist = Math.hypot(dxCursor, dyCursor);
          const influence = Math.max(0, 1 - dist / 460) * b.cursorWeight;
          targetX += dxCursor * influence;
          targetY += dyCursor * influence;
        }

        const prevX = st.x;
        const prevY = st.y;
        st.x += (targetX - st.x) * 0.032;
        st.y += (targetY - st.y) * 0.032;

        const vx = st.x - prevX;
        const vy = st.y - prevY;
        const desiredAngle = Math.atan2(vy, vx) * (180 / Math.PI) + 90;
        const clampedTilt = Math.max(-34, Math.min(34, (desiredAngle - 90) * 0.42));
        st.angle += (clampedTilt - st.angle) * 0.08;

        const el = butterflyRefs.current[idx];
        if (el) {
          el.style.transform = `translate3d(${st.x - b.size / 2}px, ${st.y - b.size / 2}px, 0) rotate(${st.angle.toFixed(2)}deg)`;
        }

        // Emit subtle stardust trail dot every few frames
        if (frame % 4 === 0) {
          trails.push({
            x: st.x + (Math.random() - 0.5) * 6,
            y: st.y + (Math.random() - 0.5) * 6,
            alpha: 0.52,
            radius: 1.5 + Math.random() * 1.8,
            color: b.trailColor,
          });
        }
      });

      // Render glowing trails
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        for (let i = trails.length - 1; i >= 0; i--) {
          const pt = trails[i];
          pt.alpha -= 0.011;
          pt.y += 0.08;
          if (pt.alpha <= 0.01) {
            trails.splice(i, 1);
            continue;
          }
          const grad = ctx.createRadialGradient(
            pt.x,
            pt.y,
            0,
            pt.x,
            pt.y,
            pt.radius * 3.8
          );
          grad.addColorStop(0, `${pt.color}${pt.alpha.toFixed(3)})`);
          grad.addColorStop(1, `${pt.color}0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.8, ease: 'easeOut' }}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      <canvas ref={trailCanvasRef} className="absolute inset-0 h-full w-full" />

      {BUTTERFLIES.map((b, idx) => (
        <div
          key={b.id}
          ref={(el) => {
            butterflyRefs.current[idx] = el;
          }}
          style={
            {
              width: b.size,
              height: b.size,
              '--flap-duration': b.flapDuration,
            } as React.CSSProperties
          }
          className="absolute top-0 left-0 will-change-transform"
        >
          <svg
            viewBox="0 0 64 64"
            className="h-full w-full drop-shadow-[0_0_12px_rgba(249,168,212,0.55)]"
            style={{ perspective: '240px' }}
          >
            <defs>
              <linearGradient id={`bf-grad-${b.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={b.primaryColor} stopOpacity="0.92" />
                <stop offset="100%" stopColor={b.secondaryColor} stopOpacity="0.65" />
              </linearGradient>
            </defs>

            {/* Left Wings */}
            <g className="butterfly-wing-left">
              <path
                d="M31 31 C22 14, 5 11, 7 25 C8 32, 18 35, 31 33 Z"
                fill={`url(#bf-grad-${b.id})`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.7"
              />
              <path
                d="M31 34 C20 35, 11 44, 17 51 C22 55, 29 47, 31 36 Z"
                fill={`url(#bf-grad-${b.id})`}
                fillOpacity="0.82"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.6"
              />
            </g>

            {/* Right Wings */}
            <g className="butterfly-wing-right">
              <path
                d="M33 31 C42 14, 59 11, 57 25 C56 32, 46 35, 33 33 Z"
                fill={`url(#bf-grad-${b.id})`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.7"
              />
              <path
                d="M33 34 C44 35, 53 44, 47 51 C42 55, 35 47, 33 36 Z"
                fill={`url(#bf-grad-${b.id})`}
                fillOpacity="0.82"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.6"
              />
            </g>

            {/* Delicate luminous body & antennae */}
            <ellipse cx="32" cy="34" rx="1.6" ry="7.5" fill="#fdf2f8" fillOpacity="0.88" />
            <path
              d="M31.5 27 C29 22, 27 20, 25.5 19.5"
              fill="none"
              stroke="rgba(253,242,248,0.65)"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
            <path
              d="M32.5 27 C35 22, 37 20, 38.5 19.5"
              fill="none"
              stroke="rgba(253,242,248,0.65)"
              strokeWidth="0.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}
    </motion.div>
  );
};
