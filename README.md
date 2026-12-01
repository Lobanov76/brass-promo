# Brass Barbershop — промо-ролик Telegram-бота

44-секундный промо-ролик для Telegram-бота барбершопа Brass ([@brass_barber_demo_bot](https://t.me/brass_barber_demo_bot)).

**Готовое видео:** [`Brass-промо.mp4`](./Brass-промо.mp4)

## Задача → решение → результат
- **Задача:** показать за 44 секунды, что умеет бот: запись в 4 шага, AI-администратор 24/7, панель владельца, напоминания и отзывы.
- **Решение:** ролик целиком собран кодом на Remotion (React), монтаж под долю музыки, дроп на 17,3 с. Позолоченные 3D-ножницы смоделированы в Blender 5.3 (форма через поле расстояний, Cycles, студийный свет) и вставлены PNG-секвенцией с прозрачностью.
- **Результат:** 1920×1080, 30 fps, готов для Telegram, YouTube и LinkedIn.

## Структура
- `src/` — сцены и монтаж (Remotion 4, three.js)
- `blender/` — модель ножниц (`scissors.blend`) и скрипты генерации, света и анимации
- `public/scissors/` — отрендеренные кадры ножниц с альфой
- `public/sfx/` — звуки

## Сборка
```
npm install
npx remotion render BrassPromo out/brass-promo.mp4 --gl=angle
```
Музыкальный трек (wiv — i love u) в репозиторий не включён: права у автора. Для пересборки положите свой трек в `public/music.mp3`.

Автор: Артём Лобанов · [Telegram](https://t.me/winzui) · [GitHub](https://github.com/Lobanov76)
