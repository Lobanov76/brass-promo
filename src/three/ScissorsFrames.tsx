import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {clamp01} from '../lib/anim';
import {CUT_DUR, SNAP} from './ScissorsCut';

// Ножницы, отрендеренные в Blender (Cycles, прозрачный фон): PNG-секвенция public/scissors/f_0000..f_0043.png.
// Движение повторяет pose() из ScissorsCut.tsx; размытие и исчезновение при пролёте сквозь камеру — как раньше.
const FLY_AT = SNAP + 3;
const FLY_DUR = 12;

export const ScissorsFrames: React.FC = () => {
  const l = useCurrentFrame();
  const i = Math.min(CUT_DUR - 1, Math.max(0, l));
  const fly = Math.pow(clamp01((l - FLY_AT) / FLY_DUR), 2.2);
  return (
    <AbsoluteFill style={{filter: `blur(${clamp01((fly - 0.55) / 0.45) * 10}px)`, opacity: 1 - clamp01((fly - 0.88) / 0.12)}}>
      <Img src={staticFile(`scissors/f_${String(i).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%'}} />
    </AbsoluteFill>
  );
};
