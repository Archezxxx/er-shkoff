# -*- coding: utf-8 -*-
# Четвёртый проход: добираем пункт 7 на низком ноутбуке и на телефоне.
# Запуск: python tools/patch-css4.py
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


# ------------------------------------------- низкий ноутбук: добираем 14px ---
rep("""@media (min-width: 901px) and (max-height: 820px) {
  .section-screen {
    padding-block: 26px;
  }

  .cfg {
    margin-top: 14px;
  }""",
"""@media (min-width: 901px) and (max-height: 820px) {
  .section-screen {
    padding-block: 20px;
  }

  .cfg {
    margin-top: 10px;
  }""", '7 short laptop tighter')

rep("""  .roulette-cell img {
    height: 106px;
  }
}

@media (max-width: 900px) {""",
"""  .roulette-cell img {
    height: 100px;
  }
}

@media (max-width: 900px) {""", '7 short laptop roulette')


# ------------------------------------------------- телефон: подпись раздела ---
rep("""  .section-screen {
    padding-block: 24px;
  }""",
"""  .section-screen {
    padding-block: 20px;
  }

  /* Пункт 7: на телефоне экранный раздел живёт без подзаголовка. Он повторяет
     мысль заголовка, занимает на узкой колонке три строки и ровно из-за него
     разделы переставали быть экраном. На страницах (не экранных разделах)
     подзаголовки остаются: там высота не ограничена. */
  .section-screen .section-head .lead {
    display: none;
  }""", '7 hide lead 900')


# ------------------------------------ телефон: конфигуратор и «Почему» плотнее ---
rep("""  .cfg-model {
    padding: 10px 2px 12px;
    scroll-snap-align: center;
  }""",
"""  .cfg-model {
    padding: 8px 2px 10px;
    scroll-snap-align: center;
  }""", '7 cfg-model 900')

rep("""  .roulette-track {
    --cell: 148px;
  }

  .roulette-cell img {
    height: 104px;
  }""",
"""  .roulette-track {
    --cell: 144px;
  }

  .roulette-cell img {
    height: 100px;
  }""", '7 roulette 900')

io.open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('index.css: %d -> %d Б, правок %d' % (start, len(s), len(done)))
for label in done:
    print('  +', label)
