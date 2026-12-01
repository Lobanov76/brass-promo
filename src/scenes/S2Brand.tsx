import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brassFill, HEAD, Rise} from '../components/Type';
import {clamp01, expoIn, expoOut, slamSpring} from '../lib/anim';
import {BEAT, C} from '../theme';

// BRASS после пролёта ножниц сквозь камеру (кадры 0–15 заняты пролётом):
// слово в «луче софита» с мягкой контровой подсветкой (вспыхивает на каждую букву), буквы прилетают «из камеры»
// на каждую полудолю с объёмом, затем трекинг сжимается, по слову проходит яркий блик,
// линия прочерчивается от центра, подзаголовок «собирается» из разреженных букв.

const START = 16;
const HALF = BEAT / 2;

const Letter: React.FC<{ch: string; at: number; f: number; i: number}> = ({ch, at, f, i}) => {
  const t = (f - at) / 30;
  const s = slamSpring(t);
  const k = expoOut(clamp01((f - at) / 10));
  const out = expoIn(clamp01((f - 90 - i) / 9));
  const depth = Array.from({length: 16}, (_, d) => `${d * 0.5}px ${d * 1.1}px 0 rgba(${112 - d * 5},${62 - d * 3},${28 - d},1)`).join(',');
  const visible = f >= at;
  return (
    <span style={{position: 'relative', display: 'inline-block', margin: '0 4px'}}>
      <span
        style={{
          display: 'inline-block',
          visibility: visible ? 'visible' : 'hidden',
          // из камеры: огромная и размытая → на место с пружиной
          scale: `${(4 - 3 * k) * (0.96 + 0.04 * s) * (1 - out * 0.2)}`,
          rotate: `y ${(1 - k) * (i % 2 ? 50 : -50)}deg`,
          translate: `${(1 - k) * (i - 2) * 140}px ${-out * 240}px`,
          opacity: clamp01((f - at) / 3) * (1 - out),
          filter: `blur(${(1 - k) * 26 + out * 18}px) drop-shadow(0 30px 50px rgba(0,0,0,0.55))`,
          fontFamily: HEAD,
          fontWeight: 700,
          fontSize: 340,
          lineHeight: 1,
          position: 'relative',
        }}
      >
        <span style={{position: 'absolute', inset: 0, color: 'transparent', textShadow: depth}}>{ch}</span>
        <span style={{position: 'relative', ...brassFill(clamp01((f - 44) / 22))}}>{ch}</span>
      </span>
    </span>
  );
};

export const S2Brand: React.FC = () => {
  const f = useCurrentFrame();
  const glow = expoOut(clamp01((f - START) / 24)) * (1 - expoIn(clamp01((f - 92) / 10)));
  // импульс подсветки на приземление каждой буквы
  const hit = [0, 1, 2, 3, 4].reduce((m, i) => Math.max(m, Math.exp(-Math.max(0, f - (START + i * HALF + 6)) / 5) * (f >= START + i * HALF + 6 ? 1 : 0)), 0);
  const push = 1 + 0.05 * clamp01((f - START) / 90);
  const track = expoOut(clamp01((f - 40) / 18)); // буквы сходятся
  const line = expoOut(clamp01((f - 52) / 16)) * (1 - expoIn(clamp01((f - 92) / 8)));
  const sub = expoOut(clamp01((f - 56) / 16));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
      {/* затемнение по краям — слово стоит в «луче софита», как продукт на съёмке */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 55% at 50% 46%, transparent 0%, rgba(8,5,3,0.75) 100%)', opacity: glow}} />
      {/* мягкая контровая подсветка из-за букв: вспыхивает на каждую букву и успокаивается */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 34% 22% at 50% 44%, rgba(255,214,150,0.55) 0%, rgba(255,170,80,0.18) 45%, transparent 75%)',
          opacity: glow * (0.55 + 0.45 * hit),
          filter: 'blur(20px)',
        }}
      />

      <div style={{scale: `${push}`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', perspective: 1400, letterSpacing: 0, gap: `${(1 - track) * 40}px`, position: 'relative'}}>
          {'BRASS'.split('').map((ch, i) => (
            <Letter key={i} ch={ch} at={START + i * HALF} f={f} i={i} />
          ))}
        </div>
        {/* латунная линия от центра */}
        <div
          style={{
            width: 1100 * line,
            height: 3,
            marginTop: 6,
            background: 'linear-gradient(90deg, rgba(252,202,70,0), #FCCA46 20%, #FFF1D2 50%, #FCCA46 80%, rgba(252,202,70,0))',
            boxShadow: '0 0 24px rgba(252,202,70,0.6)',
          }}
        />
        <div
          style={{
            marginTop: 18,
            fontFamily: HEAD,
            fontWeight: 600,
            fontSize: 46,
            color: C.amber,
            letterSpacing: `${0.18 + (1 - sub) * 0.6}em`,
            opacity: sub * (1 - expoIn(clamp01((f - 92) / 8))),
            filter: `blur(${(1 - sub) * 10}px)`,
            whiteSpace: 'nowrap',
          }}
        >
          TELEGRAM-БОТ ДЛЯ БАРБЕРШОПА
        </div>
        <Rise text="Записывает клиентов сам — днём и ночью" at={64} end={92} size={36} color={C.cream} style={{marginTop: 6}} />
      </div>
    </AbsoluteFill>
  );
};