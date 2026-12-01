import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {GlassPanel} from '../components/Chat';
import {BlurLetters, Counter, HEAD, Rise, UI, brassFill} from '../components/Type';
import {backOut, clamp01, expoIn, expoOut} from '../lib/anim';
import {C} from '../theme';

// Владелец видит всё: уведомления падают стопкой в 3D (с тенями), затем — расписание и выручка.
const Notice: React.FC<{f: number; at: number; i: number; icon: string; title: string; body: string; leaveAt: number}> = ({f, at, i, icon, title, body, leaveAt}) => {
  const t = clamp01((f - at) / 16);
  const e = expoOut(t);
  const b = backOut(t, 1.2);
  const out = expoIn(clamp01((f - leaveAt - i * 2) / 10));
  if (t <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 380 + i * 150,
        width: 980,
        marginLeft: -490,
        transform: `perspective(1600px) translate3d(${out * (i % 2 ? 900 : -900)}px, ${(1 - b) * -260}px, ${(1 - e) * 300 - i * 30}px) rotateX(${(1 - e) * 55 + 12}deg) rotateZ(${(1 - e) * (i % 2 ? 6 : -6)}deg)`,
        opacity: Math.min(1, t * 2) * (1 - out),
        padding: '26px 34px',
        borderRadius: 30,
        display: 'flex',
        gap: 24,
        alignItems: 'center',
        fontFamily: UI,
        background: 'linear-gradient(160deg, rgba(74,42,26,0.96), rgba(30,17,11,0.97))',
        boxShadow: '0 50px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,231,194,0.22), inset 0 0 0 1px rgba(194,168,120,0.25)',
      }}
    >
      <div style={{fontSize: 54}}>{icon}</div>
      <div>
        <div style={{fontSize: 30, color: C.amber, fontWeight: 700}}>{title}</div>
        <div style={{fontSize: 28, color: C.paper, marginTop: 6}}>{body}</div>
      </div>
    </div>
  );
};

const ROWS = [
  ['10:00', 'Тимур', 'Стрижка + борода', '220 000'],
  ['12:30', 'Азиз', 'Фейд', '170 000'],
  ['14:00', 'Даниил', 'Детская стрижка', '100 000'],
  ['16:00', 'Азиз', 'Мужская стрижка', '150 000'],
  ['18:00', 'Азиз', 'Фейд', '170 000'],
  ['19:00', 'Тимур', 'Королевское бритьё', '130 000'],
];

export const S6Admin: React.FC = () => {
  const f = useCurrentFrame();
  const sched = expoOut(clamp01((f - 84) / 18));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center'}}>
        <BlurLetters text="Владелец видит всё" start={2} end={80} size={110} />
        <Rise text="Каждая запись, вопрос и отзыв — сразу в Telegram" at={14} end={80} size={36} color={C.cream} style={{textAlign: 'center'}} />
      </div>
      <Notice f={f} at={18} i={0} icon="🆕" title="Новая запись" body="Фейд · мастер Азиз · завтра 18:00" leaveAt={76} />
      <Notice f={f} at={31} i={1} icon="🙋" title="Вопрос для администратора" body="«Нас 5 человек, хотим подстричься перед свадьбой»" leaveAt={76} />
      <Notice f={f} at={44} i={2} icon="⭐" title="Новый отзыв · 5/5" body="«Лучший фейд в Ташкенте, спасибо Азизу!»" leaveAt={76} />

      {f > 80 && (
        <>
          <div style={{position: 'absolute', left: 140, top: 300, opacity: sched}}>
            <BlurLetters text="/today" start={86} size={120} brass upper={false} />
            <Rise text="Расписание и выручка" at={94} size={40} color={C.cream} />
            <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 130, marginTop: 30, ...brassFill(clamp01((f - 110) / 30))}}>
              <Counter from={0} to={940000} at={100} dur={34} />
            </div>
            <Rise text="сум ожидаемой выручки за день" at={108} size={34} />
          </div>
          <GlassPanel w={820} h={700} x={400} y={20} rx={10} ry={-16 + (f - 80) * 0.06} scale={0.9 + 0.1 * sched} radius={36}>
            <div style={{padding: '34px 40px', fontFamily: UI}}>
              <div style={{fontSize: 34, color: C.paper, fontWeight: 700, marginBottom: 20}}>📋 Записи на завтра — 6</div>
              {ROWS.map((r, k) => {
                const t = expoOut(clamp01((f - 92 - k * 3) / 12));
                return (
                  <div
                    key={k}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '110px 140px 1fr 150px',
                      gap: 10,
                      fontSize: 27,
                      padding: '17px 0',
                      borderBottom: '1px solid rgba(194,168,120,0.14)',
                      color: C.paper,
                      opacity: t,
                      translate: `${(1 - t) * 80}px 0`,
                    }}
                  >
                    <b style={{color: C.amber}}>{r[0]}</b>
                    <span>{r[1]}</span>
                    <span style={{color: C.dim}}>{r[2]}</span>
                    <span style={{textAlign: 'right'}}>{r[3]}</span>
                  </div>
                );
              })}
            </div>
          </GlassPanel>
        </>
      )}
    </AbsoluteFill>
  );
};
