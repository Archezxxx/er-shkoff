# -*- coding: utf-8 -*-
# Второй проход по src/index.css: пункт 7 (раздел = один экран) плюс уплотнение
# конфигуратора под новую раскладку, где рулетка стоит в колонке чехла.
# Запуск: python tools/patch-css2.py
import io

P = 'src/index.css'
s = io.open(P, encoding='utf-8').read()
start = len(s)
done = []


def rep(old, new, label):
    global s
    if s.count(old) != 1:
        raise SystemExit('НЕ НАЙДЕНО или неоднозначно (%d): %s' % (s.count(old), label))
    s = s.replace(old, new, 1)
    done.append(label)


# ----------------------------------------------- раскладка подложки (7, 17) ---
rep("""/* grid-row обязателен вместе с grid-column. В разметке фото идёт первым, и без
   явной строки автоматическая раскладка ставит его в колонку 2 строки 1, а
   карточке, которой нужна колонка 1, назад уже не отдаёт — она уезжает во
   вторую строку, и раздел становится вдвое выше. */
.cfg-stage > .cfg-card {
  grid-column: 1;
  grid-row: 1;
}

.cfg-stage > .cfg-preview {
  grid-column: 2;
  grid-row: 1;
}""",
"""/* Раскладка задаётся целиком через grid-area, а не автоматическим размещением.
   В разметке порядок «чехол, рулетка, карточка», на экране — «карточка слева,
   чехол и рулетка справа», и если положиться на автоматику, она ставит чехол в
   колонку 2, а карточке, которой нужна колонка 1, назад уже не отдаёт: та
   уезжает в новую строку и раздел становится вдвое выше.

   Пункт 7: карточка занимает обе строки. За счёт этого рулетка встаёт в пустое
   место под чехлом, а не отдельной строкой под всей подложкой — раздел ровно на
   высоту карточки, а не на сумму. */
.cfg-stage > .cfg-card {
  grid-area: 1 / 1 / 3 / 2;
  align-self: center;
}

.cfg-stage > .cfg-preview {
  grid-area: 1 / 2 / 2 / 3;
}

.cfg-stage > .roulette {
  grid-area: 2 / 2 / 3 / 3;
  /* Расстояние до чехла держит row-gap подложки */
  margin-top: 0;
}""", '7 cfg-stage areas')

rep("""  grid-template-columns: 320px minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  padding: 24px 0;
}""",
"""  grid-template-columns: 320px minmax(0, 1fr);
  grid-template-rows: auto auto;
  gap: 18px 28px;
  align-items: center;
  padding: 14px 0;
}""", '7 cfg-stage grid')

rep("""  .cfg-stage > .cfg-card,
  .cfg-stage > .cfg-preview {
    grid-column: auto;
    grid-row: auto;
  }""",
"""  .cfg-stage > .cfg-card,
  .cfg-stage > .cfg-preview,
  .cfg-stage > .roulette {
    grid-area: auto;
  }""", '7 cfg-stage areas 900')


# ------------------------------------------------- уплотнение конфигуратора ---
rep("""/* Высоту ограничиваем в dvh, а не ширину: чехол вытянутый, и именно он решает,
   влезет ли раздел в экран (пункт 9). */
.cfg-preview img {
  width: auto;
  max-width: 100%;
  max-height: min(44dvh, 400px);""",
"""/* Высоту ограничиваем в dvh, а не ширину: чехол вытянутый, и именно он решает,
   влезет ли раздел в экран (пункт 7). Под чехлом теперь стоит рулетка, поэтому
   на его долю приходится меньше высоты, чем раньше. */
.cfg-preview img {
  width: auto;
  max-width: 100%;
  max-height: min(34dvh, 320px);""", '7 cfg-preview img')

rep(""".cfg-card {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: var(--bg);
  border: 1px solid var(--line);
  padding: 22px;""",
""".cfg-card {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 13px;
  background: var(--bg);
  border: 1px solid var(--line);
  padding: 18px;""", '7 cfg-card tighten')

rep(""".cfg-spec {
  border: 1px solid var(--line);
  padding: 9px 12px;
}""",
""".cfg-spec {
  border: 1px solid var(--line);
  padding: 7px 11px;
}""", '7 cfg-spec padding')

# Пояснение к цвету корпуса умещается в одну строку — 26ch ломали его на две
rep("""  margin-top: -4px;
  max-width: 26ch;
  font-size: 11px;""",
"""  margin-top: -4px;
  font-size: 11px;""", '7 cfg-color-hint one line')

rep(""".cfg {
  margin-top: 28px;
}""",
""".cfg {
  margin-top: 20px;
}""", '7 cfg margin')

rep(""".roulette-cell {
  flex: 0 0 var(--cell);
  scroll-snap-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px 10px;""",
""".roulette-cell {
  flex: 0 0 var(--cell);
  scroll-snap-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 8px 8px 8px;""", '7 roulette cell padding')


# --------------------------------------- «Почему ер.шкофф» на телефоне (7) ---
rep("""  .bordered-grid-4 {
    grid-template-columns: 1fr;
  }""",
"""  /* Пункт 7: в один столбец четыре ячейки давали 960px — раздел переставал быть
     экраном. Два столбца укладываются в экран и на 360px: в ячейке остаётся
     ~145px, а текст в ней короткий. */
  .bordered-grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }""", '7 bordered-grid-4 900')


# ------------------------------------------- разделы, которые не влезли (7) ---
rep("""/* Пункт 12: доводчик прокрутки «криво доводил до центра страницы».""",
"""/* Пункт 7: раздел, который физически не уложился в экран (мелкий телефон,
   крупный системный шрифт, низкий ноутбук), не должен ещё и участвовать в
   прилипании: доводчик будет тянуть его к началу, пользователь — листать к
   концу, и они начнут бороться. Высоту меряет useScreenFit и ставит на такой
   раздел data-fits="0"; CSS тут просто снимает выравнивание.

   Заодно снимаем отрицательный отступ: он нужен только для точного попадания
   при прилипании, а без прилипания только сбивал бы переход по ссылке. */
.section-screen[data-fits='0'] {
  scroll-snap-align: none;
  scroll-margin-top: 0;
}

/* Пункт 12: доводчик прокрутки «криво доводил до центра страницы».""", '7 data-fits')

io.open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('index.css: %d -> %d Б, правок %d' % (start, len(s), len(done)))
for label in done:
    print('  +', label)
