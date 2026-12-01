import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {clamp01, expoIn, expoOut, lerp} from '../lib/anim';
import {Scissors, useBrassMaterials} from './Scissors';
import {Stage} from './Stage';

// Ножницы: влетают раскрытыми, по лезвию бежит блик → щёлк ровно на дропе (SNAP: кадр режется,
// текст уходит — это CutSplit в Video.tsx) → разворачиваются остриём к зрителю и влетают в камеру.

export const SNAP = 26; // локальный кадр щелчка (= дроп)
const FLY_AT = SNAP + 3;
const FLY_DUR = 12;
export const CUT_DUR = FLY_AT + FLY_DUR + 3;

const REST_POS: [number, number, number] = [-0.45, -0.3, 0];
const REST_ROT: [number, number, number] = [0.22, 0.16, 0];
const CAM_POS: [number, number, number] = [0, 0, 12.5];
// линия лезвий на экране: y = 540 + 0.3 / (12.5·tg16°) · 540 ≈ 585
export const BLADE_Y = 585;

const pose = (l: number) => {
  const e = expoOut(clamp01(l / 12));
  const open = l < 17 ? 0.2 + 0.6 * expoOut(clamp01((l - 2) / 10)) : 0.8 * (1 - expoIn(clamp01((l - 17) / (SNAP - 17))));
  const kick = l >= SNAP ? Math.exp(-(l - SNAP) / 3) * Math.sin((l - SNAP) * 1.1) : 0;
  // рывок прямо на зрителя: лицевой стороной к свету (не темнеет), остриё чуть доворачивается к камере,
  // ускорение квадратичное — ножницы растут и заполняют кадр, затем проходят сквозь камеру
  const turn = expoOut(clamp01((l - FLY_AT) / 8));
  const fly = Math.pow(clamp01((l - FLY_AT) / FLY_DUR), 2.2);
  return {
    pos: [
      lerp(REST_POS[0] - (1 - e) * 13, -1.2, fly),
      lerp(REST_POS[1] + (1 - e) * 0.4, 0.25, fly),
      kick * 0.15 + fly * 11.6,
    ] as [number, number, number],
    rot: [REST_ROT[0] + (1 - e) * 0.3 + kick * 0.03, REST_ROT[1] - (1 - e) * 0.5 - turn * 0.35, (1 - e) * 0.08 + turn * 0.12] as [number, number, number],
    open: l >= SNAP ? 0 : open,
    fly,
  };
};

// Звёздочка-блик на кончике лезвия (аддитивный спрайт)
const useStar = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.08, 'rgba(255,240,200,0.9)');
    g.addColorStop(0.3, 'rgba(255,190,90,0.18)');
    g.addColorStop(1, 'rgba(255,160,60,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    x.globalCompositeOperation = 'lighter';
    for (const [w, h] of [
      [256, 5],
      [5, 256],
    ]) {
      const lg = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      lg.addColorStop(0, 'rgba(255,250,235,1)');
      lg.addColorStop(1, 'rgba(255,200,120,0)');
      x.fillStyle = lg;
      x.fillRect(128 - w / 2, 128 - h / 2, w, h);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.SpriteMaterial({map: t, blending: THREE.AdditiveBlending, depthTest: false, transparent: true, toneMapped: false});
  }, []);

const Body: React.FC<{l: number}> = ({l}) => {
  const mats = useBrassMaterials();
  const star = useStar();
  const p = pose(l);
  // блик на кончике: при влёте и ярко в момент щелчка
  const flare = 1.3 * Math.exp(-((l - SNAP - 1) ** 2) / 5);
  return (
    <group position={p.pos} rotation={p.rot}>
      <Scissors open={p.open} mats={mats} />
      {flare > 0.02 && <sprite material={star} position={[3.5, 0.0, 0.12]} scale={[1.6 * flare, 1.6 * flare, 1]} rotation={[0, 0, 0]} />}
    </group>
  );
};

export const ScissorsCut: React.FC = () => {
  const l = useCurrentFrame();
  const {fly} = pose(l);
  // блик-софтбокс пробегает по лезвиям при влёте и ещё раз — быстрее — на щелчке
  const glint = l < SNAP ? lerp(-14, 14, clamp01((l - 3) / 20)) : lerp(-14, 14, clamp01((l - SNAP) / 6));
  return (
    <AbsoluteFill style={{filter: `blur(${clamp01((fly - 0.55) / 0.45) * 10}px)`, opacity: 1 - clamp01((fly - 0.88) / 0.12)}}>
      <Stage cam={{pos: CAM_POS, look: [0, 0, 0], fov: 32}} floor={false} exposure={1.15 + fly * 0.6} glint={glint}>
        <Body l={l} />
      </Stage>
    </AbsoluteFill>
  );
};
