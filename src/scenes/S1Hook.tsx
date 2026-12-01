import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BlurLetters, Counter, HEAD, Rise, Slam, UI} from '../components/Type';
import {backOut, clamp01, expoIn, slamSpring} from '../lib/anim';
import {C} from '../theme';

// Хук до дропа (0–6.3 с): деньги, которые барбершоп теряет.
// День: −850 000 сум (5 клиентов × ~170 000) → месяц: × 30 дней = −25 500 000 сум →
// клиенты уходят к конкурентам → ножницы (оверлей в Video.tsx) режут кадр ровно на дропе.

export const MONEY_DAY: [number, number] = [12, 28]; // старт и длительность счёта (для звука)
export const MONEY_MONTH: [number, number] = [68, 24];

const Money: React.FC<{f: number}> = ({f}) => {
  const inT = slamSpring((f - 12) / 30);
  const monthT = clamp01((f - 66) / 1);
  const out = expoIn(clamp01((f - 128) / 9));
  if (f < 12) return null;
  return (
    <div style={{textAlign: 'center', opacity: 1 - out, filter: `blur(${out * 12}px)`, translate: `0 ${-out * 60}px`}}>
      <div
        style={{
          fontFamily: HEAD,
          fontWeight: 700,
          fontSize: 250,
          lineHeight: 1,
          letterSpacing: '-0.02em',
          color: C.golden,
          scale: `${1.25 - 0.25 * inT}`,
          textShadow: '0 0 80px rgba(254,127,45,0.55), 0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        −{monthT < 1 ? (
          <Counter from={0} to={850000} at={MONEY_DAY[0]} dur={MONEY_DAY[1]} />
        ) : (
          <Counter from={850000} to={25500000} at={MONEY_MONTH[0]} dur={MONEY_MONTH[1]} />
        )}
        <span style={{fontSize: 110, marginLeft: 24, color: C.orange}}>СУМ</span>
      </div>
    </div>
  );
};

const People: React.FC<{f: number}> = ({f}) => (
  <div style={{display: 'flex', gap: 34, justifyContent: 'center', marginTop: 40}}>
    {[0, 1, 2, 3, 4].map((k) => {
      const inT = backOut(clamp01((f - 136 - k * 2) / 10), 2);
      const leave = expoIn(clamp01((f - 157 - k * 2) / 8));
      return (
        <svg
          key={k}
          width="96"
          height="120"
          viewBox="0 0 24 30"
          style={{
            opacity: clamp01((f - 136 - k * 2) / 4) * (1 - leave),
            scale: `${inT}`,
            translate: `${leave * 700}px ${-leave * 40}px`,
            filter: `blur(${leave * 8}px) drop-shadow(0 10px 20px rgba(0,0,0,0.4))`,
          }}
        >
          <circle cx="12" cy="8" r="6" fill={C.paper} />
          <path d="M1 29 C1 19 6 15.5 12 15.5 C18 15.5 23 19 23 29 Z" fill={k === 2 ? C.orange : C.petrol} stroke={C.paper} strokeWidth="1" />
        </svg>
      );
    })}
  </div>
);

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {/* Хук — три состояния, без мелких подписей: день → ×30 = месяц → клиенты уходят */}
      <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center'}}>
        <Rise text="КАЖДЫЙ ДЕНЬ ВЫ ТЕРЯЕТЕ" at={2} end={60} size={68} color={C.paper} font={HEAD} weight={600} style={{textAlign: 'center', letterSpacing: '0.06em'}} />
      </div>
      {f >= 62 && f < 138 && (
        <div style={{position: 'absolute', top: 222, width: '100%', display: 'flex', justifyContent: 'center'}}>
          <Slam text="× 30 ДНЕЙ =" at={62} end={128} size={84} color={C.orange} />
        </div>
      )}
      <div style={{position: 'absolute', top: 360, width: '100%'}}>
        <Money f={f} />
      </div>
      {/* текст держится до щелчка: на дропе кадр разрезается и половины с текстом улетают */}
      <div style={{position: 'absolute', top: 140, width: '100%', textAlign: 'center'}}>
        <BlurLetters text="А клиенты уходят" start={132} size={112} style={{textAlign: 'center'}} />
        <BlurLetters text="к конкурентам" start={137} size={112} color={C.orange} style={{textAlign: 'center'}} />
        <People f={f} />
      </div>
    </AbsoluteFill>
  );
};

export const HOOK_UI = UI;
