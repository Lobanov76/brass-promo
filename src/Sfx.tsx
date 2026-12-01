import {Audio} from '@remotion/media';
import React from 'react';
import {Sequence, interpolate, staticFile} from 'remotion';
import {MONEY_DAY, MONEY_MONTH} from './scenes/S1Hook';
import {BAR, BEAT, DROP, bar} from './theme';

// Звуки. Пик каждого звука совмещён с событием на экране: старт = кадр события − время пика.
// Свои звуки Артёма: scissor (щелчок ножниц), click (клик по кнопке), cash (счёт купюр).
// earshot: ding (кассовый «дзинь»), sand (порыв ветра — песок), air1/air2/slide (вжухи), msg_in / msg_out (сообщение пришло / отправлено).
type Hit = {file: string; at: number; peak: number; vol: number; dur?: number};

const PEAK: Record<string, number> = {
  scissor: 0.08,
  click: 0.005,
  cash: 0.08,
  ding: 0.12,
  sand: 0.74,
  air1: 0.71,
  air2: 0.1,
  slide: 0.24,
  msg_in: 0.01,
  msg_out: 0.03,
  whoosh: 1.5,
  whoosh_big: 0.53,
  success: 0.1,
  notify: 0.01,
  pop: 0.02,
  riser: 1.47,
};

const h = (file: string, at: number, vol: number, dur?: number): Hit => ({file, at, peak: PEAK[file], vol, dur});

const sceneStarts = [bar(2), bar(5), bar(9), bar(13), bar(16), bar(18), bar(19)];
const S3 = bar(2);
const S4 = bar(5);
const S5 = bar(9);
const S6 = bar(13);
const S7 = bar(16);

const HITS: Hit[] = [
  // --- хук: счёт денег + «дзинь» в конце каждого счёта
  h('cash', MONEY_DAY[0], 0.55, MONEY_DAY[1]),
  h('ding', MONEY_DAY[0] + MONEY_DAY[1], 0.5),
  h('air2', 64, 0.35), // смена заголовка + «× 30 дней»
  h('cash', MONEY_MONTH[0], 0.55, MONEY_MONTH[1]),
  h('ding', MONEY_MONTH[0] + MONEY_MONTH[1], 0.55),
  h('air1', 130, 0.3), // сумма уходит
  h('air2', 134, 0.3), // «А клиенты уходят»
  h('slide', 162, 0.3), // иконки клиентов улетают
  // --- ножницы: влёт, щелчок на дропе, разрез, песок
  h('whoosh', 170, 0.3),
  h('riser', DROP, 0.3),
  h('scissor', DROP, 1),
  h('air1', DROP + 4, 0.35), // половины кадра разлетаются
  h('whoosh_big', DROP + 12, 0.55), // ножницы влетают в камеру
  ...[0, 1, 2, 3, 4].map((k) => h('pop', DROP + 16 + k * (BEAT / 2), 0.5)), // буквы BRASS
  h('air2', DROP + 52, 0.3), // подзаголовок
  // --- стыки сцен
  ...sceneStarts.map((s) => h('whoosh', s, 0.2)),
  // --- старт в Telegram
  h('msg_out', S3 + 14, 0.4),
  h('msg_in', S3 + 28, 0.45),
  h('click', S3 + 118, 0.7),
  // --- запись: клики и смена шагов
  ...[S4 + 36, S4 + BAR + 38, S4 + 2 * BAR + 16, S4 + 2 * BAR + 44].map((at) => h('click', at, 0.7)),
  h('air2', S4 + BAR, 0.25),
  h('air2', S4 + 2 * BAR, 0.25),
  h('success', S4 + 3 * BAR + 10, 0.55),
  h('slide', S4 + 3 * BAR + 14, 0.25), // «30 секунд»
  // --- AI: сообщения в чате
  h('msg_out', S5 + 22, 0.35),
  h('msg_in', S5 + 64, 0.45),
  h('pop', S5 + 92, 0.5), // бейдж «1,4 сек»
  h('air2', S5 + 128, 0.3), // «Понимает 3 языка»
  h('msg_out', S5 + 152, 0.35),
  h('msg_in', S5 + 180, 0.45),
  // --- владелец: уведомления, уход карточек, расписание, счёт выручки
  ...[18, 31, 44].map((d) => h('notify', S6 + d, 0.4)),
  h('air1', S6 + 78, 0.3),
  h('slide', S6 + 88, 0.3),
  h('cash', S6 + 100, 0.45, 34),
  h('ding', S6 + 134, 0.45),
  // --- напоминание
  h('notify', S7 + 8, 0.45),
  h('click', S7 + 38, 0.7),
  h('air2', S7 + 52, 0.25),
  ...[0, 1, 2, 3, 4].map((k) => h('pop', S7 + 60 + k * (BEAT / 2), 0.7)),
  // --- цифры на каждую долю
  ...[0, 1, 2, 3].map((k) => h('pop', bar(18) + k * BEAT, 0.8)),
];

export const Sfx: React.FC = () => (
  <>
    {HITS.map((x, i) => {
      const from = Math.round(x.at - x.peak * 30);
      const lead = x.at - from;
      return (
        <Sequence key={i} from={Math.max(0, from)} durationInFrames={x.dur ? x.dur + lead + 6 : undefined} name={`sfx ${x.file}`} layout="none">
          <Audio
            src={staticFile(`sfx/${x.file}.wav`)}
            trimBefore={from < 0 ? -from : 0}
            volume={
              x.dur
                ? (f) => interpolate(f, [0, 2, x.dur! + lead, x.dur! + lead + 6], [0, x.vol, x.vol, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
                : x.file === 'ding'
                  ? (f) => interpolate(f, [0, 30, 48], [x.vol, x.vol, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
                  : x.vol
            }
          />
        </Sequence>
      );
    })}
  </>
);
