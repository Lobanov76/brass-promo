import {noise2D} from '@remotion/noise';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, expoIn, expoOut} from '../lib/anim';

// Обёртка сцены: вход «blur push» (huashu t2: новый кадр с 1.06 и размытием → 1.0),
// выход быстрее входа, плюс постоянный микродрейф камеры (две синусоиды/шум) — ничего не стоит на месте.
export const Shell: React.FC<{dur: number; children: React.ReactNode; inDur?: number; outDur?: number; drift?: number; seed?: string}> = ({
  dur,
  children,
  inDur = 10,
  outDur = 8,
  drift = 1,
  seed = 's',
}) => {
  const f = useCurrentFrame();
  const i = expoOut(clamp01(f / inDur));
  const o = expoIn(clamp01((f - (dur - outDur)) / outDur));
  const dx = noise2D(seed, f * 0.012, 0) * 14 * drift;
  const dy = noise2D(seed, 0, f * 0.012) * 9 * drift;
  const rot = noise2D(seed + 'r', f * 0.008, 0) * 0.5 * drift;
  return (
    <AbsoluteFill
      style={{
        scale: `${(1.07 - 0.07 * i) * (1 - 0.06 * o)}`,
        filter: `blur(${(1 - i) * 18 + o * 22}px)`,
        opacity: Math.min(1, i * 1.6) * (1 - o),
        translate: `${dx}px ${dy}px`,
        rotate: `${rot}deg`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// Вспышка-переход в тёплом свете (light leak) поверх стыка сцен
export const Flash: React.FC<{at: number; dur?: number; color?: string; strength?: number}> = ({at, dur = 12, color = '255,190,110', strength = 0.85}) => {
  const f = useCurrentFrame();
  const t = (f - at) / dur;
  if (t < 0 || t > 1) return null;
  const a = Math.sin(t * Math.PI) * strength;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        background: `radial-gradient(ellipse at ${30 + t * 50}% 45%, rgba(${color},${a}) 0%, rgba(217,107,39,${a * 0.6}) 35%, transparent 70%)`,
      }}
    />
  );
};

// Цветные полосы-шторки (huashu y5 «bands»): 3 наклонные полосы прокатываются, последняя = новый фон.
export const Bands: React.FC<{at: number; dur?: number; colors: string[]}> = ({at, dur = 16, colors}) => {
  const f = useCurrentFrame();
  const t = (f - at) / dur;
  if (t < 0 || t > 1.9) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {colors.map((c, i) => {
        const p = clamp01((t - i * 0.12) / 0.75);
        const enter = expoOut(Math.min(1, p * 1.0));
        const leave = expoIn(clamp01((t - 0.55 - i * 0.12) / 0.5));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: -300,
              bottom: -300,
              left: `${-140 + enter * 140 + leave * 160}%`,
              width: '140%',
              background: c,
              rotate: '-14deg',
              boxShadow: '0 0 80px rgba(0,0,0,0.35)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
