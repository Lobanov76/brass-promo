import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Rise, Slam} from '../components/Type';
import {BEAT, C} from '../theme';

// Монтаж на каждую долю: 4 факта, каждый со своим цветом кадра (huashu y5: смена фона = смена главы).
const FACTS: {big: string; small: string; bg: string; fg: string}[] = [
  {big: '24/7', small: 'без выходных и обеда', bg: C.rust, fg: '#1A0F0A'},
  {big: '30 сек', small: 'на запись', bg: C.petrol, fg: C.golden},
  {big: '3 языка', small: 'RU · UZ · EN', bg: C.paper, fg: C.deepTeal},
  {big: '0', small: 'потерянных заявок', bg: C.deepTeal, fg: C.golden},
];

export const S8Numbers: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(3, Math.floor(f / BEAT));
  const fact = FACTS[i];
  const local = f - i * BEAT;
  return (
    <AbsoluteFill style={{background: fact.bg, alignItems: 'center', justifyContent: 'center', scale: `${1 + 0.03 * Math.exp(-local / 3)}`}}>
      <div style={{textAlign: 'center'}}>
        <Slam key={i} text={fact.big} at={i * BEAT} size={330} color={fact.fg} rot={i % 2 ? 6 : -6} />
        <Rise key={'s' + i} text={fact.small.toUpperCase()} at={i * BEAT + 2} size={46} color={fact.fg} weight={700} style={{textAlign: 'center', letterSpacing: '0.12em'}} />
      </div>
    </AbsoluteFill>
  );
};
