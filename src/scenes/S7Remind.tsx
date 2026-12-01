import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Pill, ScissorsGlyph} from '../components/Chat';
import {BlurLetters, Rise, UI} from '../components/Type';
import {backOut, clamp01, expoIn, expoOut} from '../lib/anim';
import {BEAT, C} from '../theme';

// Напоминание падает баннером сверху (как пуш на телефоне), потом — оценка звёздами на каждую долю.
export const S7Remind: React.FC = () => {
  const f = useCurrentFrame();
  const drop = backOut(clamp01((f - 4) / 16), 1.1);
  const lift = expoIn(clamp01((f - 50) / 10));
  const rate = expoOut(clamp01((f - 54) / 14));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', right: 130, top: 330, width: 760, textAlign: 'right'}}>
        <BlurLetters text="Напомнит" start={2} end={50} size={120} />
        <BlurLetters text="о визите" start={10} end={50} size={120} brass />
        <Rise text="за сутки и за 2 часа — меньше неявок" at={20} end={50} size={36} color={C.cream} style={{textAlign: 'right'}} />
        <div style={{position: 'absolute', top: 0, right: 0}}>
          <BlurLetters text="Спросит" start={56} size={120} />
          <BlurLetters text="отзыв" start={62} size={120} brass />
          <Rise text="плохая оценка — сразу владельцу" at={70} size={36} color={C.cream} style={{textAlign: 'right'}} />
        </div>
      </div>

      {/* пуш-уведомление */}
      <div
        style={{
          position: 'absolute',
          left: 150,
          top: 260,
          width: 860,
          transform: `perspective(1600px) translate3d(0, ${(1 - drop) * -500 - lift * 600}px, 0) rotateX(${(1 - Math.min(drop, 1)) * 40 + 8}deg) rotateY(14deg)`,
          opacity: clamp01((f - 4) / 6) * (1 - lift),
          borderRadius: 40,
          padding: 34,
          fontFamily: UI,
          background: 'linear-gradient(160deg, rgba(74,42,26,0.97), rgba(26,15,10,0.97))',
          boxShadow: '0 60px 120px rgba(0,0,0,0.6), 0 0 120px rgba(217,107,39,0.3), inset 0 0 0 1px rgba(194,168,120,0.3)',
        }}
      >
        <div style={{display: 'flex', gap: 18, alignItems: 'center', color: C.dim, fontSize: 24}}>
          <div style={{width: 52, height: 52, borderRadius: 14, background: '#2A1810', display: 'grid', placeItems: 'center'}}>
            <ScissorsGlyph size={34} />
          </div>
          Brass Barbershop · сейчас
        </div>
        <div style={{color: C.paper, fontSize: 36, fontWeight: 700, marginTop: 18}}>⏰ Завтра ждём вас в Brass</div>
        <div style={{color: C.cream, fontSize: 30, marginTop: 8}}>Фейд · мастер Азиз · 18:00</div>
        <div style={{display: 'flex', gap: 16, marginTop: 24}}>
          <Pill label="✅ Приду" at={18} pressAt={38} size={26} />
          <Pill label="❌ Отменить" at={21} size={26} />
        </div>
      </div>

      {/* оценка визита */}
      {f > 50 && (
        <div
          style={{
            position: 'absolute',
            left: 150,
            top: 300,
            width: 860,
            padding: 40,
            borderRadius: 40,
            fontFamily: UI,
            transform: `perspective(1600px) translate3d(0, ${(1 - rate) * 300}px, 0) rotateX(${(1 - rate) * -35 + 6}deg) rotateY(12deg)`,
            opacity: rate,
            background: 'linear-gradient(160deg, rgba(74,42,26,0.97), rgba(26,15,10,0.97))',
            boxShadow: '0 60px 120px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(194,168,120,0.3)',
          }}
        >
          <div style={{color: C.paper, fontSize: 36, fontWeight: 700}}>Как вам визит к Азизу?</div>
          <div style={{display: 'flex', gap: 22, marginTop: 28}}>
            {[0, 1, 2, 3, 4].map((k) => {
              const at = 60 + k * (BEAT / 2);
              const s = backOut(clamp01((f - at) / 9), 3);
              const lit = f >= at;
              return (
                <svg key={k} width="110" height="110" viewBox="0 0 24 24" style={{scale: `${lit ? 0.7 + 0.3 * s : 0.7}`, filter: lit ? 'drop-shadow(0 0 18px rgba(255,182,39,0.85))' : 'none'}}>
                  <path
                    d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z"
                    fill={lit ? 'url(#st)' : 'rgba(194,168,120,0.18)'}
                    stroke="rgba(194,168,120,0.5)"
                    strokeWidth="0.6"
                  />
                  <defs>
                    <linearGradient id="st" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#FFE3A8" />
                      <stop offset="1" stopColor="#D96B27" />
                    </linearGradient>
                  </defs>
                </svg>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
