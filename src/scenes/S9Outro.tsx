import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bands} from '../components/Shell';
import {HEAD, Rise, UI, brassFill} from '../components/Type';
import {backOut, clamp01, expoOut, slamSpring} from '../lib/anim';
import {BEAT, C} from '../theme';

// Финал без 3D-объектов: цветная шторка → BRASS по буквам на долю → латунное кольцо-эмблема
// прорисовывается и медленно вращается → кнопка «попробуйте бота» → контакт автора.
const Ring: React.FC<{f: number}> = ({f}) => {
  const draw = expoOut(clamp01((f - 10) / 36));
  const L = 2 * Math.PI * 330;
  return (
    <svg width="900" height="900" viewBox="-450 -450 900 900" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -450, marginTop: -500, rotate: `${f * 0.25}deg`}}>
      <defs>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE3A8" />
          <stop offset="0.5" stopColor="#D9B16A" />
          <stop offset="1" stopColor="#8A5A2B" />
        </linearGradient>
      </defs>
      <circle r="330" fill="none" stroke="url(#ring)" strokeWidth="3" strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
      <circle r="352" fill="none" stroke="rgba(252,202,70,0.35)" strokeWidth="1.5" strokeDasharray="4 14" opacity={draw} />
      {Array.from({length: 4}).map((_, k) => {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
        return <circle key={k} cx={Math.cos(a) * 330} cy={Math.sin(a) * 330} r={7} fill={k % 2 ? C.orange : C.petrol} opacity={draw} />;
      })}
    </svg>
  );
};

export const S9Outro: React.FC = () => {
  const f = useCurrentFrame();
  const cta = expoOut(clamp01((f - 44) / 12));
  const fade = clamp01((f - 126) / 16);
  return (
    <AbsoluteFill>
      <Ring f={f} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
        <div style={{display: 'flex'}}>
          {'BRASS'.split('').map((ch, i) => {
            const at = 14 + i * (BEAT / 2);
            const s = slamSpring((f - at) / 30);
            return (
              <span
                key={i}
                style={{
                  fontFamily: HEAD,
                  fontWeight: 700,
                  fontSize: 230,
                  lineHeight: 1,
                  display: 'inline-block',
                  margin: '0 4px',
                  opacity: clamp01((f - at) / 2),
                  scale: `${f < at ? 0 : 1.7 - 0.7 * s}`,
                  filter: `blur(${Math.max(0, 1 - s) * 10}px) drop-shadow(0 24px 40px rgba(0,0,0,0.55))`,
                  ...brassFill(clamp01((f - at - 6) / 40)),
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{fontFamily: HEAD, fontSize: 38, letterSpacing: `${0.9 - 0.3 * expoOut(clamp01((f - 34) / 20))}em`, color: C.golden, opacity: clamp01((f - 34) / 10), marginTop: 4}}>
          BARBERSHOP · TASHKENT
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', bottom: 150, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        <div
          style={{
            fontFamily: UI,
            fontSize: 38,
            fontWeight: 700,
            color: '#10202A',
            padding: '22px 44px',
            borderRadius: 999,
            background: `linear-gradient(135deg, ${C.golden}, ${C.orange})`,
            boxShadow: '0 0 80px rgba(254,127,45,0.5), inset 0 1px 0 rgba(255,255,255,0.5)',
            opacity: cta,
            scale: `${0.7 + 0.3 * backOut(clamp01((f - 44) / 12), 2)}`,
          }}
        >
          Попробуйте сами: @brass_barber_demo_bot
        </div>
        <Rise text="Хотите такого бота для своего бизнеса?  →  @winzui" at={70} size={36} color={C.paper} weight={600} style={{textAlign: 'center'}} />
      </div>
      <Bands at={0} dur={16} colors={[C.golden, C.orange, C.deepTeal]} />
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
