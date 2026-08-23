import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/* Рулетка выбора вида чехла: крутишь, и посередине оказывается выбранный вариант.

   Сделано на нативном скролле со scroll-snap, а не на драг-логике: так на
   телефоне бесплатно достаётся правильная инерция и «доводка» до ячейки.

   Пункт 16 — рулетка бесконечная. Список чехлов выкладывается в дорожку пять раз
   подряд, работа идёт в центральном прогоне, а два прогона слева и два справа —
   это запас хода. Как только прокрутка успокоилась, дорожка бесшумно
   переставляется на такую же по виду ячейку центрального прогона: картинка под
   пальцем не меняется, а запас хода снова полный с обеих сторон. Поэтому крутить
   можно сколько угодно и в любую сторону, конца у ленты нет.

   Переставлять позицию можно только после того, как прокрутка остановилась:
   сделать это в момент инерции — значит оборвать её на полпути. Отсюда таймер
   SETTLE.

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

/* Сколько раз список повторён в дорожке и с какого прогона начинается работа.
   Пять прогонов по шесть чехлов — это два полных списка запаса в каждую сторону,
   больше, чем успевает пролететь самый резкий флик. */
const RUNS = 5;
const HOME_RUN = 2;

/* Сколько тишины считать остановкой прокрутки, мс */
const SETTLE = 170;

/* Крайние ячейки доезжают до центра за счёт padding-inline у дорожки (в CSS),
   поэтому спейсеры не нужны и вся геометрия остаётся честной. */
export default function CaseRoulette({ items, value, onChange, label }) {
  const trackRef = useRef(null);
  const cellsRef = useRef([]);
  const frameRef = useRef(0);
  const programmatic = useRef(false);
  const unlockRef = useRef(0);
  const settleRef = useRef(0);
  const mounted = useRef(false);

  /* Автосмена выключена навсегда после первого касания */
  const [engaged, setEngaged] = useState(false);
  const [inView, setInView] = useState(false);

  const count = items.length;

  /* Дорожка: список, повторённый RUNS раз. Ключ несёт номер прогона, иначе React
     переиспользовал бы узлы между прогонами и ссылки в cellsRef разъехались. */
  const cells = useMemo(
    () =>
      Array.from({ length: RUNS * count }, (_, k) => ({
        key: `${Math.floor(k / count)}-${items[k % count].id}`,
        item: items[k % count],
        run: Math.floor(k / count)
      })),
    [items, count]
  );

  /* value в ref — чтобы обработчик скролла не пересоздавался на каждый рендер */
  const valueRef = useRef(value);
  valueRef.current = value;

  const index = items.findIndex((item) => item.id === value?.id);
  const indexRef = useRef(index);
  indexRef.current = index;

  /* Какая ячейка дорожки сейчас ближе всего к центру */
  const nearestCell = useCallback(() => {
    const track = trackRef.current;
    if (!track) return -1;

    const middle = track.scrollLeft + track.clientWidth / 2;
    let best = -1;
    let bestGap = Infinity;

    cellsRef.current.forEach((cell, k) => {
      if (!cell) return;
      const gap = Math.abs(cell.offsetLeft + cell.offsetWidth / 2 - middle);
      if (gap < bestGap) {
        bestGap = gap;
        best = k;
      }
    });

    return best;
  }, []);

  const scrollToCell = useCallback((k, smooth) => {
    const track = trackRef.current;
    const cell = cellsRef.current[k];
    if (!track || !cell) return;

    const left = cell.offsetLeft - (track.clientWidth - cell.offsetWidth) / 2;

    programmatic.current = true;
    track.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });

    clearTimeout(unlockRef.current);
    unlockRef.current = setTimeout(
      () => {
        programmatic.current = false;
      },
      smooth ? 480 : 80
    );
  }, []);

  /* Возврат в центральный прогон. Перескок мгновенный и на такую же по виду
     ячейку, поэтому на экране ничего не меняется — только снова появляется
     запас хода в обе стороны. */
  const recentre = useCallback(() => {
    const k = nearestCell();
    if (k < 0) return;

    const home = HOME_RUN * count + (k % count);
    if (home !== k) scrollToCell(home, false);
  }, [count, nearestCell, scrollToCell]);

  /* Ближайшая к текущей позиции ячейка нужного вида: благодаря ей шаг с
     последнего чехла на первый едет вперёд на одну ячейку, а не отматывает
     всю ленту назад. */
  const nearestCellFor = useCallback(
    (want) => {
      const here = nearestCell();
      if (here < 0) return HOME_RUN * count + want;

      const run = Math.round((here - want) / count);
      const clamped = Math.min(Math.max(run, 0), RUNS - 1);
      return clamped * count + want;
    },
    [count, nearestCell]
  );

  /* Скролл руками — определяем центральную ячейку и сообщаем наружу */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const read = () => {
      frameRef.current = 0;
      if (programmatic.current) return;

      const k = nearestCell();
      if (k < 0) return;

      const next = items[k % count];
      if (next && next.id !== valueRef.current?.id) onChange(next);
    };

    const onScroll = () => {
      if (!frameRef.current) frameRef.current = requestAnimationFrame(read);

      /* Прокрутка кончилась — тихо возвращаемся в центральный прогон */
      clearTimeout(settleRef.current);
      settleRef.current = setTimeout(recentre, SETTLE);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      clearTimeout(settleRef.current);
    };
  }, [items, count, onChange, nearestCell, recentre]);

  /* value сменился извне (клик по ячейке, автосмена, клавиатура) — доезжаем */
  useEffect(() => {
    if (index < 0) return;

    /* Уже в центре — не трогаем, иначе перебьём инерцию пальца */
    if (mounted.current && nearestCell() % count === index) return;

    const smooth =
      mounted.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    scrollToCell(mounted.current ? nearestCellFor(index) : HOME_RUN * count + index, smooth);
    mounted.current = true;
  }, [index, count, nearestCell, nearestCellFor, scrollToCell]);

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

  useEffect(
    () => () => {
      clearTimeout(unlockRef.current);
      clearTimeout(settleRef.current);
    },
    []
  );

  const stop = useCallback(() => setEngaged(true), []);

  const step = (delta) => {
    if (index < 0) return;
    onChange(items[(index + delta + count) % count]);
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
      onChange(items[count - 1]);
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
          {cells.map((cell, k) => {
            /* Скринридеру дорожку показываем один раз: прогоны-запас были бы для
               него пятью копиями одного и того же списка. */
            const real = cell.run === HOME_RUN;
            const active = k % count === index;

            return (
              <button
                key={cell.key}
                type="button"
                role={real ? 'option' : undefined}
                aria-selected={real ? active : undefined}
                aria-hidden={real ? undefined : 'true'}
                tabIndex={-1}
                className={`roulette-cell ${active ? 'is-active' : ''}`.trim()}
                ref={(node) => {
                  cellsRef.current[k] = node;
                }}
                onClick={() => {
                  stop();
                  onChange(cell.item);
                }}
              >
                <img src={cell.item.image} alt="" loading="lazy" />
                <span className="roulette-cell-title">{cell.item.word1}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
