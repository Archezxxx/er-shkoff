import { useEffect, useRef } from 'react';

/* Свайп вправо = «назад» на один раздел.

   Пункт 4: жест был, но начинался строго от кромки — 28px от левого края. На
   телефоне в эту полосу почти не попасть: там же системный жест «назад»
   браузера, а палец обычно ложится ближе к середине. Поэтому жест не работал
   ни разу. Теперь тянуть можно из левой половины экрана, а от случайных
   срабатываний защищает не узкая кромка, а сам характер движения: провести
   нужно заметно дальше (треть ширины экрана, но не меньше 90px) и явно
   горизонтальнее, чем вертикально. Плюс жест молчит там, где горизонтальное
   движение уже занято — внутри рулетки, лент и полей ввода.

   Тонкости, из-за которых жест обычно и ломается:
   — тянуть должно быть можно из зоны, куда реально попадает палец;
   — если палец лёг на что-то, что само скроллится по X (рулетка чехлов, лента
     отзывов), жест обязан промолчать — иначе листание карусели уводит со страницы;
   — движение должно быть заметно горизонтальнее вертикального, иначе жест
     срабатывает при обычной прокрутке вниз;
   — мультитач (щипок для зума) не жест.

   Слушатели пассивные: preventDefault здесь не нужен, а без него прокрутка
   остаётся плавной. Прогресс жеста уезжает в CSS-переменную --swipe-back,
   чтобы подсказка у кромки жила стилями, а не ре-рендерами. */

/* Доля ширины экрана, из которой можно начинать. Половина — чтобы жест не
   мешал листать что-либо в правой части страницы. */
const START_ZONE = 0.5;
/* Сколько протащить, чтобы сработало: треть экрана, но в разумных границах.
   На 390px это 130px — заметное движение, случайно столько не проводят. */
const MIN_DISTANCE = 90;
const MAX_DISTANCE = 190;
const SLOPE = 1.6; /* во сколько раз горизонталь должна опережать вертикаль */
/* Пока палец не прошёл столько, направление жеста считать рано: на первых
   пикселях dx и dy — это дрожание руки, и любое сравнение их отсеет верный
   жест. */
const DEADZONE = 12;
const TIMEOUT = 1000; /* дольше — уже не свайп, а задумчивое перетаскивание, мс */

/* Поля ввода не трогаем: там горизонтальное движение — это выделение текста */
const TYPING = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/* Ищем среди родителей что-нибудь, что само прокручивается по горизонтали */
const insideScrollerX = (node) => {
  let el = node instanceof Element ? node : null;

  while (el && el !== document.body) {
    if (el.dataset?.noSwipeBack !== undefined) return true;

    if (el.scrollWidth > el.clientWidth + 2) {
      const overflow = getComputedStyle(el).overflowX;
      if (overflow === 'auto' || overflow === 'scroll') return true;
    }

    el = el.parentElement;
  }

  return false;
};

export default function useEdgeSwipeBack(onBack, enabled = true) {
  /* Колбэк держим в ref, чтобы не переподписываться на каждый рендер */
  const handler = useRef(onBack);
  handler.current = onBack;

  useEffect(() => {
    if (!enabled) return undefined;

    const root = document.documentElement;
    let active = false;
    let startX = 0;
    let startY = 0;
    let startedAt = 0;
    let distance = MIN_DISTANCE;

    const reset = () => {
      active = false;
      root.style.removeProperty('--swipe-back');
    };

    const onStart = (event) => {
      if (event.touches.length !== 1) return reset();

      const touch = event.touches[0];
      if (touch.clientX > window.innerWidth * START_ZONE) return undefined;
      if (TYPING.has(event.target?.tagName)) return undefined;
      if (insideScrollerX(event.target)) return undefined;

      active = true;
      startX = touch.clientX;
      startY = touch.clientY;
      startedAt = event.timeStamp;
      distance = Math.min(
        MAX_DISTANCE,
        Math.max(MIN_DISTANCE, Math.round(window.innerWidth / 3))
      );
      return undefined;
    };

    const onMove = (event) => {
      if (!active) return;

      if (event.touches.length !== 1) {
        reset();
        return;
      }

      const touch = event.touches[0];
      const dx = touch.clientX - startX;
      const dy = Math.abs(touch.clientY - startY);

      /* Пока не вышли из мёртвой зоны, о направлении не судим */
      if (Math.max(Math.abs(dx), dy) < DEADZONE) return;

      /* Потянули влево или ушли вертикально — жест отменяется.

         Сравнение именно такое: горизонталь должна опережать вертикаль в SLOPE
         раз. Обратное условие (dy > dx * SLOPE) пропускало жест, у которого
         вертикаль в полтора раза больше горизонтали — то есть обычную прокрутку
         вниз с уводом руки вправо, и человека кидало на раздел назад посреди
         чтения страницы (пункт 4). */
      if (dx < 0 || Math.abs(dx) < dy * SLOPE) {
        reset();
        return;
      }

      root.style.setProperty('--swipe-back', String(Math.min(1, dx / distance)));
    };

    const onEnd = (event) => {
      if (!active) return;

      const touch = event.changedTouches[0];
      const dx = touch ? touch.clientX - startX : 0;
      const dy = touch ? Math.abs(touch.clientY - startY) : 0;
      const quick = event.timeStamp - startedAt < TIMEOUT;

      reset();

      if (quick && dx >= distance && Math.abs(dx) >= dy * SLOPE) {
        handler.current?.();
      }
    };

    const opts = { passive: true };
    window.addEventListener('touchstart', onStart, opts);
    window.addEventListener('touchmove', onMove, opts);
    window.addEventListener('touchend', onEnd, opts);
    window.addEventListener('touchcancel', reset, opts);

    return () => {
      window.removeEventListener('touchstart', onStart, opts);
      window.removeEventListener('touchmove', onMove, opts);
      window.removeEventListener('touchend', onEnd, opts);
      window.removeEventListener('touchcancel', reset, opts);
      reset();
    };
  }, [enabled]);
}
