import { useEffect, useRef } from 'react';

/* Свайп от левой кромки экрана = «назад» (как в iOS).

   Тонкости, из-за которых жест обычно и ломается:
   — начинать нужно строго у кромки, иначе он крадёт обычные горизонтальные свайпы;
   — если палец лёг на что-то, что само скроллится по X (рулетка чехлов, лента
     отзывов), жест обязан промолчать — иначе листание карусели уводит со страницы;
   — движение должно быть заметно горизонтальнее вертикального, иначе жест
     срабатывает при обычной прокрутке вниз;
   — мультитач (щипок для зума) не жест.

   Слушатели пассивные: preventDefault здесь не нужен, а без него прокрутка
   остаётся плавной. Прогресс жеста уезжает в CSS-переменную --swipe-back,
   чтобы подсказка у кромки жила стилями, а не ре-рендерами. */

const EDGE = 28; /* ширина зоны у кромки, px */
const DISTANCE = 72; /* сколько протащить, чтобы сработало, px */
const SLOPE = 1.2; /* во сколько раз горизонталь должна опережать вертикаль */
const TIMEOUT = 800; /* дольше — уже не свайп, а задумчивое перетаскивание, мс */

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

    const reset = () => {
      active = false;
      root.style.removeProperty('--swipe-back');
    };

    const onStart = (event) => {
      if (event.touches.length !== 1) return reset();

      const touch = event.touches[0];
      if (touch.clientX > EDGE) return undefined;
      if (insideScrollerX(event.target)) return undefined;

      active = true;
      startX = touch.clientX;
      startY = touch.clientY;
      startedAt = event.timeStamp;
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

      /* Потянули влево или ушли вертикально — жест отменяется */
      if (dx < 0 || dy > Math.abs(dx) * SLOPE) {
        reset();
        return;
      }

      root.style.setProperty('--swipe-back', String(Math.min(1, dx / DISTANCE)));
    };

    const onEnd = (event) => {
      if (!active) return;

      const touch = event.changedTouches[0];
      const dx = touch ? touch.clientX - startX : 0;
      const dy = touch ? Math.abs(touch.clientY - startY) : 0;
      const quick = event.timeStamp - startedAt < TIMEOUT;

      reset();

      if (quick && dx >= DISTANCE && dy <= Math.abs(dx) * SLOPE) {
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
