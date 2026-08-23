import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ReviewCard from './ReviewCard';
import { REVIEWS, REVIEWS_SECTION } from '../data/content';

/* Отзывы на главной: лента, которая листается сама. Свежие отзывы идут первыми,
   снизу точки и кнопка «Посмотреть все отзывы» с фильтрами по оценкам.

   Пункт 11 — карусель теперь и на пк. Раньше на большом экране это была
   неподвижная сетка из трёх карточек, а три остальных прятал CSS: до половины
   свежих отзывов с компьютера было просто не добраться. Разметка и логика были
   одни и те же, отличалось только оформление, поэтому карусель включилась на всех
   ширинах — на пк в кадре три карточки, на телефоне одна, листается и то и
   другое одинаково.

   Автопрокрутка сделана нативным scroll-snap, как и рулетка чехлов: на телефоне
   так бесплатно достаётся правильная инерция. Она молчит, когда пользователь
   сам листает, когда раздел за пределами экрана и когда система просит
   уменьшить анимацию. */

const INTERVAL = 5500;
const HOLD = 7000; /* пауза после того, как ленту крутнули рукой */

/* Свежие первыми. Строки 'YYYY-MM-DD' сравниваются лексикографически. */
const fresh = [...REVIEWS].sort((a, b) => b.date.localeCompare(a.date));

/* В ленте — шесть свежих, остальные на странице отзывов: девять точек под
   лентой читаются как мусор, а на телефоне до конца всё равно долистывают редко. */
const RAIL = fresh.slice(0, 6);

export default function ReviewsRail({ onAll }) {
  const railRef = useRef(null);
  const cardsRef = useRef([]);
  const frameRef = useRef(0);
  const unlockRef = useRef(0);
  const resumeRef = useRef(0);
  const programmatic = useRef(false);
  const activeRef = useRef(0);
  const pausedRef = useRef(false);

  const [active, setActive] = useState(0);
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

  /* За пределами экрана лента стоит: иначе, вернувшись к разделу, попадёшь на
     случайный отзыв вместо самого свежего. */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );

    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  /* Число остановок зависит от ширины: поворот экрана и смена размера окна его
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

  /* Ячейку двигаем по фактической геометрии, а не по offsetLeft: так расчёт не
     зависит от того, кто в вёрстке оказался offsetParent'ом. */
  const scrollToIndex = useCallback((i, smooth = true) => {
    const rail = railRef.current;
    const card = cardsRef.current[i];
    if (!rail || !card) return;

    const left =
      rail.scrollLeft + card.getBoundingClientRect().left - rail.getBoundingClientRect().left;

    programmatic.current = true;
    setActive(i);
    setSlide((prev) => {
      const m = metrics();
      return m ? Math.min(i, m.stops - 1) : prev;
    });
    rail.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });

    clearTimeout(unlockRef.current);
    unlockRef.current = setTimeout(
      () => {
        programmatic.current = false;
      },
      smooth ? 520 : 80
    );
  }, [metrics]);

  /* Рука на ленте — автопрокрутка ждёт, а не выдёргивает карточку из-под пальца */
  const hold = useCallback(() => {
    if (!pausedRef.current) setPaused(true);
    clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => setPaused(false), HOLD);
  }, []);

  /* Читаем позицию раз в кадр: обработчик скролла иначе дёргает setState на
     каждый пиксель. Активной считается карточка, чей центр ближе к центру ленты. */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;

    const read = () => {
      frameRef.current = 0;
      if (programmatic.current) return;

      hold();

      const middle = rail.scrollLeft + rail.clientWidth / 2;
      let best = 0;
      let bestGap = Infinity;

      cardsRef.current.forEach((card, i) => {
        if (!card) return;
        const gap = Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle);
        if (gap < bestGap) {
          bestGap = gap;
          best = i;
        }
      });

      if (best !== activeRef.current) setActive(best);

      const m = metrics();
      if (m) {
        const stop = Math.max(0, Math.min(m.stops - 1, Math.round(rail.scrollLeft / m.step)));
        if (stop !== slideRef.current) setSlide(stop);
      }
    };

    const onScroll = () => {
      if (!frameRef.current) frameRef.current = requestAnimationFrame(read);
    };

    rail.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      rail.removeEventListener('scroll', onScroll);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [hold, metrics]);

  /* Шаг вперёд считаем по фактической прокрутке, а не по остатку от деления: на
     пк в кадре три карточки, и до индексов последних двух центр ленты никогда не
     доходит — автопрокрутка на таком остатке встала бы у правого края. Дошли до
     конца — возвращаемся к самому свежему отзыву. */
  const advance = useCallback(() => {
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
  );

  useEffect(() => {
    if (!inView || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const timer = setInterval(advance, INTERVAL);
    return () => clearInterval(timer);
  }, [inView, paused, advance]);

  useEffect(
    () => () => {
      clearTimeout(unlockRef.current);
      clearTimeout(resumeRef.current);
    },
    []
  );

  return (
    <div className="reviews">
      <div
        className="reviews-rail"
        ref={railRef}
        onPointerDown={hold}
        onPointerEnter={hold}
        onWheel={hold}
        onFocus={hold}
        aria-label={REVIEWS_SECTION.eyebrow}
      >
        {RAIL.map((review, i) => (
          <ReviewCard
            key={review.id}
            review={review}
            className={i === active ? 'is-active' : ''}
            cellRef={(node) => {
              cardsRef.current[i] = node;
            }}
          />
        ))}
      </div>

      <div className="reviews-foot">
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

        <button type="button" className="btn btn-outline reviews-all" onClick={onAll}>
          {REVIEWS_SECTION.all}
        </button>
      </div>
    </div>
  );
}
