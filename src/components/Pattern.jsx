/* Фирменный паттерн из брендбука (logo-mat/Er.shkoff.pdf, блок «ПАТТЕРН»).
   Геометрия снята с PDF 1:1: диагональные штрихи со срезанными по горизонтали
   концами, четыре толщины и пять степеней прозрачности.

   Рисуется CSS-маской по файлу assets/brand/pattern.svg — прозрачность штрихов
   живёт в самом файле, а цвет берётся из темы (--pattern-ink).
   Внешний слой гасит паттерн к краям, чтобы он не спорил с текстом. */
export default function Pattern({ fade = 'edges', className = '' }) {
  return (
    <div className={`pattern pattern-fade-${fade} ${className}`.trim()} aria-hidden="true">
      <i className="pattern-ink" />
    </div>
  );
}
