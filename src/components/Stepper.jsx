import { CHECKOUT_STEPS } from '../data/content';

/* Шаги оформления: КОРЗИНА — АДРЕС И ДОСТАВКА — ИТОГ (стр. 06 / 08).
   На узком экране подпись остаётся только у текущего шага. */
export default function Stepper({ step }) {
  return (
    <div className="stepper">
      {CHECKOUT_STEPS.map((title, i) => (
        <span key={title} className="step-item">
          <span className={`step ${i === step ? 'is-active' : ''}`.trim()}>
            <span className="step-num">{i + 1}</span>
            <span className="step-label">{title}</span>
          </span>
          {i < CHECKOUT_STEPS.length - 1 && <span className="step-sep">—</span>}
        </span>
      ))}
    </div>
  );
}
