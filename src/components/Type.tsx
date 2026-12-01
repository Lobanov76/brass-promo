import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {backOut, clamp01, expoIn, expoOut, slamSpring} from '../lib/anim';
import {C} from '../theme';

const oswald = loadOswald('normal', {weights: ['500', '600', '700'], subsets: ['cyrillic', 'latin']});
const inter = loadInter('normal', {weights: ['400', '500', '600', '700'], subsets: ['cyrillic', 'latin']});
export const HEAD = oswald.fontFamily;
export const UI = inter.fontFamily;

// Латунная заливка текста с бегущим бликом (huashu t2: «光扫过» — светлая полоса −20°)
export const brassFill = (sheen: number): React.CSSProperties => ({
  backgroundImage: `linear-gradient(110deg, #8A5A2B 0%, #D9B16A 22%, #FFF1D2 ${30 + sheen * 40}%, #E2B76E ${38 + sheen * 40}%, #B97A35 70%, #6E4220 100%)`,
  backgroundSize: '200% 100%',
  backgroundPosition: `${100 - sheen * 100}% 0`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
});

// Буквы влетают по одной: размытие → резкость, подъём, поворот по X (объём), с задержкой.
// Уход — быстрее входа (huashu: 出场比入场快, expoIn).
export const BlurLetters: React.FC<{
  text: string;
  start: number;
  end?: number;
  size: number;
  stagger?: number;
  dur?: number;
  weight?: number;
  color?: string;
  brass?: boolean;
  font?: string;
  spacing?: string;
  style?: React.CSSProperties;
  upper?: boolean;
}> = ({text, start, end = 1e9, size, stagger = 1.6, dur = 16, weight = 700, color = C.paper, brass, font = HEAD, spacing = '-0.01em', style, upper = true}) => {
  const f = useCurrentFrame();
  const chars = [...(upper ? text.toUpperCase() : text)];
  const exitT = clamp01((f - end) / 9);
  const sheen = clamp01((f - start - chars.length * stagger) / 40);
  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.02,
        letterSpacing: spacing,
        whiteSpace: 'pre',
        perspective: 900,
        display: 'block',
        ...style,
      }}
    >
      {chars.map((ch, i) => {
        const t = clamp01((f - start - i * stagger) / dur);
        const e = expoOut(t);
        const x = expoIn(clamp01(exitT * 1.4 - (i / chars.length) * 0.4));
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: Math.min(t * 3, 1) * (1 - x),
              filter: `blur(${(1 - e) * 22 + x * 18}px)`,
              translate: `0 ${(1 - e) * size * 0.45 - x * size * 0.3}px`,
              rotate: `x ${(1 - e) * 75}deg`,
              transformOrigin: '50% 100%',
              ...(brass ? brassFill(sheen) : {color}),
              textShadow: brass ? undefined : '0 10px 40px rgba(0,0,0,0.45)',
            }}
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        );
      })}
    </div>
  );
};

// Удар: слово влетает с 1.7× с пружинным перелётом (huashu y5 «砸»), затем фиксируется.
export const Slam: React.FC<{
  text: string;
  at: number;
  end?: number;
  size: number;
  brass?: boolean;
  color?: string;
  style?: React.CSSProperties;
  rot?: number;
}> = ({text, at, end = 1e9, size, brass, color = C.paper, style, rot = 0}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = slamSpring((f - at) / 30);
  const scale = 1.7 - 0.7 * s;
  const out = expoIn(clamp01((f - end) / 8));
  return (
    <div
      style={{
        fontFamily: HEAD,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: '-0.02em',
        scale: `${scale * (1 - out * 0.4)}`,
        opacity: clamp01((f - at) / 2) * (1 - out),
        filter: `blur(${Math.max(0, (1 - s) * 10) + out * 14}px)`,
        rotate: `${rot * (1 - s)}deg`,
        whiteSpace: 'pre',
        ...(brass ? brassFill(clamp01((f - at - 6) / 30)) : {color}),
        ...style,
      }}
    >
      {text.toUpperCase()}
    </div>
  );
};

// Строка «поднимается из щели» (huashu y5 «槽里升起»): маска по базовой линии.
export const Rise: React.FC<{text: string; at: number; end?: number; size: number; color?: string; weight?: number; font?: string; style?: React.CSSProperties}> = ({
  text,
  at,
  end = 1e9,
  size,
  color = C.dim,
  weight = 500,
  font = UI,
  style,
}) => {
  const f = useCurrentFrame();
  const t = expoOut(clamp01((f - at) / 11));
  const out = expoIn(clamp01((f - end) / 8));
  return (
    <div style={{overflow: 'hidden', lineHeight: 1.25, paddingBottom: 4, ...style}}>
      <div
        style={{
          fontFamily: font,
          fontWeight: weight,
          fontSize: size,
          color,
          translate: `0 ${(1 - t) * 120 - out * 120}%`,
          opacity: 1 - out,
          whiteSpace: 'pre',
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Счётчик с easeOutExpo и моноширинными цифрами (huashu t2: TY.count / tabular)
export const Counter: React.FC<{from: number; to: number; at: number; dur: number; format?: (n: number) => string; style?: React.CSSProperties}> = ({
  from,
  to,
  at,
  dur,
  format = (n) => Math.round(n).toLocaleString('ru-RU'),
  style,
}) => {
  const f = useCurrentFrame();
  const v = from + (to - from) * expoOut(clamp01((f - at) / dur));
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{format(v)}</span>;
};

export const pop = (f: number, at: number, dur = 11) => backOut(clamp01((f - at) / dur), 2.6);
