# -*- coding: utf-8 -*-
# Третий проход по src/index.css: пункт 7 на низких ноутбуках и на телефоне.
# Запуск: python tools/patch-css3.py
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


# --------------------------------- низкий ноутбук: 1280x720 и подобные (7) ---
rep("""@media (max-width: 900px) {
  .section {""",
"""/* Пункт 7: ноутбуки с экраном 720-800px по высоте. Ширина у них десктопная,
   поэтому мобильный блок ниже до них не доходит, а высоты на полноразмерный
   конфигуратор не хватает. Здесь только сжатие по вертикали — раскладка та же.
   Условие по ширине обязательно: без него правила поедут и на телефон, где
   вертикальные размеры уже свои. */
@media (min-width: 901px) and (max-height: 820px) {
  .section-screen {
    padding-block: 26px;
  }

  .cfg {
    margin-top: 14px;
  }

  .cfg-stage {
    gap: 14px 24px;
    padding: 8px 0;
  }

  .cfg-preview img {
    max-height: min(30dvh, 250px);
  }

  .cfg-card {
    gap: 10px;
    padding: 15px;
  }

  .roulette-track {
    --cell: 152px;
  }

  .roulette-cell img {
    height: 106px;
  }
}

@media (max-width: 900px) {
  .section {""", '7 short laptop')


# ----------------------------------------- телефон: сжимаем конфигуратор (7) ---
rep("""  .cfg-preview img {
    max-height: min(38dvh, 320px);
  }""",
"""  /* Под чехлом теперь стоит рулетка, а весь раздел должен уложиться в экран
     (пункт 7), поэтому на чехол приходится меньше высоты, чем раньше */
  .cfg-preview img {
    max-height: min(30dvh, 260px);
  }""", '7 cfg-preview img 900')

rep("""  .cfg-card {
    order: 2;
    padding: 18px;
    box-shadow: none;
  }""",
"""  .cfg-card {
    order: 2;
    gap: 12px;
    padding: 16px;
    box-shadow: none;
  }""", '7 cfg-card 900')

rep("""  .cfg-stage {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 18px 0;
  }""",
"""  .cfg-stage {
    grid-template-columns: 1fr;
    gap: 14px;
    padding: 10px 0;
  }""", '7 cfg-stage 900')

io.open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('index.css: %d -> %d Б, правок %d' % (start, len(s), len(done)))
for label in done:
    print('  +', label)
