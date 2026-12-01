// Палитра — из альбомов @offerspop (Избранное Telegram): тёплая гамма
// «Тёмно-коричневый / Ржаво-оранжевый» + «Состаренное золото» + «Янтарный» + «Бумажный».
export const C = {
  ink: '#0E0806', // почти чёрный, тёплый
  brown: '#24150F', // Тёмно-коричневый
  brownMid: '#3A2117',
  rust: '#D96B27', // Ржаво-оранжевый
  rustDeep: '#B7472A', // Ржавый
  amber: '#FFB627', // Янтарный
  gold: '#C2A878', // Состаренное золото
  brass: '#D9B16A',
  paper: '#F4EDE0', // Бумажный
  cream: '#E8DCC0', // Сливочный
  dim: 'rgba(244,237,224,0.58)',
  // Контраст (палитра @offerspop «Сине-бирюзовый / Оранжевый / Золотистый / Фисташковый» + «Петрольный»):
  // холодный бирюзовый против тёплого оранжевого — комплементарная пара, кадр перестаёт быть монотонным.
  petrol: '#28666E', // Петрольный
  deepTeal: '#233D4D', // Сине-бирюзовый
  orange: '#FE7F2D', // Оранжевый
  golden: '#FCCA46', // Золотистый
  pistachio: '#A1C181', // Фисташковый
};

// Палитры фона по сценам: [база, пятна...]
export const PAL = {
  hook: {base: '#0B1418', blobs: ['#233D4D', '#28666E', '#FE7F2D', '#B7472A', '#0E2A33']},
  fire: {base: '#140A06', blobs: ['#D96B27', '#FFB627', '#B7472A', '#FCCA46', '#5A2A12']},
  teal: {base: '#0E1E26', blobs: ['#28666E', '#233D4D', '#FE7F2D', '#3E8A8F', '#12303A']},
  paper: {base: '#EFE6D6', blobs: ['#FCCA46', '#F4EDE0', '#FE7F2D', '#E8DCC0', '#A1C181']},
  rust: {base: '#24150F', blobs: ['#D96B27', '#FE7F2D', '#B7472A', '#FCCA46', '#5A2A12']},
  petrol: {base: '#0F2328', blobs: ['#28666E', '#3E8A8F', '#FCCA46', '#233D4D', '#163940']},
  golden: {base: '#2A1A0C', blobs: ['#FCCA46', '#FE7F2D', '#F2C14E', '#28666E', '#7A4A12']},
  outro: {base: '#0B1418', blobs: ['#233D4D', '#28666E', '#D96B27', '#FCCA46', '#0E2A33']},
};
export type Palette = {base: string; blobs: string[]};

export const FPS = 30;
export const W = 1920;
export const H = 1080;

// Музыка: берём отрезок трека с 11.0 с; дроп трека на 17.3 с → кадр 189 ролика.
export const MUSIC_START = 11.0;
export const DROP = 189;
export const BEAT = 13; // ≈0.433 с (≈138 BPM) в кадрах
export const BAR = 52; // 4 доли
export const bar = (n: number) => DROP + n * BAR; // n-й такт после дропа
export const TOTAL = 1320; // 44 с

export const FONT_HEAD = 'Oswald';
export const FONT_UI = 'Inter';
