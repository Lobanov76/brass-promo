import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bubble, ChatHeader, Cursor, GlassPanel, Pill} from '../components/Chat';
import {BlurLetters, Rise} from '../components/Type';
import {expoOut, clamp01} from '../lib/anim';
import {C} from '../theme';

// Знакомство: чат в 3D, камера «пролетает» над панелью; /start → приветствие → меню → клик «Записаться».
export const S3Start: React.FC = () => {
  const f = useCurrentFrame();
  const fly = expoOut(clamp01(f / 40));
  const drift = f / 156;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 140, top: 330, width: 760}}>
        <BlurLetters text="Всё —" start={4} end={146} size={118} />
        <BlurLetters text="в Telegram" start={12} end={146} size={118} brass />
        <Rise text="Клиенту ничего не нужно скачивать" at={26} end={146} size={38} color={C.cream} />
        <Rise text="Открыл бота — и уже записывается" at={34} end={146} size={38} />
      </div>
      <GlassPanel
        w={820}
        h={800}
        scale={0.96}
        x={430 + (1 - fly) * 260}
        y={(1 - fly) * 120}
        z={-260 * (1 - fly)}
        rx={34 * (1 - fly) + 6 - drift * 3}
        ry={-34 * (1 - fly) - 14 + drift * 6}
        rz={-6 * (1 - fly)}
      >
        <ChatHeader />
        <div style={{padding: '18px 34px'}}>
          <Bubble at={14} from="user">/start</Bubble>
          <Bubble at={28} from="bot">
            Добро пожаловать в <b style={{color: C.amber}}>Brass</b> 💈
            <br />
            Запишу к мастеру за 30 секунд и отвечу на любой вопрос.
          </Bubble>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 22}}>
            <Pill label="📅 Записаться" at={50} pressAt={118} style={{gridColumn: '1 / span 2'}} size={30} />
            <Pill label="🗓 Мои записи" at={56} />
            <Pill label="💈 Услуги и цены" at={60} />
            <Pill label="✂️ Мастера" at={64} />
            <Pill label="📍 Как нас найти" at={68} />
            <Pill label="💬 Задать вопрос" at={72} style={{gridColumn: '1 / span 2'}} />
          </div>
        </div>
      </GlassPanel>
      <Cursor
        show={[86, 156]}
        path={[
          {f: 86, x: 1720, y: 1000},
          {f: 112, x: 1398, y: 558},
        ]}
        clicks={[118]}
      />
    </AbsoluteFill>
  );
};
