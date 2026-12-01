import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Scissors, useBrassMaterials} from '../three/Scissors';
import {Cam, Stage} from '../three/Stage';

// Ножницы-герой: парят над отражающим полом, медленно вращаются, раскрываются/схлопываются.
export const ScissorsHero: React.FC<{
  open: (f: number) => number;
  rot: (f: number) => [number, number, number];
  pos?: (f: number) => [number, number, number];
  cam: (f: number) => Cam;
  exposure?: number;
  floor?: boolean;
}> = ({open, rot, pos, cam, exposure, floor = true}) => {
  const f = useCurrentFrame();
  return (
    <Stage cam={cam(f)} exposure={exposure} floor={floor}>
      <Inner f={f} open={open} rot={rot} pos={pos} />
    </Stage>
  );
};

const Inner: React.FC<{
  f: number;
  open: (f: number) => number;
  rot: (f: number) => [number, number, number];
  pos?: (f: number) => [number, number, number];
}> = ({f, open, rot, pos}) => {
  const mats = useBrassMaterials();
  return (
    <group position={pos ? pos(f) : [0, 0, 0]} rotation={rot(f)}>
      <group position={[0.8, 0, 0]}>
        <Scissors open={open(f)} mats={mats} />
      </group>
    </group>
  );
};
