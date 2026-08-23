# -*- coding: utf-8 -*-
# Разовый патч src/index.css под правки 2, 5, 6, 7, 8, 11, 12, 13, 14, 17, 18, 19, 21, 22, 23, 24.
# Запуск: python tools/patch-css.py
import io

P = 'src/index.css'
s = io.open(P, encoding='utf-8').read()
start = len(s)
done = []


def rep(old, new, label):
    global s
    if old not in s:
        raise SystemExit('НЕ НАЙДЕНО: ' + label)
    if s.count(old) != 1:
        raise SystemExit('НЕОДНОЗНАЧНО (%d раз): %s' % (s.count(old), label))
    s = s.replace(old, new, 1)
    done.append(label)


# ---------------------------------------------------------------- пункт 12 ---
rep("""  scroll-snap-type: y proximity;
  /* Липкая шапка не должна накрывать начало раздела ни при прилипании,
     ни при переходе по внутренней ссылке */
  scroll-padding-top: var(--header-h);
}
""",
"""  scroll-snap-type: y proximity;
  /* Липкая шапка не должна накрывать начало раздела при переходе по внутренней
     ссылке. На прилипание это не влияет — см. scroll-margin-top у .section-screen. */
  scroll-padding-top: var(--header-h);
}

/* Пункт 12: доводчик прокрутки «криво доводил до центра страницы».

   Дело было не в плавности, а в арифметике. Из-за scroll-padding-top окно
   прилипания ниже экрана на высоту шапки: на экране 900px это 828px. Раздел при
   этом ровно 900px. По правилам прилипания область, которая выше окна, не
   прилипает вовсе — браузер вместо начала раздела сам подгоняет её так, чтобы
   она накрыла окно. Со стороны это и выглядит как «доводит до середины».

   Лечится отрицательным scroll-margin-top у раздела: он укорачивает область
   прилипания ровно на высоту шапки, 828 к 828, и начало раздела встаёт в верх
   экрана. Отступ для внутренних ссылок при этом сохраняется — он живёт здесь.

   Второе условие — раздел не должен быть выше экрана, иначе всё возвращается
   (пункт 7). На совсем низких экранах, где содержимое физически не влезает,
   прилипание выключаем: там от него один вред. */
@media (max-height: 560px) {
  html {
    scroll-snap-type: none;
  }
}
""", '12 html snap')

rep("""  scroll-snap-align: start;
  /* Отступы меньше, чем у обычного раздела: 96px сверху и снизу вместе с
     содержимым выходят выше экрана, а центрирование их и так разводит (пункт 9) */
  padding-block: 40px;
}""",
"""  scroll-snap-align: start;
  /* См. разбор у html: без этого доводчик целится в середину раздела вместо
     его начала (пункт 12) */
  scroll-margin-top: calc(-1 * var(--header-h));
  /* Отступы меньше, чем у обычного раздела: 96px сверху и снизу вместе с
     содержимым выходят выше экрана, а центрирование их и так разводит (пункт 7) */
  padding-block: 40px;
}""", '12 section-screen')


# ------------------------------------------------------------ пункты 2, 17 ---
rep(""".hero-photo {
  position: relative;
  display: flex;
  justify-content: center;
}

/* Чехол вытянутый: ограничиваем по высоте, иначе он один съедает весь экран */
.hero-photo img {
  width: auto;
  max-width: 100%;
  max-height: min(58dvh, 520px);
  filter: drop-shadow(0 40px 70px rgba(0, 0, 0, 0.16));
}""",
"""/* Пункт 17: телефон на главной уезжает вниз, пока листаешь страницу. Сдвиг в
   --shift считает useScrollShift, здесь только применяем — и заодно чуть
   уменьшаем телефон и гасим тень по мере ухода, чтобы он выглядел уезжающим,
   а не просто съезжающим. Пока хук молчит (или включено «уменьшить анимацию»),
   подстановочные значения дают ровно исходный вид. */
.hero-photo {
  position: relative;
  display: flex;
  justify-content: center;
  transform: translate3d(0, var(--shift, 0px), 0)
    scale(calc(1 - 0.05 * var(--shift-progress, 0)));
  will-change: transform;
}

/* Чехол вытянутый: ограничиваем по высоте, иначе он один съедает весь экран.
   Пункт 2: в брендбуке телефон в герое крупный и держит почти всю правую
   половину разворота, а тут был мелким — поднято с min(58dvh, 520px). */
.hero-photo img {
  width: auto;
  max-width: 100%;
  max-height: min(72dvh, 660px);
  filter: drop-shadow(
    0 40px 70px rgba(0, 0, 0, calc(0.16 - 0.1 * var(--shift-progress, 0)))
  );
}""", '2+17 hero-photo')


# ---------------------------------------------------------------- пункт 24 ---
rep(""".cfg-model {
  position: relative;
  padding: 6px 2px 10px;""",
"""/* Пункт 24: на телефоне вместо «Айфон 14 Про» показывалось «Айфо». Дорожка
   моделей — это flex с горизонтальной прокруткой, а flex-элементы по умолчанию
   сжимаются: когда шесть названий не влезали, браузер честно поджимал каждое, а
   nowrap срезал текст. flex: none сжатие запрещает — названия остаются целыми,
   а лишнее уезжает в прокрутку, для которой дорожка и сделана. */
.cfg-model {
  position: relative;
  flex: none;
  padding: 6px 2px 10px;""", '24 cfg-model')


# ------------------------------------------------------------- пункты 8, 17 ---
rep("""/* Пункт 9: раздел должен влезать в один экран, поэтому подложка больше не
   держит фиксированные 520px — её высоту задаёт сам чехол (см. .cfg-preview img).
   Колонок теперь две: цвета уехали в карточку (пункт 7). */
.cfg-stage {
  position: relative;
  overflow: hidden;
  margin-top: 22px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 28px;
  align-items: center;
  padding: 24px 0;
}""",
"""/* Раздел должен влезать в один экран, поэтому подложка не держит фиксированную
   высоту — её задаёт сам чехол (см. .cfg-preview img).

   Пункты 8 и 17: карточка с ценой, характеристиками и цветом корпуса стоит
   слева, чехол справа. В разметке порядок обратный — сначала фото, потом
   карточка: на телефоне колонка одна и фото должно идти первым, а на большом
   экране местами их меняет grid-column. Так и мобильная раскладка осталась
   прежней, и табуляция идёт по-человечески.

   overflow: hidden убран вместе с паттерном, который раньше лежал внутри
   (пункты 3 и 7): теперь тень чехла не срезается краем подложки. */
.cfg-stage {
  position: relative;
  margin-top: 22px;
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  padding: 24px 0;
}

.cfg-stage > .cfg-card {
  grid-column: 1;
}

.cfg-stage > .cfg-preview {
  grid-column: 2;
}""", '8+17 cfg-stage')

rep(""".cfg-color-name {
  font-size: 10px;""",
"""/* Пункт 8: цвет корпуса стоял под конфигуратором чехла и читался как цвет
   чехла. Кроме переезда в левую карточку и уточнённой подписи, под ним теперь
   есть пояснение — мелкое, чтобы не спорить с самим выбором. */
.cfg-color-hint {
  margin-top: -4px;
  max-width: 26ch;
  font-size: 11px;
  line-height: 1.5;
  color: var(--fg-3);
}

.cfg-color-name {
  font-size: 10px;""", '8 cfg-color-hint')


# ----------------------------------------------------------------- пункт 5 ---
rep(""".cfg-spec-value {
  margin-top: 3px;
  font-size: 12px;
  color: var(--fg-2);
}""",
"""/* Пункт 5: у кевларового чехла материал называется «Арамидное волокно» и в
   ячейку в одну строку не влезает. Из-за этого карточка становилась на строку
   выше, чем у остальных чехлов, весь раздел подрастал — и при перелистывании с
   кевлара на другой чехол страница прыгала: прокрутка осталась прежней, а
   содержимое под ней стало короче.

   Держим место под две строки всегда: у любого чехла ячейка одной высоты,
   раздел не дышит, прыгать нечему. 2.9em — ровно две строки при line-height
   1.45, без гадания об округлении. */
.cfg-spec-value {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.45;
  min-height: 2.9em;
  color: var(--fg-2);
}""", '5 cfg-spec-value')


# ----------------------------------------------------------------- пункт 6 ---
rep(""".roulette-track {
  --cell: 128px;""",
"""/* Пункт 6: ячейки были мелкими — чехол в них читался как иконка, а в брендбуке
   это крупные снимки. Ячейка и картинка подняты примерно на треть; края дорожки
   по-прежнему растворяются, поэтому соседние варианты видно и понятно, что
   ленту можно крутить. */
.roulette-track {
  --cell: 176px;""", '6 roulette cell')

rep(""".roulette-cell img {
  height: 84px;
  width: auto;
  object-fit: contain;
}""",
""".roulette-cell img {
  height: 126px;
  width: auto;
  object-fit: contain;
}""", '6 roulette img')


# ---------------------------------------------------------------- пункт 11 ---
rep("""/* Пункт 17. На большом экране это три карточки в ряд, как в макете (стр. 03);
   ниже 900px тот же блок становится лентой со scroll-snap и автопрокруткой,
   и под ней появляются точки. Переключение — в медиазапросе, разметка одна. */
.reviews {
  margin-top: 22px;
}

.reviews-rail {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid var(--line);
}

/* В разметке шесть свежих отзывов: на десктопе видны три, иначе раздел уезжает
   во вторую строку и перестаёт влезать в экран (пункт 3). */
.reviews-rail > .review-card:nth-child(n + 4) {
  display: none;
}

.reviews-rail > .review-card {
  border-right: 1px solid var(--line);
}

.reviews-rail > .review-card:nth-child(3) {
  border-right: 0;
}""",
"""/* Пункт 11: карусель отзывов теперь и на пк. Раньше на большом экране была
   неподвижная сетка из трёх карточек, а три остальных просто прятал CSS — до
   половины свежих отзывов с компьютера было не добраться. Лента одна и та же на
   всех ширинах: на пк в кадре три карточки, на телефоне одна, листается всё
   одинаково, снизу точки. */
.reviews {
  margin-top: 22px;
}

.reviews-rail {
  display: flex;
  overflow-x: auto;
  border: 1px solid var(--line);
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.reviews-rail::-webkit-scrollbar {
  display: none;
}

/* Ровно три карточки в кадре: доля от ширины ленты, а зазоров нет — карточки
   разделены рамкой, поэтому считать нечего. Рамка внутренняя (box-sizing),
   так что три карточки складываются в ровные 100%. */
.reviews-rail > .review-card {
  flex: 0 0 calc(100% / 3);
  border-right: 1px solid var(--line);
  scroll-snap-align: start;
}

.reviews-rail > .review-card:last-child {
  border-right: 0;
}""", '11 reviews-rail')

rep("""/* Точки нужны только ленте, поэтому на десктопе их нет */
.reviews-dots {
  display: none;
  align-items: center;
  gap: 7px;
}""",
"""/* Лента теперь на всех ширинах, значит и точки нужны везде (пункт 11) */
.reviews-dots {
  display: flex;
  align-items: center;
  gap: 7px;
}""", '11 reviews-dots')


# ---------------------------------------------------------------- пункт 14 ---
rep(""".center-state {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  min-height: 62vh;
  min-height: 62dvh;
  padding: 90px var(--gutter);
  text-align: center;
}""",
"""/* Пустые экраны — корзина и 404. Паттерн лежит внутри и гасится к краям, поэтому
   экран должен быть именно экраном: пункт 14 просит паттерн в корзине «полностью
   на экран, как на 404», а при 62dvh он занимал две трети высоты и обрывался
   посередине. Вычитаем шапку — она лежит поверх, и без вычитания низ уезжал бы
   за край. */
.center-state {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  min-height: calc(100vh - var(--header-h));
  min-height: calc(100dvh - var(--header-h));
  padding: 60px var(--gutter);
  text-align: center;
}""", '14 center-state')


# ---------------------------------------------------------------- пункт 18 ---
rep("""  transform: translateY(-50%);
  transition: left var(--t), transform var(--t);
}

.header.is-logo-centered .header-logo {
  left: 50%;
  transform: translate(-50%, -50%);
}""",
"""  transform: translateY(-50%);
  /* Пункт 18: до центра логотип едет медленнее и мягче — 0.9s вместо 0.3s.
     Задержка здесь относится к обратному пути: класс снимается при прокрутке
     вверх, и логотип возвращается влево не сразу, а через 2.4s — иначе он
     дёргается туда-обратно от каждого случайного движения пальцем. Путь к
     центру задержки не имеет, её снимает правило ниже. */
  transition: left 0.9s var(--ease) 2.4s, transform 0.9s var(--ease) 2.4s;
}

.header.is-logo-centered .header-logo {
  left: 50%;
  transform: translate(-50%, -50%);
  transition-delay: 0s;
}""", '18 header-logo')


# ------------------------------------------------------------ пункты 22, 23 ---
rep(""".review-submit {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.chat {
  margin-top: 30px;
  border-radius: var(--r-panel);
  background: var(--chat-bg);
  color: var(--chat-fg);
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 400px;
}""",
"""/* Пункт 23: окно чата больше не растёт вниз с каждым сообщением. Раньше высота
   задавалась через min-height, поэтому лента внутри никогда не переполнялась —
   вниз уезжало само окно вместе со страницей. Теперь высота фиксированная, а
   прокручивается только лента (.chat-log), как в любом мессенджере. */
.chat {
  margin-top: 30px;
  border-radius: var(--r-panel);
  background: var(--chat-bg);
  color: var(--chat-fg);
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: min(560px, 70dvh);
}""", '22+23 chat')

rep(""".chat-log {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}""",
"""/* min-height: 0 обязательно: без него flex-элемент не даёт себе стать ниже
   содержимого, переполнения не возникает и overflow-y не срабатывает (пункт 23).
   overscroll-behavior — чтобы докрутив ленту до конца, не начать тянуть
   страницу под ней. */
.chat-log {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-behavior: smooth;
}""", '23 chat-log')


# ---------------------------------------------------------------- пункт 19 ---
rep("""/* ------------------------------------------------------- анимации ---- */""",
"""/* Пункт 19: анимация отправки сообщения. Своё сообщение вылетает снизу вверх,
   кнопка отправки коротко подмигивает, а пока поддержка «печатает», в ленте
   стоит пузырь с тремя точками — ответ больше не появляется из ниоткуда. */
.bubble-out {
  animation: bubble-send 0.32s var(--ease);
}

.bubble-typing {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 16px 20px;
  animation: fade-in 0.2s var(--ease);
}

.bubble-typing i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.35;
  animation: typing-dot 1.15s var(--ease) infinite;
}

.bubble-typing i:nth-child(2) {
  animation-delay: 0.16s;
}

.bubble-typing i:nth-child(3) {
  animation-delay: 0.32s;
}

.chat-send.is-sending {
  animation: send-pulse 0.42s var(--ease);
}

@keyframes bubble-send {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes typing-dot {
  0%,
  100% {
    opacity: 0.25;
    transform: translateY(0);
  }
  40% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

@keyframes send-pulse {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(0.86);
    box-shadow: 0 0 0 7px rgba(255, 255, 255, 0.14);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
  }
}

/* ------------------------------------------------------- анимации ---- */""", '19 chat animations')


# ---------------------------------------------------------------- пункт 21 ---
rep(""".reviews-write-title {
  margin-top: 52px;
}

""", """/* Пункт 21: подпись раздела встала рядом с заголовком «Отзывы», а не под ним.
   baseline, чтобы строки стояли на одной линии, а не по серединам разной
   высоты; на узком экране подпись переносится под заголовок сама. */
.page-head-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px 22px;
}

.page-head-lead {
  flex: 1 1 240px;
  max-width: 46ch;
  font-size: 13px;
  line-height: 1.7;
  color: var(--fg-2);
}

""", '21 page-head-inline')


# ---------------------------------------------------------------- пункт 20 ---
# Тинты в тёмной теме должны быть ярче светлых (0.2), иначе пункт 20 работает
# только для базового паттерна, а для цветного — наоборот.
if s.count("  --pattern-alpha: 0.18;\n}") != 5:
    raise SystemExit('ожидалось 5 тёмных тинтов по 0.18, нашлось %d'
                     % s.count("  --pattern-alpha: 0.18;\n}"))
s = s.replace("  --pattern-alpha: 0.18;\n}", "  --pattern-alpha: 0.26;\n}")
done.append('20 dark tints x5')


# ---------------------------------------------------- адаптив: 1080px ---
rep("""  .cfg-stage {
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: 22px;
  }""",
"""  .cfg-stage {
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 22px;
  }""", '17 cfg-stage 1080')


# ----------------------------------------------------- адаптив: 900px ---
rep("""  .hero-photo img {
    max-height: 40dvh;
    max-width: min(300px, 72vw);
    margin: 0 auto;
  }""",
"""  /* Пункт 2: телефон крупнее и на телефоне, но с оглядкой на пункт 7 — раздел
     обязан остаться в один экран, поэтому предел по высоте, а не по ширине. */
  .hero-photo img {
    max-height: 46dvh;
    max-width: min(340px, 80vw);
    margin: 0 auto;
  }""", '2 hero-photo 900')

rep("""  /* Конфигуратор в одну колонку: фото, под ним карточка с цветами (макет m31) */
  .cfg-stage {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 18px 0;
  }""",
"""  /* Конфигуратор в одну колонку: фото, под ним карточка с цветами (макет m31).
     Перестановку колонок с большого экрана здесь надо снять: в одноколоночной
     сетке grid-column: 2 создал бы вторую колонку из воздуха (пункт 17). */
  .cfg-stage {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 18px 0;
  }

  .cfg-stage > .cfg-card,
  .cfg-stage > .cfg-preview {
    grid-column: auto;
  }""", '17 cfg-stage 900')

rep("""  /* Рулетка видов: ячейка чуть уже, чтобы по краям виднелись соседние
     варианты — иначе непонятно, что её можно крутить (пункт 8) */
  .roulette-track {
    --cell: 116px;
  }

  .roulette-cell img {
    height: 76px;
  }""",
"""  /* Рулетка видов: ячейка чуть уже, чем на пк, чтобы по краям виднелись
     соседние варианты — иначе непонятно, что её можно крутить. Сами размеры
     подняты вместе с десктопными (пункт 6). */
  .roulette-track {
    --cell: 148px;
  }

  .roulette-cell img {
    height: 104px;
  }""", '6 roulette 900')

rep("""  /* Пункт 17: отзывы превращаются в ленту, которая листается сама.
     Карточка ровно по ширине контейнера — тогда её текст держит отступ от краёв
     экрана (пункт 6), а snap всегда доводит карточку до края. */
  .reviews-rail {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    border: 0;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }

  .reviews-rail::-webkit-scrollbar {
    display: none;
  }

  .reviews-rail > .review-card {
    flex: 0 0 100%;
    border: 1px solid var(--line);
    scroll-snap-align: start;
  }

  /* В ленте видны все шесть свежих отзывов, а не три, как на десктопе */
  .reviews-rail > .review-card:nth-child(n + 4) {
    display: flex;
  }

  .reviews-rail > .review-card:nth-child(3) {
    border-right: 1px solid var(--line);
  }""",
"""  /* Лента сама по себе объявлена выше и работает на всех ширинах (пункт 11);
     здесь только мобильная раскладка: одна карточка в кадре во всю ширину
     контейнера — тогда её текст держит отступ от краёв экрана, а snap доводит
     карточку до края. Внешняя рамка снята, рамка ушла на каждую карточку. */
  .reviews-rail {
    gap: 12px;
    border: 0;
  }

  .reviews-rail > .review-card,
  .reviews-rail > .review-card:last-child {
    flex: 0 0 100%;
    border: 1px solid var(--line);
  }""", '11 reviews-rail 900')

rep("""  .reviews-dots {
    display: flex;
    justify-content: center;
  }""",
"""  .reviews-dots {
    justify-content: center;
  }""", '11 reviews-dots 900')

rep("""  .chat {
    padding: 18px;
    min-height: 64vh;
    min-height: 64dvh;
  }""",
"""  .chat {
    padding: 18px;
    height: 64vh;
    height: 64dvh;
  }""", '23 chat 900')

io.open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('index.css: %d -> %d Б, правок %d' % (start, len(s), len(done)))
for label in done:
    print('  +', label)
