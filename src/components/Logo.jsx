/* Логотип — вектор, снятый 1:1 с брендбука (logo-mat/Er.shkoff.pdf).
   Рисуется CSS-маской, поэтому наследует цвет текста и работает в обеих темах.
   Начертание в брендбуке жирнее, чем ERshok.ttf, а точки в шрифте нет вовсе —
   поэтому именно вектор, а не набор текстом. */
export default function Logo({ withTagline = false, className = '' }) {
  const cls = withTagline ? 'logo-lockup' : 'logo';

  return (
    <span
      className={`${cls} ${className}`.trim()}
      role="img"
      aria-label={withTagline ? 'ер.шкофф — твой стиль под защитой' : 'ер.шкофф'}
    />
  );
}
