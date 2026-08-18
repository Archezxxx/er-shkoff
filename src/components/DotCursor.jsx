import { useEffect, useRef, useState } from 'react';

/* Кастомный курсор-кружок из макетов. На тач-устройствах не показывается. */
export default function DotCursor() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [hot, setHot] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    setEnabled(true);

    const move = (event) => {
      const node = ref.current;
      if (node) {
        node.style.setProperty('--cx', `${event.clientX}px`);
        node.style.setProperty('--cy', `${event.clientY}px`);
      }
      setHidden(false);
      const target = event.target;
      setHot(
        Boolean(
          target &&
            target.closest &&
            target.closest('a, button, input, textarea, [role="button"]')
        )
      );
    };

    const leave = () => setHidden(true);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);

    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      className={`dot-cursor ${hot ? 'is-hot' : ''} ${hidden ? 'is-hidden' : ''}`.trim()}
      aria-hidden="true"
    />
  );
}
