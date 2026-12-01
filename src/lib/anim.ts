import {interpolate} from 'remotion';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const p = (frame: number, start: number, dur: number) => clamp01((frame - start) / dur);

export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const expoIn = (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10));
export const expoInOut = (t: number) =>
  t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
export const quintOut = (t: number) => 1 - Math.pow(1 - t, 5);
export const backOut = (t: number, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export const smooth = (t: number) => t * t * (3 - 2 * t);

// Затухающая пружина (huashu y5: «砸» — 1 - e^(-10t)·cos(2π·2.2t)), t в секундах
export const slamSpring = (tSec: number) =>
  tSec <= 0 ? 0 : 1 - Math.exp(-10 * tSec) * Math.cos(2 * Math.PI * 2.2 * tSec);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const range = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// «Пульс» на долю: всплеск e^(-25t) в начале каждой доли (huashu: 拍点微冲)
export const beatPulse = (frame: number, start: number, beat: number) => {
  if (frame < start) return 0;
  const t = ((frame - start) % beat) / 30;
  return Math.exp(-25 * t);
};
