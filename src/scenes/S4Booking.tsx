import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ChatHeader, Cursor, GlassPanel, Pill, appear} from '../components/Chat';
import {BlurLetters, HEAD, Rise, Slam, UI, brassFill} from '../components/Type';
import {backOut, clamp01, expoIn, expoInOut, expoOut} from '../lib/anim';
import {BAR, C} from '../theme';

// Запись в 4 шага, каждый шаг = 1 такт. Содержимое панели «уезжает» влево (push) с размытием,
// между шагами одна «таблетка» распадается на несколько (как в рефе Opal: 1 → 3).

const Step: React.FC<{i: number; f: number; children: React.ReactNode}> = ({i, f, children}) => {
  const start = i * BAR;
  const tin = expoOut(clamp01((f - start) / 12));
  const tout = expoInOut(clamp01((f - (start + BAR - 6)) / 10));
  if (f < start - 2 || (i < 3 && f > start + BAR + 6)) return null;
  return (
    <div
      style={{
        position: 'absolute',
        inset: '104px 0 0 0',
        padding: '26px 38px',
        translate: `${(1 - tin) * 520 - (i < 3 ? tout : 0) * 620}px 0`,
        opacity: Math.min(1, tin * 1.5) * (1 - (i < 3 ? tout : 0)),
        filter: `blur(${(1 - tin) * 14 + (i < 3 ? tout : 0) * 16}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{n: number; text: string}> = ({n, text}) => (
  <div style={{fontFamily: UI, display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 22}}>
    <span style={{fontFamily: HEAD, fontSize: 30, color: C.rust, letterSpacing: '0.12em'}}>ШАГ {n}/4</span>
    <span style={{fontSize: 34, color: C.paper, fontWeight: 700}}>{text}</span>
  </div>
);

const Service: React.FC<{name: string; price: string; at: number; press?: number}> = ({name, price, at, press}) => (
  <Pill
    at={at}
    pressAt={press}
    size={28}
    style={{display: 'flex', justifyContent: 'space-between', borderRadius: 24, marginBottom: 14}}
    label={
      <>
        <span>{name}</span>
        <span style={{opacity: 0.75}}>{price}</span>
      </>
    }
  />
);

const Master: React.FC<{name: string; note: string; at: number; f: number; idx: number; press?: number}> = ({name, note, at, f, idx, press}) => {
  // «распад» из центральной таблетки: карточки разлетаются из одной точки
  const t = backOut(clamp01((f - at) / 14), 1.3);
  const sx = [-1, 0, 1][idx] * 250;
  const pressed = press !== undefined && f >= press;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 150,
        width: 230,
        marginLeft: -115,
        translate: `${sx * t}px ${(1 - t) * -40}px`,
        scale: `${0.4 + 0.6 * Math.min(1, t)}`,
        opacity: clamp01((f - at) / 5),
        textAlign: 'center',
        fontFamily: UI,
      }}
    >
      <div
        style={{
          width: 150,
          height: 150,
          margin: '0 auto 14px',
          borderRadius: 75,
          display: 'grid',
          placeItems: 'center',
          fontFamily: HEAD,
          fontSize: 68,
          color: pressed ? '#1A0F0A' : C.paper,
          background: pressed ? 'linear-gradient(135deg,#FFD28A,#D96B27)' : 'radial-gradient(circle at 35% 30%, #5A3420, #24150F)',
          boxShadow: pressed ? '0 0 70px rgba(255,182,39,0.7)' : 'inset 0 0 0 2px rgba(194,168,120,0.45), 0 18px 40px rgba(0,0,0,0.5)',
        }}
      >
        {name[0]}
      </div>
      <div style={{color: C.paper, fontSize: 30, fontWeight: 700}}>{name}</div>
      <div style={{color: C.dim, fontSize: 21, marginTop: 4}}>{note}</div>
    </div>
  );
};

const TIMES = ['10:00', '11:00', '12:30', '14:00', '15:30', '16:00', '17:00', '18:00', '19:00', '20:00'];
const BUSY = new Set(['11:00', '14:00', '17:00', '19:00']);

export const S4Booking: React.FC = () => {
  const f = useCurrentFrame();
  const big = (n: string, at: number) => {
    const t = expoOut(clamp01((f - at) / 16));
    const o = expoIn(clamp01((f - at - BAR + 8) / 8));
    return (
      <div
        style={{
          position: 'absolute',
          right: 110,
          top: 120,
          fontFamily: HEAD,
          fontWeight: 700,
          fontSize: 520,
          lineHeight: 1,
          opacity: 0.16 * t * (1 - o),
          scale: `${1.35 - 0.35 * t}`,
          translate: `${-f * 0.4}px 0`,
          color: C.deepTeal,
        }}
      >
        {n}
      </div>
    );
  };
  const panelRy = 16 - (f / 208) * 10;
  return (
    <AbsoluteFill>
      {big('01', 0)}
      {big('02', BAR)}
      {big('03', BAR * 2)}
      <div style={{position: 'absolute', right: 150, top: 640, width: 640, textAlign: 'right'}}>
        <BlurLetters text="Запись" start={2} end={150} size={120} color={C.deepTeal} />
        <BlurLetters text="в 4 касания" start={10} end={150} size={120} color={C.orange} />
      </div>
      <GlassPanel w={860} h={880} x={-390} y={0} rx={5} ry={panelRy} rz={0} scale={0.94}>
        <ChatHeader sub="запись онлайн" />
        <Step i={0} f={f}>
          <Label n={1} text="Выберите услугу" />
          <Service name="Мужская стрижка" price="150 000" at={4} />
          <Service name="Фейд / андеркат" price="170 000" at={8} press={36} />
          <Service name="Стрижка + борода" price="220 000" at={12} />
          <Service name="Королевское бритьё" price="130 000" at={16} />
          <Service name="Детская стрижка" price="100 000" at={20} />
        </Step>
        <Step i={1} f={f}>
          <Label n={2} text="Кто вас подстрижёт?" />
          <div style={{position: 'relative', height: 520}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center'}}>
              <Pill label="Фейд · 170 000 сум" at={BAR} active size={26} />
            </div>
            <Master name="Азиз" note="топ-барбер, фейды" at={BAR + 10} f={f} idx={0} press={BAR + 38} />
            <Master name="Тимур" note="классика, бороды" at={BAR + 13} f={f} idx={1} />
            <Master name="Даниил" note="креатив, дети" at={BAR + 16} f={f} idx={2} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center'}}>
              <Pill label="⚡ Любой свободный мастер" at={BAR + 22} size={24} />
            </div>
          </div>
        </Step>
        <Step i={2} f={f}>
          <Label n={3} text="Когда удобно?" />
          <div style={{display: 'flex', gap: 12, marginBottom: 26}}>
            <Pill label="Сегодня" at={BAR * 2 + 2} size={24} />
            <Pill label="Завтра" at={BAR * 2 + 5} size={24} pressAt={BAR * 2 + 16} />
            <Pill label="Чт 03.12" at={BAR * 2 + 8} size={24} />
            <Pill label="Пт 04.12" at={BAR * 2 + 11} size={24} />
          </div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12}}>
            {TIMES.map((t, k) => (
              <Pill
                key={t}
                label={BUSY.has(t) ? <s>{t}</s> : t}
                at={BAR * 2 + 20 + k * 1.5}
                size={24}
                dim={BUSY.has(t)}
                pressAt={t === '18:00' ? BAR * 2 + 44 : undefined}
              />
            ))}
          </div>
          <div style={{fontFamily: UI, fontSize: 22, color: C.dim, marginTop: 22}}>Занятое время скрыто — двойных записей не бывает</div>
        </Step>
        <Step i={3} f={f}>
          <Success f={f} at={BAR * 3} />
        </Step>
      </GlassPanel>
      <Cursor
        show={[14, BAR * 3 - 2]}
        path={[
          {f: 14, x: 1300, y: 980},
          {f: 32, x: 448, y: 398},
          {f: 40, x: 448, y: 398},
          {f: BAR + 28, x: 316, y: 499},
          {f: BAR + 42, x: 316, y: 499},
          {f: BAR * 2 + 10, x: 408, y: 309},
          {f: BAR * 2 + 20, x: 408, y: 309},
          {f: BAR * 2 + 38, x: 571, y: 466},
        ]}
        clicks={[36, BAR + 38, BAR * 2 + 16, BAR * 2 + 44]}
      />
      <div style={{position: 'absolute', right: 150, top: 250, textAlign: 'right'}}>
        <Slam text="30 секунд" at={BAR * 3 + 14} size={150} color={C.orange} />
        <Rise text="от «Старт» до подтверждённой записи" at={BAR * 3 + 22} size={34} color={C.deepTeal} weight={600} style={{textAlign: 'right'}} />
      </div>
    </AbsoluteFill>
  );
};

const Success: React.FC<{f: number; at: number}> = ({f, at}) => {
  const {e, b} = appear(f, at + 2, 14);
  const check = clamp01((f - at - 8) / 12);
  const rows = [
    ['💈', 'Фейд / андеркат'],
    ['✂️', 'Мастер Азиз'],
    ['🗓', 'Завтра, 18:00'],
    ['📍', 'Шота Руставели, 12'],
  ];
  return (
    <div style={{textAlign: 'center', fontFamily: UI}}>
      <div style={{position: 'relative', width: 190, height: 190, margin: '10px auto 18px', scale: `${0.5 + 0.5 * b}`}}>
        {Array.from({length: 18}).map((_, k) => {
          const a = (k / 18) * Math.PI * 2;
          const t = expoOut(clamp01((f - at - 10) / 22));
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: 95 + Math.cos(a) * (60 + t * 170) - 5,
                top: 95 + Math.sin(a) * (60 + t * 170) - 5,
                width: 10,
                height: 10,
                borderRadius: 5,
                background: k % 2 ? C.amber : C.gold,
                opacity: (1 - t) * clamp01((f - at - 10) / 2),
                boxShadow: '0 0 12px rgba(255,182,39,0.9)',
              }}
            />
          );
        })}
        <svg width="190" height="190" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="url(#gg)" />
          <defs>
            <radialGradient id="gg" cx="0.35" cy="0.3">
              <stop offset="0" stopColor="#FFD28A" />
              <stop offset="1" stopColor="#D96B27" />
            </radialGradient>
          </defs>
          <path d="M30 51 L44 65 L71 36" fill="none" stroke="#1A0F0A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset={70 * (1 - check)} />
        </svg>
      </div>
      <div style={{fontFamily: HEAD, fontSize: 76, fontWeight: 700, opacity: e, translate: `0 ${(1 - e) * 30}px`, ...brassFill(clamp01((f - at - 10) / 30))}}>
        ВЫ ЗАПИСАНЫ
      </div>
      <div style={{marginTop: 22, display: 'inline-block', textAlign: 'left'}}>
        {rows.map(([i, t], k) => {
          const r = expoOut(clamp01((f - at - 14 - k * 3) / 10));
          return (
            <div key={k} style={{fontSize: 30, color: C.paper, margin: '10px 0', opacity: r, translate: `${(1 - r) * 40}px 0`}}>
              <span style={{marginRight: 16}}>{i}</span>
              {t}
            </div>
          );
        })}
      </div>
    </div>
  );
};
