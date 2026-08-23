import { useEffect, useRef, useState } from 'react';

/* Кастомный курсор-кружок из макетов. На тач-устройствах не показывается.

   Пункт 13: на части машин кружок в каталоге начинал жить своей жизнью — над
   карточкой чехла то раздувался, то схлопывался в точку и заметно отставал от
   мыши. Причин было три, и все три здесь закрыты.

   1. Прошлая версия дёргала setState на каждое движение мыши, то есть просила
      React перерисовать дерево несколько десятков раз в секунду. На каталоге,
      где висят карточки с картинками и паттерн, кадры на это не хватало —
      отсюда рывки. Теперь координаты и класс пишутся прямо в узел, реакт в
      движении мыши вообще не участвует.
   2. Класс is-hot ставился по каждому событию. Пока курсор идёт по карточке, под
      ним попеременно оказываются то картинка, то сама кнопка, и на каждой смене
      цели переход transform: scale перезапускался с середины — визуально кружок
      как раз «схлопывался и дёргался». Теперь состояние меняется только когда
      сменилась ближайшая интерактивная цель, а не любой элемент под курсором.
   3. Медиазапрос (hover: hover) на ноутбуках с тачскрином правдив, поэтому
      кружок включался и там, а касания приходили как pointermove и швыряли его
      по экрану. Теперь события не от мыши кружок скрывают. */
export default function DotCursor() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    setEnabled(true);

    /* Последняя цель, по которой считали «горячесть», и последнее значение —
       чтобы не трогать className, когда ничего не изменилось */
    let lastTarget = null;
    let lastHot = null;
    let frame = 0;
    let point = null;

    const HOT = 'a, button, input, textarea, select, label, [role="button"], [role="option"], [role="tab"]';

    const paint = () => {
      frame = 0;
      const node = ref.current;
      if (!node || !point) return;

      node.style.setProperty('--cx', `${point.x}px`);
      node.style.setProperty('--cy', `${point.y}px`);
      node.classList.remove('is-hidden');
    };

    const move = (event) => {
      /* Палец и стилус кружок не ведут: он про мышь */
      if (event.pointerType && event.pointerType !== 'mouse') {
        ref.current?.classList.add('is-hidden');
        return;
      }

      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(paint);

      const target = event.target;
      if (target === lastTarget) return;
      lastTarget = target;

      const hot = Boolean(target?.closest?.(HOT));
      if (hot === lastHot) return;
      lastHot = hot;
      ref.current?.classList.toggle('is-hot', hot);
    };

    const leave = () => ref.current?.classList.add('is-hidden');

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);

    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (!enabled) return null;

  return <div ref={ref} className="dot-cursor is-hidden" aria-hidden="true" />;
}
