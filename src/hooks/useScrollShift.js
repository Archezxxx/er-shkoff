import { useEffect, useRef } from 'react';

/* Пункт 17: айфон на главной уезжает вниз, пока листаешь страницу.

   Как это работает. На каждом кадре прокрутки считаем, насколько экран сдвинулся
   от верха документа, и записываем сдвиг телефона в CSS-переменную --shift на
   самом элементе. Дальше всё делает CSS: transform по этой переменной.

   Почему через переменную и rAF, а не через состояние React. Прокрутка сыплет
   событиями десятками в секунду; если на каждое просить перерисовку дерева,
   анимация начнёт заикаться именно там, где должна быть плавной. Здесь React в
   прокрутке не участвует вообще — меняется одно свойство одного узла.

   Почему не animation-timeline: scroll(). Он бы дал то же самое без скрипта, но
   Safari его до сих пор не понимает, а на телефоне это половина посетителей.

   factor — доля прокрутки, на которую сдвигается элемент; max — предел в
   пикселях, чтобы на длинной странице телефон не уехал в бесконечность.
   При включённом «уменьшить анимацию» хук молчит. */
export default function useScrollShift(ref, factor = 0.3, max = 220) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let frame = 0;
    /* Прокрутка, на которой сдвиг начинается: как только элемент показался в
       кадре. Считаем по offsetTop, а не по getBoundingClientRect: rect уже
       учитывает наш же transform, и замер начал бы гоняться за собственным
       результатом. */
    let start = 0;

    const measure = () => {
      let el = node;
      let top = 0;
      while (el) {
        top += el.offsetTop;
        el = el.offsetParent;
      }
      start = Math.max(0, top - document.documentElement.clientHeight);
    };

    const paint = () => {
      frame = 0;
      /* Пункт 17. Раньше отсчёт шёл от offsetTop самого элемента, и на телефоне
         телефон-картинка стояла неподвижно первые ~210px прокрутки — то есть
         ровно тогда, когда на неё и смотрят: сдвиг начинался, когда герой уже
         уезжал за верхний край. Теперь отсчёт от того момента, как элемент
         появился в кадре: у первого экрана это ноль, и телефон едет с первого
         же пикселя прокрутки, а у элемента в середине страницы эффект по-прежнему
         включается, только когда его видно. */
      const passed = Math.max(0, window.scrollY - start);
      const shift = Math.min(max, passed * factor);

      node.style.setProperty('--shift', `${Math.round(shift * 10) / 10}px`);
      /* Заодно доля пути — по ней CSS гасит тень и чуть уменьшает телефон */
      node.style.setProperty('--shift-progress', String(Math.min(1, shift / max)));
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
  }, [ref, factor, max]);
}
