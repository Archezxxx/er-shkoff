import { useCallback, useEffect, useRef, useState } from 'react';
import ReviewCard from './ReviewCard';
import { REVIEWS, REVIEWS_SECTION } from '../data/content';

/* Отзывы на главной (пункт 17).

   На телефоне — лента, которая листается сама: свежие отзывы идут первыми,
   снизу точки и кнопка «Посмотреть все отзывы» с фильтрами по оценкам.
   На большом экране автопрокрутка ни к чему — там просто три карточки в ряд
   (лишние прячет CSS, чтобы раздел укладывался в один экран, пункт 3).

   Автопрокрутка сделана нативным scroll-snap, как и рулетка чехлов: на телефоне
   так бесплатно достаётся правильная инерция. Она молчит, когда пользователь
   сам листает, когда раздел за пределами экрана и когда система просит
   уменьшить анимацию. */

const INTERVAL = 5500;
const HOLD = 7000; /* пауза после того, как ленту крутнули рукой */
const MOBILE = '(max-width: 900px)';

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
  const [mobile, setMobile] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  activeRef.current = active;
  pausedRef.current = paused;

  useEffect(() => {
    const query = window.matchMedia(MOBILE);
    const sync = (event) => setMobile(event.matches);

    setMobile(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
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
    rail.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });

    clearTimeout(unlockRef.current);
    unlockRef.current = setTimeout(
      () => {
        programmatic.current = false;
      },
      smooth ? 520 : 80
    );
  }, []);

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
    };

    const onScroll = () => {
      if (!frameRef.current) frameRef.current = requestAnimationFrame(read);
    };

    rail.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      rail.removeEventListener('scroll', onScroll);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [hold]);

  useEffect(() => {
    if (!mobile || !inView || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const timer = setInterval(() => {
      scrollToIndex((activeRef.current + 1) % RAIL.length);
    }, INTERVAL);

    return () => clearInterval(timer);
  }, [mobile, inView, paused, scrollToIndex]);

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

        <button type="button" className="btn btn-outline reviews-all" onClick={onAll}>
          {REVIEWS_SECTION.all}
        </button>
      </div>
    </div>
  );
}
