import React from 'react';
import {useCurrentFrame} from 'remotion';
import {backOut, clamp01, expoOut, quintOut} from '../lib/anim';
import {C} from '../theme';
import {UI} from './Type';

// Интерфейс Telegram-чата, нарисованный кодом, в фирменной тёплой гамме.

export const appear = (f: number, at: number, dur = 12) => {
  const t = clamp01((f - at) / dur);
  return {t, e: quintOut(t), b: backOut(t, 1.4)};
};

// Стеклянная панель в 3D-перспективе с подсветкой края и глубокой тенью (huashu t2: glass card).
export const GlassPanel: React.FC<{
  w: number;
  h: number;
  rx?: number;
  ry?: number;
  rz?: number;
  x?: number;
  y?: number;
  z?: number;
  scale?: number;
  children?: React.ReactNode;
  glow?: number;
  radius?: number;
  style?: React.CSSProperties;
}> = ({w, h, rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0, scale = 1, children, glow = 1, radius = 44, style}) => (
  <div style={{position: 'absolute', left: '50%', top: '50%', perspective: 2200, perspectiveOrigin: '50% 40%'}}>
    <div
      style={{
        position: 'absolute',
        width: w,
        height: h,
        left: -w / 2,
        top: -h / 2,
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
        transformStyle: 'preserve-3d',
        borderRadius: radius,
        background: 'linear-gradient(160deg, rgba(58,33,23,0.92) 0%, rgba(26,15,10,0.94) 55%, rgba(18,10,7,0.96) 100%)',
        boxShadow: `0 80px 160px rgba(0,0,0,0.65), 0 30px 60px rgba(0,0,0,0.45), 0 0 ${180 * glow}px rgba(217,107,39,${0.28 * glow}), inset 0 1px 0 rgba(255,231,194,0.25), inset 0 0 0 1px rgba(194,168,120,0.22)`,
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* верхний световой «прожилок» стекла */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(255,236,205,0.10) 0%, rgba(255,236,205,0) 22%)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  </div>
);

export const ScissorsGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFE3A8" />
        <stop offset="0.5" stopColor="#D9B16A" />
        <stop offset="1" stopColor="#8A5A2B" />
      </linearGradient>
    </defs>
    <circle cx="18" cy="46" r="8" fill="none" stroke="url(#bg)" strokeWidth="4" />
    <circle cx="46" cy="46" r="8" fill="none" stroke="url(#bg)" strokeWidth="4" />
    <path d="M22 40 L50 8 M42 40 L14 8" stroke="url(#bg)" strokeWidth="4.5" strokeLinecap="round" />
  </svg>
);

export const ChatHeader: React.FC<{sub?: string}> = ({sub = 'бот · онлайн'}) => (
  <div
    style={{
      height: 104,
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      padding: '0 36px',
      borderBottom: '1px solid rgba(194,168,120,0.16)',
      background: 'rgba(14,8,6,0.35)',
    }}
  >
    <div
      style={{
        width: 64,
        height: 64,
        borderRadius: 32,
        background: 'radial-gradient(circle at 35% 30%, #4A2A1A, #1A0F0A)',
        display: 'grid',
        placeItems: 'center',
        boxShadow: 'inset 0 0 0 2px rgba(217,177,106,0.5)',
      }}
    >
      <ScissorsGlyph size={40} />
    </div>
    <div style={{fontFamily: UI}}>
      <div style={{color: C.paper, fontSize: 30, fontWeight: 700}}>Brass Barbershop</div>
      <div style={{color: C.rust, fontSize: 22, fontWeight: 500}}>{sub}</div>
    </div>
  </div>
);

// Сообщение: вход снизу с пружиной + размытие → резкость
export const Bubble: React.FC<{
  at: number;
  from: 'user' | 'bot';
  children: React.ReactNode;
  maxW?: number;
  style?: React.CSSProperties;
}> = ({at, from, children, maxW = 620, style}) => {
  const f = useCurrentFrame();
  const {t, e, b} = appear(f, at, 13);
  if (t <= 0) return null;
  const user = from === 'user';
  return (
    <div style={{display: 'flex', justifyContent: user ? 'flex-end' : 'flex-start', margin: '10px 0'}}>
      <div
        style={{
          maxWidth: maxW,
          padding: '20px 26px',
          borderRadius: 28,
          borderBottomRightRadius: user ? 8 : 28,
          borderBottomLeftRadius: user ? 28 : 8,
          fontFamily: UI,
          fontSize: 27,
          lineHeight: 1.38,
          color: user ? '#1A0F0A' : C.paper,
          fontWeight: user ? 600 : 400,
          background: user
            ? 'linear-gradient(135deg, #FFC66B 0%, #D96B27 100%)'
            : 'linear-gradient(160deg, rgba(74,42,26,0.95), rgba(44,25,16,0.95))',
          boxShadow: user
            ? '0 14px 40px rgba(217,107,39,0.45), inset 0 1px 0 rgba(255,255,255,0.4)'
            : '0 14px 36px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(194,168,120,0.18)',
          opacity: Math.min(1, t * 2.2),
          translate: `0 ${(1 - e) * 60}px`,
          scale: `${0.82 + 0.18 * b}`,
          transformOrigin: user ? '100% 100%' : '0% 100%',
          filter: `blur(${(1 - e) * 10}px)`,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Текст, печатающийся по буквам (≈26 зн/с — huashu y5 «打字»)
export const Typed: React.FC<{text: string; at: number; cps?: number; caret?: boolean}> = ({text, at, cps = 34, caret = true}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - at) / 30) * cps));
  const done = n >= text.length;
  return (
    <span>
      {text.slice(0, n)}
      {caret && !done && f >= at && <span style={{opacity: Math.floor(f / 8) % 2 ? 1 : 0.2, color: C.rust}}>▍</span>}
    </span>
  );
};

export const TypingDots: React.FC<{at: number; until: number}> = ({at, until}) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return (
    <div style={{display: 'flex', margin: '10px 0'}}>
      <div style={{padding: '22px 28px', borderRadius: 28, borderBottomLeftRadius: 8, background: 'rgba(74,42,26,0.95)', display: 'flex', gap: 10}}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 14,
              height: 14,
              borderRadius: 7,
              background: C.gold,
              opacity: 0.35 + 0.65 * Math.max(0, Math.sin((f - at) / 4 - i * 0.9)),
              translate: `0 ${-6 * Math.max(0, Math.sin((f - at) / 4 - i * 0.9))}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// Кнопка-«таблетка» (inline-кнопка бота): появление, нажатие (сжатие + вспышка)
export const Pill: React.FC<{
  label: React.ReactNode;
  at: number;
  pressAt?: number;
  active?: boolean;
  style?: React.CSSProperties;
  size?: number;
  dim?: boolean;
}> = ({label, at, pressAt, active, style, size = 26, dim}) => {
  const f = useCurrentFrame();
  const {t, e, b} = appear(f, at, 12);
  const pressed = pressAt !== undefined && f >= pressAt;
  const pt = pressAt !== undefined ? clamp01((f - pressAt) / 8) : 0;
  const squash = pressAt !== undefined && f >= pressAt ? 1 - 0.08 * Math.sin(Math.min(pt, 1) * Math.PI) : 1;
  const on = active || pressed;
  return (
    <div
      style={{
        fontFamily: UI,
        fontSize: size,
        fontWeight: 600,
        color: on ? '#1A0F0A' : C.paper,
        padding: `${size * 0.62}px ${size * 1.05}px`,
        borderRadius: 999,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        background: on ? 'linear-gradient(135deg, #FFD28A, #D96B27)' : 'linear-gradient(160deg, rgba(90,52,32,0.9), rgba(44,25,16,0.92))',
        boxShadow: on
          ? `0 0 ${50 + 40 * (1 - pt)}px rgba(255,182,39,0.65), inset 0 1px 0 rgba(255,255,255,0.5)`
          : 'inset 0 0 0 1.5px rgba(194,168,120,0.38), 0 10px 26px rgba(0,0,0,0.35)',
        opacity: Math.min(1, t * 2) * (dim ? 0.35 : 1),
        scale: `${(0.7 + 0.3 * b) * squash}`,
        translate: `0 ${(1 - e) * 30}px`,
        filter: `blur(${(1 - e) * 8}px)`,
        ...style,
      }}
    >
      {label}
    </div>
  );
};

// Курсор с плавной траекторией и «кольцом» клика
export const Cursor: React.FC<{path: {f: number; x: number; y: number}[]; clicks?: number[]; show?: [number, number]}> = ({path, clicks = [], show}) => {
  const f = useCurrentFrame();
  if (show && (f < show[0] || f > show[1])) return null;
  let x = path[0].x;
  let y = path[0].y;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (f >= a.f && f <= b.f) {
      const t = expoOut((f - a.f) / Math.max(1, b.f - a.f));
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
    } else if (f > b.f) {
      x = b.x;
      y = b.y;
    }
  }
  const lastClick = clicks.filter((c) => c <= f).pop();
  const ct = lastClick !== undefined ? clamp01((f - lastClick) / 14) : 1;
  const press = lastClick !== undefined && f - lastClick < 5 ? 0.85 : 1;
  const fadeIn = show ? clamp01((f - show[0]) / 8) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, pointerEvents: 'none', opacity: fadeIn, zIndex: 50}}>
      {ct < 1 && (
        <div
          style={{
            position: 'absolute',
            left: -40 * (0.4 + ct),
            top: -40 * (0.4 + ct),
            width: 80 * (0.4 + ct),
            height: 80 * (0.4 + ct),
            borderRadius: '50%',
            border: `3px solid rgba(255,214,150,${1 - ct})`,
            boxShadow: `0 0 30px rgba(255,182,39,${0.8 * (1 - ct)})`,
          }}
        />
      )}
      <svg width="46" height="46" viewBox="0 0 24 24" style={{scale: `${press}`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.6))', translate: '-6px -4px'}}>
        <path d="M4 2 L4 20 L9 15.5 L12.5 22.5 L15.5 21 L12 14 L19 14 Z" fill="#F4EDE0" stroke="#1A0F0A" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
