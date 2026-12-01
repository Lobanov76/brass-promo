import {noise2D} from '@remotion/noise';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';

// «Жидкий» тёплый фон: крупные световые пятна (ржавый, янтарь, латунь, кофе) плывут по шуму,
// смешиваются screen-ом и размываются — как расплавленный металл / огонь в рефах.
type Blob = {c: string; size: number; seed: string; ax: number; ay: number; cx: number; cy: number; speed: number};

const BLOBS: Blob[] = [
  {c: C.rust, size: 1300, seed: 'a', ax: 420, ay: 260, cx: 0.25, cy: 0.7, speed: 0.006},
  {c: C.amber, size: 900, seed: 'b', ax: 380, ay: 300, cx: 0.72, cy: 0.35, speed: 0.008},
  {c: C.rustDeep, size: 1100, seed: 'c', ax: 500, ay: 240, cx: 0.85, cy: 0.85, speed: 0.005},
  {c: C.gold, size: 700, seed: 'd', ax: 300, ay: 280, cx: 0.45, cy: 0.2, speed: 0.009},
  {c: '#5A2A12', size: 1400, seed: 'e', ax: 260, ay: 200, cx: 0.1, cy: 0.15, speed: 0.004},
];

export const LiquidBackdrop: React.FC<{intensity?: number; heat?: number; base?: string; colors?: string[]; light?: boolean; opacity?: number}> = ({
  intensity = 1,
  heat = 0,
  base = C.ink,
  colors,
  light = false,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const blobs = colors ? BLOBS.map((b, i) => ({...b, c: colors[i % colors.length]})) : BLOBS;
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden', opacity}}>
      <AbsoluteFill style={{filter: 'blur(110px) saturate(1.15)', opacity: intensity}}>
        {blobs.map((b, i) => {
          const x = b.cx * 1920 + noise2D(b.seed, f * b.speed, 0) * b.ax;
          const y = b.cy * 1080 + noise2D(b.seed, 0, f * b.speed) * b.ay;
          const s = b.size * (1 + 0.18 * noise2D(b.seed + 's', f * 0.01, 1) + heat * 0.35);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x - s / 2,
                top: y - s / 2,
                width: s,
                height: s,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${b.c} 0%, ${b.c}AA 30%, transparent 68%)`,
                mixBlendMode: light ? 'multiply' : 'screen',
                opacity: (light ? 0.35 : 0.55) + heat * 0.35,
              }}
            />
          );
        })}
      </AbsoluteFill>
      {/* затемнение центра под текст + виньетка */}
      <AbsoluteFill
        style={{
          background: light
            ? 'radial-gradient(ellipse at 50% 50%, rgba(255,250,240,0.0) 0%, rgba(120,80,40,0.18) 100%)'
            : 'radial-gradient(ellipse at 50% 50%, rgba(10,8,8,0.12) 0%, rgba(10,8,8,0.5) 55%, rgba(5,4,4,0.9) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

// Плёночное зерно: меняется каждый кадр (seed по кадру), даёт «дорогую» фактуру.
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <svg width="100%" height="100%">
        <filter id={`g${f % 12}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${f % 12})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)',
    }}
  />
);
