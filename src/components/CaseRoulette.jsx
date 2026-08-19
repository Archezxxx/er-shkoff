import { useCallback, useEffect, useRef, useState } from 'react';

/* Рулетка выбора вида чехла (пункт 8: «крутишь, и посередине выбранный вариант»).
   Заменила ленту из шести ячеек — та занимала отдельный экран.

   Сделано на нативном скролле со scroll-snap, а не на драг-логике: так на
   телефоне бесплатно достаётся правильная инерция и «доводка» до ячейки.
   Выбранным считается тот вариант, чей центр ближе всего к центру дорожки.

   Две вещи, на которых такая карусель обычно ломается:
   — обработчик скролла дёргает onChange на каждый пиксель. Поэтому читаем
     позицию раз в кадр через requestAnimationFrame и сообщаем наружу только
     когда вариант реально сменился;
   — внешняя смена value заставляет доехать до нужной ячейки, докрутка снова
     будит обработчик скролла, и они гоняют друг друга по кругу. Поэтому на
     время программной прокрутки поднимаем флаг programmatic. */

/* Пока рулетку не тронули, она сама показывает варианты — по одному раз в пять
   секунд. Это витрина, а не выбор за пользователя: первое же касание, колесо
   или стрелка на клавиатуре выключают автосмену насовсем. Иначе рулетка
   меняла бы уже выбранный чехол (а с ним цену и превью) у человека, который
   просто задумался — здесь ведь собирают конкретный заказ. */
const INTERVAL = 5000;

/* Крайние ячейки доезжают до центра за счёт padding-inline у дорожки (в CSS),
   поэтому спейсеры не нужны и вся геометрия остаётся честной. */
export default function CaseRoulette({ items, value, onChange, label }) {
  const trackRef = useRef(null);
  const cellsRef = useRef([]);
  const frameRef = useRef(0);
  const programmatic = useRef(false);
  const unlockRef = useRef(0);
  const mounted = useRef(false);

  /* Автосмена выключена навсегда после первого касания */
  const [engaged, setEngaged] = useState(false);
  const [inView, setInView] = useState(false);

  /* value в ref — чтобы обработчик скролла не пересоздавался на каждый рендер */
  const valueRef = useRef(value);
  valueRef.current = value;

  const index = items.findIndex((item) => item.id === value?.id);
  const indexRef = useRef(index);
  indexRef.current = index;

  /* Какая ячейка сейчас ближе всего к центру дорожки */
  const nearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return -1;

    const middle = track.scrollLeft + track.clientWidth / 2;
    let best = -1;
    let bestGap = Infinity;

    cellsRef.current.forEach((cell, i) => {
      if (!cell) return;
      const gap = Math.abs(cell.offsetLeft + cell.offsetWidth / 2 - middle);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    });

    return best;
  }, []);

  const scrollToIndex = useCallback((i, smooth) => {
    const track = trackRef.current;
    const cell = cellsRef.current[i];
    if (!track || !cell) return;

    const left = cell.offsetLeft - (track.clientWidth - cell.offsetWidth) / 2;

    programmatic.current = true;
    track.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });

    clearTimeout(unlockRef.current);
    unlockRef.current = setTimeout(() => {
      programmatic.current = false;
    }, smooth ? 480 : 80);
  }, []);

  /* Скролл руками — определяем центральную ячейку и сообщаем наружу */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const read = () => {
      frameRef.current = 0;
      if (programmatic.current) return;

      const i = nearestIndex();
      if (i < 0) return;

      const next = items[i];
      if (next && next.id !== valueRef.current?.id) onChange(next);
    };

    const onScroll = () => {
      if (!frameRef.current) frameRef.current = requestAnimationFrame(read);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [items, onChange, nearestIndex]);

  /* value сменился извне (клик по ячейке, автосмена, клавиатура) — доезжаем */
  useEffect(() => {
    if (index < 0) return;

    /* Уже в центре — не трогаем, иначе перебьём инерцию пальца */
    if (mounted.current && nearestIndex() === index) return;

    const smooth =
      mounted.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    scrollToIndex(index, smooth);
    mounted.current = true;
  }, [index, nearestIndex, scrollToIndex]);

  /* За пределами экрана рулетка стоит: иначе, докрутив до конфигуратора,
     попадёшь на случайный чехол вместо того, с которого раздел начинался. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4
    });

    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  /* Таймер намеренно не зависит от items/onChange/index: иначе любой рендер
     родителя пересоздавал бы интервал и отсчёт пяти секунд начинался бы заново —
     автосмена в такой связке может не сработать ни разу. Всё изменчивое читаем
     из ref в момент тика, поэтому такт ровный. */
  const liveRef = useRef({ items, onChange });
  liveRef.current = { items, onChange };

  useEffect(() => {
    if (engaged || !inView) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const timer = setInterval(() => {
      const { items: list, onChange: change } = liveRef.current;
      const at = indexRef.current;
      if (list.length < 2 || at < 0) return;
      change(list[(at + 1) % list.length]);
    }, INTERVAL);

    return () => clearInterval(timer);
  }, [engaged, inView]);

  useEffect(() => () => clearTimeout(unlockRef.current), []);

  const stop = useCallback(() => setEngaged(true), []);

  const step = (delta) => {
    if (index < 0) return;
    const next = (index + delta + items.length) % items.length;
    onChange(items[next]);
  };

  const onKeyDown = (event) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1 };

    if (moves[event.key]) {
      event.preventDefault();
      stop();
      step(moves[event.key]);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      stop();
      onChange(items[0]);
    } else if (event.key === 'End') {
      event.preventDefault();
      stop();
      onChange(items[items.length - 1]);
    }
  };

  return (
    <div className="roulette">
      <div className="roulette-head">
        <span className="label">{label}</span>
      </div>

      <div className="roulette-viewport">
        <div
          className="roulette-track"
          ref={trackRef}
          role="listbox"
          aria-label={label}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={stop}
          onWheel={stop}
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={i === index}
              className={`roulette-cell ${i === index ? 'is-active' : ''}`.trim()}
              ref={(node) => {
                cellsRef.current[i] = node;
              }}
              onClick={() => {
                stop();
                onChange(item);
              }}
            >
              <img src={item.image} alt="" loading="lazy" />
              <span className="roulette-cell-title">{item.word1}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
