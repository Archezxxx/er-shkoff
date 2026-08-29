import { useEffect } from 'react';

/* Новые правки 5 и 8: на пк раздел мягко «доводится» к месту, когда прокрутка
   останавливается рядом с границей разделов — но пользователь всегда главнее.

   Почему свой хук, а не CSS scroll-snap. Нативный `scroll-snap-type: proximity`
   на длинной странице из пяти экранов на пк заметно дрожал (правка 11): у точки
   прилипания браузер продолжал поддёргивать ленту, а у последнего раздела не
   отпускал к футеру (правка 5) — футер короче половины экрана и всегда попадал
   в зону притяжения предыдущего раздела. Ручная доводка это чинит:

     1. Срабатывает, только когда прокрутка ЗАМЕРЛА (пауза 160 мс). Во время
        движения не вмешивается вообще.
     2. Доводит, только если до границы меньше 42 % экрана: остановку на середине
        между разделами человек делает осознанно — туда не тянем.
     3. Низ страницы свободен: пока футер достаёт до экрана, доводки нет, до него
        всегда можно долистать (правка 5).
     4. Любое явное действие — колесо, палец, стрелки, пробел — мгновенно
        обрывает анимацию. Это и есть «чувство контроля» из правки 8.

   Только пк с мышью или трекпадом. На телефоне прокрутка свободная (правки 1 и
   10), при включённом «уменьшить анимацию» хук молчит. */
export default function useGentleSnap() {
  useEffect(() => {
    const fine = window.matchMedia('(min-width: 901px) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let idle = 0; // таймер паузы прокрутки
    let anim = 0; // rAF текущей доводки
    let animating = false;

    const active = () => fine.matches && !reduce.matches;

    /* Высота шапки живёт в CSS-переменной — читаем её, а не хардкодим */
    const headerPx = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
      const n = parseFloat(raw);
      return Number.isFinite(n) ? n : 0;
    };

    const stopAnim = () => {
      if (anim) cancelAnimationFrame(anim);
      anim = 0;
      animating = false;
    };

    /* Своя короткая доводка вместо scrollTo({ behavior: 'smooth' }): её можно
       оборвать на любом кадре, как только человек тронул прокрутку (правка 8). */
    const glide = (to) => {
      const from = window.scrollY;
      const dist = to - from;
      if (Math.abs(dist) < 2) return;
      const dur = 380;
      let t0 = 0;
      animating = true;
      const ease = (x) => 1 - Math.pow(1 - x, 3); // easeOutCubic — мягкий доезд
      const frame = (t) => {
        if (!t0) t0 = t;
        const p = Math.min(1, (t - t0) / dur);
        window.scrollTo(0, Math.round(from + dist * ease(p)));
        if (p < 1 && animating) anim = requestAnimationFrame(frame);
        else stopAnim();
      };
      anim = requestAnimationFrame(frame);
    };

    const settle = () => {
      if (!active() || animating) return;
      const doc = document.documentElement;
      const vh = doc.clientHeight;
      const header = headerPx();

      /* Правка 5: пока футер в пределах экрана, низ страницы не трогаем */
      if (doc.scrollHeight - (window.scrollY + vh) < vh * 0.75) return;

      let best = null;
      let bestDist = Infinity;
      document.querySelectorAll('.section-screen').forEach((section) => {
        /* насколько верх раздела ниже (или выше) линии под шапкой */
        const delta = section.getBoundingClientRect().top - header;
        const d = Math.abs(delta);
        if (d < bestDist) {
          bestDist = d;
          best = delta;
        }
      });
      if (best === null) return;

      /* уже на месте — нечего доводить; далеко — человек «в пути», не мешаем */
      if (bestDist <= 6 || bestDist > vh * 0.42) return;

      glide(window.scrollY + best);
    };

    const onScroll = () => {
      if (animating) return; // свои же кадры прокрутки за паузу не считаем
      clearTimeout(idle);
      idle = setTimeout(settle, 160);
    };

    /* Явное намерение прокрутить — немедленно уступаем и ждём новой паузы */
    const yieldToUser = () => {
      stopAnim();
      clearTimeout(idle);
      idle = setTimeout(settle, 160);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', yieldToUser, { passive: true });
    window.addEventListener('touchstart', yieldToUser, { passive: true });
    window.addEventListener('keydown', yieldToUser);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', yieldToUser);
      window.removeEventListener('touchstart', yieldToUser);
      window.removeEventListener('keydown', yieldToUser);
      clearTimeout(idle);
      stopAnim();
    };
  }, []);
}
