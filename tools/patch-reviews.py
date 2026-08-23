# -*- coding: utf-8 -*-
# Пункт 11: стрелки у ленты отзывов на пк и точки по числу остановок.
# Запуск: python tools/patch-reviews.py
import io

P = 'src/components/ReviewsRail.jsx'
s = io.open(P, encoding='utf-8').read()
done = []


def rep(old, new, label, path=None):
    global s
    if s.count(old) != 1:
        raise SystemExit('НЕ НАЙДЕНО или неоднозначно (%d): %s' % (s.count(old), label))
    s = s.replace(old, new, 1)
    done.append(label)


rep("""import { useCallback, useEffect, useRef, useState } from 'react';
import ReviewCard from './ReviewCard';""",
    """import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ReviewCard from './ReviewCard';""", 'импорт стрелок')

rep("""  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  activeRef.current = active;
  pausedRef.current = paused;
""",
    """  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  /* Отдельно от active (это карточка по центру, её подсвечивает CSS) держим
     положение ленты: сколько у неё вообще есть разных остановок и на которой
     она сейчас. На пк в кадре три карточки из шести, значит остановок четыре, а
     не шесть — раньше точек было по числу отзывов, и последние три светились
     разом, потому что лента уже стояла у правого края и дальше не двигалась
     (пункт 11). */
  const [slide, setSlide] = useState(0);
  const [slides, setSlides] = useState(RAIL.length);

  activeRef.current = active;
  pausedRef.current = paused;

  const slideRef = useRef(0);
  slideRef.current = slide;

  /* Шаг ленты — расстояние между началами карточек, вместе с зазором. Сколько
     карточек в кадре и сколько остановок, считаем по нему: так одна и та же
     логика работает и на телефоне (одна карточка), и на пк (три). */
  const metrics = useCallback(() => {
    const rail = railRef.current;
    const first = cardsRef.current[0];
    if (!rail || !first) return null;

    const second = cardsRef.current[1];
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    if (!step) return null;

    const visible = Math.max(1, Math.round(rail.clientWidth / step));
    return { step, visible, stops: Math.max(1, RAIL.length - visible + 1) };
  }, []);
""", 'состояние остановок')

rep("""  /* Ячейку двигаем по фактической геометрии""",
    """  /* Число остановок зависит от ширины: поворот экрана и смена размера окна его
     меняют, поэтому меряем не только на первом кадре. */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;

    const sync = () => {
      const m = metrics();
      if (m) setSlides(m.stops);
    };

    sync();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', sync);
      return () => window.removeEventListener('resize', sync);
    }

    const observer = new ResizeObserver(sync);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [metrics]);

  /* Ячейку двигаем по фактической геометрии""", 'пересчёт остановок')

rep("""    programmatic.current = true;
    setActive(i);
    rail.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });""",
    """    programmatic.current = true;
    setActive(i);
    setSlide((prev) => {
      const m = metrics();
      return m ? Math.min(i, m.stops - 1) : prev;
    });
    rail.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });""", 'slide при прокрутке')

rep("""    );
  }, []);

  /* Рука на ленте""",
    """    );
  }, [metrics]);

  /* Рука на ленте""", 'зависимость metrics')

rep("""      if (best !== activeRef.current) setActive(best);
    };""",
    """      if (best !== activeRef.current) setActive(best);

      const m = metrics();
      if (m) {
        const stop = Math.max(0, Math.min(m.stops - 1, Math.round(rail.scrollLeft / m.step)));
        if (stop !== slideRef.current) setSlide(stop);
      }
    };""", 'slide при чтении позиции')

rep("""      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [hold]);""",
    """      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [hold, metrics]);""", 'зависимости обработчика скролла')

rep("""  const advance = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
    scrollToIndex(atEnd ? 0 : Math.min(activeRef.current + 1, RAIL.length - 1));
  }, [scrollToIndex]);""",
    """  const advance = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
    const m = metrics();
    const last = (m ? m.stops : RAIL.length) - 1;
    scrollToIndex(atEnd ? 0 : Math.min(slideRef.current + 1, last));
  }, [metrics, scrollToIndex]);

  /* Стрелки на пк (пункт 11): по кругу, как у моделей в конфигураторе — с
     последней остановки «вперёд» возвращает к самому свежему отзыву. */
  const step = useCallback(
    (delta) => {
      const m = metrics();
      const stops = m ? m.stops : RAIL.length;
      hold();
      scrollToIndex((slideRef.current + delta + stops) % stops);
    },
    [hold, metrics, scrollToIndex]
  );""", 'стрелки и автопрокрутка по остановкам')

DOTS_OLD = """      <div className="reviews-foot">
        <div className="reviews-dots" role="tablist" aria-label="Отзывы">
          {RAIL.map((review, i) => (
            <button
              key={review.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Отзыв ${i + 1} из ${RAIL.length}`}
              className={`reviews-dot ${i === active ? 'is-active' : ''}`.trim()}
              onClick={() => {
                hold();
                scrollToIndex(i);
              }}
            />
          ))}
        </div>
"""

DOTS_NEW = """      <div className="reviews-foot">
        <div className="reviews-nav">
          <button
            type="button"
            className="arrow-btn"
            onClick={() => step(-1)}
            aria-label="Предыдущие отзывы"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="reviews-dots" role="tablist" aria-label="Отзывы">
            {RAIL.slice(0, slides).map((review, i) => (
              <button
                key={review.id}
                type="button"
                role="tab"
                aria-selected={i === slide}
                aria-label={`Отзывы ${i + 1} из ${slides}`}
                className={`reviews-dot ${i === slide ? 'is-active' : ''}`.trim()}
                onClick={() => {
                  hold();
                  scrollToIndex(i);
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="arrow-btn"
            onClick={() => step(1)}
            aria-label="Следующие отзывы"
          >
            <ChevronRight size={16} />
          </button>
        </div>
"""

rep(DOTS_OLD, DOTS_NEW, 'разметка стрелок и точек')

io.open(P, 'w', encoding='utf-8', newline='\n').write(s)

# ------------------------------------------------------------------- CSS ---
P = 'src/index.css'
s = io.open(P, encoding='utf-8').read()

rep("""/* Лента теперь на всех ширинах, значит и точки нужны везде (пункт 11) */
.reviews-dots {""",
    """/* Стрелки и точки стоят вместе: на пк лентой управляют стрелками, а точки
   показывают, сколько остановок осталось (пункт 11). */
.reviews-nav {
  display: flex;
  align-items: center;
  gap: 14px;
}

/* Лента теперь на всех ширинах, значит и точки нужны везде (пункт 11) */
.reviews-dots {""", 'css .reviews-nav')

rep("""/* Призыв оставить отзыв (стр. 07) */
.cta-block {
  display: grid;
  gap: 26px;
  justify-items: start;
}

""", "", 'css: убрал мёртвый .cta-block (пункт 22)')

io.open(P, 'w', encoding='utf-8', newline='\n').write(s)

for label in done:
    print('  +', label)
