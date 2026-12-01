import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, TOTAL, W} from './theme';
import {BrassPromo} from './Video';

export const RemotionRoot: React.FC = () => (
  <Composition id="BrassPromo" component={BrassPromo} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
