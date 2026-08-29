import { useEffect } from 'react';

/* Айфон на главной уезжает вниз, пока листаешь страницу (пункт 17), и по новой
   правке 1 должен опускаться дальше — почти до конфигуратора, а не замирать на
   первых пикселях.

   Как это работает. На каждом кадре прокрутки считаем, насколько экран сдвинулся
   от верха документа, и записываем сдвиг телефона в CSS-переменную --shift на
   самом элементе. Дальше всё делает CSS: transform по этой переменной.

   Почему через переменную и rAF, а не через состояние React. Прокрутка сыплет
   событиями десятками в секунду; если на каждое просить перерисовку дерева,
   анимация начнёт заикаться именно там, где должна быть плавной (правка 11).
   Здесь React в прокрутке не участвует вообще — меняется одно свойство одного
   узла, кадр в кадр со скроллом, без догоняющей интерполяции: телефон привязан
   к пальцу, поэтому и не «дрожит».

   Почему не animation-timeline: scroll(). Он бы дал то же самое без скрипта, но
   Safari его до сих пор не понимает, а на телефоне это половина посетителей.

   factor — доля прокрутки, на которую сдвигается элемент; max — жёсткий предел в
   пикселях; capVh — тот же предел, но как доля высоты экрана, чтобы на любом
   экране телефон уходил вниз примерно до следующего раздела, а не за его край.
   Итоговый предел — меньшее из двух. При включённом «уменьшить анимацию» хук
   молчит. */
export default function useScrollShift(ref, factor = 0.55, max = 620, capVh = 0.62) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let frame = 0;
    /* Прокрутка, с которой начинается сдвиг: как только элемент показался в
       кадре. Считаем по offsetTop, а не по getBoundingClientRect: rect уже
       учитывает наш же transform, и замер начал бы гоняться за собственным
       результатом. */
    let start = 0;
    /* Предел сдвига в пикселях — меньшее из max и доли экрана (capVh). Пересчёт
       на resize: и высота кадра, и раскладка меняются. */
    let limit = max;

    const measure = () => {
      let el = node;
      let top = 0;
      while (el) {
        top += el.offsetTop;
        el = el.offsetParent;
      }
      start = Math.max(0, top - document.documentElement.clientHeight);
      limit = Math.min(max, Math.round(document.documentElement.clientHeight * capVh));
    };

    const paint = () => {
      frame = 0;
      /* Отсчёт от момента, как элемент появился в кадре: у первого экрана это
         ноль, и телефон едет с первого же пикселя прокрутки; у элемента в
         середине страницы эффект включается, только когда его видно. */
      const passed = Math.max(0, window.scrollY - start);
      const shift = Math.min(limit, passed * factor);

      node.style.setProperty('--shift', `${Math.round(shift * 10) / 10}px`);
      /* Заодно доля пути — по ней CSS гасит тень и чуть уменьшает телефон */
      node.style.setProperty('--shift-progress', String(limit ? Math.min(1, shift / limit) : 0));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    /* Поворот экрана и смена размера окна меняют и высоту кадра, и раскладку */
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (frame) cancelAnimationFrame(frame);
      node.style.removeProperty('--shift');
      node.style.removeProperty('--shift-progress');
    };
  }, [ref, factor, max, capVh]);
}
