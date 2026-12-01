import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bands} from '../components/Shell';
import {Bubble, ChatHeader, GlassPanel, Pill, Typed, TypingDots, appear} from '../components/Chat';
import {BlurLetters, HEAD, Rise, Slam, UI} from '../components/Type';
import {clamp01, expoIn, expoOut} from '../lib/anim';
import {C} from '../theme';

// AI-администратор: смена цвета кадра полосами → вопрос → «печатает…» → ответ по буквам,
// бейдж скорости, потом смена языка (RU → UZ) и ответ на узбекском.
export const S5AI: React.FC = () => {
  const f = useCurrentFrame();
  const bg = clamp01((f - 8) / 4);
  const langT = clamp01((f - 128) / 10);
  const scroll = expoOut(clamp01((f - 140) / 18)) * 250;
  const badge = appear(f, 92, 12);
  return (
    <AbsoluteFill>
      {/* фон-сцена в цвете «ржавый → кофе» после шторки */}
      <AbsoluteFill
        style={{
          opacity: bg,
          background: `radial-gradient(ellipse at 30% 40%, #E0782E 0%, #B7472A 38%, #4A1F10 75%, #24150F 100%)`,
        }}
      />
      <div style={{position: 'absolute', left: 130, top: 250, width: 820}}>
        <Slam text="AI" at={14} size={300} color={C.paper} style={{textShadow: '0 30px 80px rgba(0,0,0,0.4)'}} />
        <BlurLetters text="администратор" start={22} end={124} size={96} color="#1A0F0A" />
        <Rise text="Отвечает сразу. Ночью тоже." at={34} end={124} size={40} color={C.paper} weight={600} />
        <div style={{opacity: langT, translate: `0 ${(1 - expoOut(langT)) * 30}px`, position: 'absolute', top: 330, left: 0}}>
          <BlurLetters text="Понимает 3 языка" start={130} size={90} color="#1A0F0A" />
          <div style={{display: 'flex', gap: 16, marginTop: 18}}>
            {['RU', 'UZ', 'EN'].map((l, k) => {
              const active = f >= 150 ? l === 'UZ' : l === 'RU';
              return <Pill key={l} label={l} at={136 + k * 3} active={active} size={34} />;
            })}
          </div>
        </div>
      </div>

      <GlassPanel w={860} h={900} x={430} y={0} rx={8 - f * 0.02} ry={-18 + f * 0.05}>
        <ChatHeader sub="AI-администратор · онлайн" />
        <div style={{position: 'absolute', inset: '104px 0 0 0', overflow: 'hidden'}}>
          <div style={{padding: '16px 34px', translate: `0 ${-scroll}px`}}>
            <Bubble at={18} from="user">
              <Typed text="Какая стрижка подойдёт к круглому лицу?" at={18} cps={40} caret={false} />
            </Bubble>
            <TypingDots at={52} until={64} />
            <Bubble at={64} from="bot" maxW={660}>
              <Typed
                text="Для круглого лица — короткие виски и объём сверху: андеркат или кроп. Они визуально вытягивают овал. Отлично сделает Азиз ✂️ Записать вас?"
                at={66}
                cps={70}
              />
              <div style={{display: 'flex', marginTop: 14}}>
                <Pill label="📅 Записаться" at={108} size={24} />
              </div>
            </Bubble>
            <Bubble at={150} from="user">
              <Typed text="Salom! Soat nechagacha ishlaysizlar?" at={150} cps={44} caret={false} />
            </Bubble>
            <TypingDots at={172} until={180} />
            <Bubble at={180} from="bot">
              <Typed text="Salom! Har kuni 10:00 dan 21:00 gacha ishlaymiz ✂️ Yozib qo'yaymi?" at={181} cps={70} />
            </Bubble>
          </div>
        </div>
      </GlassPanel>

      {/* бейдж скорости ответа */}
      <div
        style={{
          position: 'absolute',
          left: 1500,
          top: 150,
          padding: '18px 30px',
          borderRadius: 999,
          fontFamily: UI,
          fontWeight: 700,
          fontSize: 32,
          color: '#1A0F0A',
          background: 'linear-gradient(135deg,#FFE3A8,#FFB627)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35), 0 0 60px rgba(255,182,39,0.6)',
          opacity: badge.t * (1 - expoIn(clamp01((f - 124) / 8))),
          scale: `${0.6 + 0.4 * badge.b}`,
          rotate: `${(1 - badge.e) * -8}deg`,
        }}
      >
        ⚡ ответ за 1,4 сек
      </div>
      <Bands at={0} dur={16} colors={[C.amber, C.paper, '#D96B27']} />
    </AbsoluteFill>
  );
};

export const AI_HEAD = HEAD;
