import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Grain, LiquidBackdrop, Vignette} from './components/Backdrop';
import {Flash, Shell} from './components/Shell';
import {clamp01, expoIn, expoOut} from './lib/anim';
import {BLADE_Y, CUT_DUR, SNAP} from './three/ScissorsCut';
import {ScissorsFrames} from './three/ScissorsFrames';
import {PAL, Palette} from './theme';
import {S1Hook} from './scenes/S1Hook';
import {S2Brand} from './scenes/S2Brand';
import {S3Start} from './scenes/S3Start';
import {S4Booking} from './scenes/S4Booking';
import {S5AI} from './scenes/S5AI';
import {S6Admin} from './scenes/S6Admin';
import {S7Remind} from './scenes/S7Remind';
import {S8Numbers} from './scenes/S8Numbers';
import {S9Outro} from './scenes/S9Outro';
import {Sfx} from './Sfx';
import {BAR, DROP, MUSIC_START, TOTAL, bar} from './theme';

// Таймлайн (кадры, 30 fps). Все стыки — на тактовых линиях после дропа (кадр 189).
type Scene = {name: string; from: number; dur: number; C: React.FC; bg: number; pal: Palette; light?: boolean};

export const SCENES: Scene[] = [
  {name: 'Хук', from: 0, dur: DROP + 26, C: S1Hook, bg: 0.9, pal: PAL.hook},
  {name: 'BRASS', from: DROP, dur: 2 * BAR, C: S2Brand, bg: 1.5, pal: PAL.fire},
  {name: 'Старт в Telegram', from: bar(2), dur: 3 * BAR, C: S3Start, bg: 1, pal: PAL.teal},
  {name: 'Запись в 4 шага', from: bar(5), dur: 4 * BAR, C: S4Booking, bg: 1, pal: PAL.paper, light: true},
  {name: 'AI-администратор', from: bar(9), dur: 4 * BAR, C: S5AI, bg: 0.9, pal: PAL.rust},
  {name: 'Владелец видит всё', from: bar(13), dur: 3 * BAR, C: S6Admin, bg: 1, pal: PAL.petrol},
  {name: 'Напоминания и отзывы', from: bar(16), dur: 2 * BAR, C: S7Remind, bg: 1, pal: PAL.golden},
  {name: 'Цифры', from: bar(18), dur: BAR, C: S8Numbers, bg: 1, pal: PAL.rust},
  {name: 'Финал', from: bar(19), dur: TOTAL - bar(19), C: S9Outro, bg: 0.9, pal: PAL.outro},
];

// Фон перетекает между палитрами сцен (12 кадров), «жидко», без жёстких стыков.
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.max(0, SCENES.findIndex((s, i) => f >= s.from && (i === SCENES.length - 1 || f < SCENES[i + 1].from)));
  const cur = SCENES[idx];
  const prev = SCENES[idx - 1];
  const mix = prev ? clamp01((f - cur.from + 4) / 12) : 1;
  const heat = f >= DROP && f < DROP + 2 * BAR ? 1 - (f - DROP) / (2 * BAR) : 0;
  return (
    <>
      {prev && mix < 1 && <LiquidBackdrop intensity={prev.bg} base={prev.pal.base} colors={prev.pal.blobs} light={prev.light} />}
      <LiquidBackdrop intensity={cur.bg} heat={heat} base={cur.pal.base} colors={cur.pal.blobs} light={cur.light} opacity={mix} />
    </>
  );
};

// Разрез на дропе: кадр хука делится по линии ножниц (y = 540), половины со своим фоном
// разлетаются вверх и вниз — под ними уже новый мир (огненный фон + BRASS).
const CUT_Y = BLADE_Y;
const CutSplit: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  if (f < at) return <>{children}</>;
  // сначала половины чуть расходятся (текст ещё читается), потом улетают
  const e = 0.1 * expoOut(clamp01((f - at) / 6)) + 0.9 * expoIn(clamp01((f - at - 8) / 16));
  const half = (top: boolean) => (
    <AbsoluteFill
      key={top ? 't' : 'b'}
      style={{
        clipPath: top ? `inset(0 0 ${1080 - CUT_Y}px 0)` : `inset(${CUT_Y}px 0 0 0)`,
        translate: `${(top ? -1 : 1) * e * 60}px ${(top ? -1 : 1) * e * 640}px`,
        rotate: `${(top ? -1 : 1) * e * 2.5}deg`,
      }}
    >
      <LiquidBackdrop intensity={0.9} base={PAL.hook.base} colors={PAL.hook.blobs} />
      {children}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: CUT_Y - 2,
          height: 4,
          background: 'linear-gradient(90deg, rgba(255,231,194,0), #FFE7C2 20%, #FCCA46 60%, rgba(254,127,45,0))',
          boxShadow: '0 0 30px 6px rgba(252,202,70,0.75)',
          opacity: 1 - e * 0.6,
        }}
      />
    </AbsoluteFill>
  );
  return (
    <>
      {half(true)}
      {half(false)}
    </>
  );
};

// Линия разреза: прочерчивается через весь кадр за 4 кадра до щелчка.
const CutLine: React.FC = () => {
  const f = useCurrentFrame();
  const t = clamp01((f - (DROP - 4)) / 4);
  const fade = 1 - clamp01((f - DROP) / 6);
  if (f < DROP - 4 || fade <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: CUT_Y - 3,
        height: 6,
        width: `${t * 100}%`,
        background: 'linear-gradient(90deg, rgba(255,240,210,0.2), #FFF4DC 70%, #FFFFFF)',
        boxShadow: '0 0 40px 10px rgba(255,214,140,0.85)',
        opacity: fade,
        zIndex: 4,
      }}
    />
  );
};

const Music: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <Audio
      src={staticFile('music.mp3')}
      trimBefore={MUSIC_START * fps}
      volume={(f) => interpolate(f, [0, 12, TOTAL - 50, TOTAL - 2], [0, 0.72, 0.72, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
  );
};

export const BrassPromo: React.FC = () => (
  <AbsoluteFill style={{background: '#0E0806'}}>
    <Background />
    {SCENES.map((s) => (
      <Sequence key={s.name} name={s.name} from={s.from} durationInFrames={s.dur} style={{zIndex: s.from === 0 ? 2 : 1}}>
        {s.from === 0 ? (
          <CutSplit at={DROP}>
            <Shell dur={s.dur} seed={s.name} inDur={1}>
              <s.C />
            </Shell>
          </CutSplit>
        ) : (
          <Shell dur={s.dur} seed={s.name} inDur={10}>
            <s.C />
          </Shell>
        )}
      </Sequence>
    ))}
    <Sequence name="Ножницы: разрез и песок" from={DROP - SNAP} durationInFrames={CUT_DUR} style={{zIndex: 3}}>
      <ScissorsFrames />
    </Sequence>
    <CutLine />
    <AbsoluteFill style={{zIndex: 5, pointerEvents: 'none'}}>
      {SCENES.slice(1).map((s) => (
        <Flash key={s.name} at={s.from - 6} dur={14} strength={s.from === DROP ? 0.3 : 0.6} />
      ))}
      {/* вспышка, когда ножницы проходят сквозь камеру */}
      <Flash at={DROP + 9} dur={10} color="255,236,200" strength={0.9} />
      <Vignette />
      <Grain opacity={0.08} />
    </AbsoluteFill>
    <Music />
    <Sfx />
  </AbsoluteFill>
);
