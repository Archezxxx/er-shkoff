import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import Stepper from '../components/Stepper';
import { CHECKOUT_STEPS, DELIVERY_METHODS } from '../data/content';
import { formatPrice } from '../data/products';

const FIELDS = [
  { id: 'name', label: 'Имя' },
  { id: 'phone', label: 'Телефон' },
  { id: 'city', label: 'Город' },
  { id: 'address', label: 'Адрес' },
  { id: 'comment', label: 'Комментарий', area: true }
];

/* Оформление, три шага (стр. 13 → 08 → 06) */
export default function CheckoutPage({ items, onQty, onRemove, onSubmit, onToast }) {
  const [step, setStep] = useState(0);
  const [delivery, setDelivery] = useState(DELIVERY_METHODS[0]);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    address: '',
    comment: ''
  });

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const goods = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = goods + (step > 0 ? delivery.price : 0);

  const set = (id, value) => setForm((prev) => ({ ...prev, [id]: value }));

  const toDelivery = () => setStep(1);

  const toSummary = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      onToast('Заполните имя, телефон и адрес', 'error');
      return;
    }
    setStep(2);
  };

  const confirm = () => {
    onSubmit({
      name: form.name.trim(),
      count,
      delivery: delivery.name,
      total: goods + delivery.price
    });
  };

  return (
    <div className="container stack-page">
      <h1 className="h1-page">Оформление</h1>
      <Stepper step={step} />

      <div className="checkout-layout">
        <div className="line-items">
          {items.map((item) => (
            <div key={item.key} className="line-item">
              <span className="line-item-media">
                <img src={item.image} alt={item.name} />
              </span>

              <div>
                <div className="line-item-name">{item.name}</div>
                <div className="line-item-model">{item.model}</div>
                <div className="line-item-price">{formatPrice(item.price)}</div>
              </div>

              <div className="qty">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => onQty(item.key, -1)}
                  aria-label="Убрать один"
                >
                  <Minus size={13} />
                </button>
                <span className="qty-value">{item.qty}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => onQty(item.key, 1)}
                  aria-label="Добавить один"
                >
                  <Plus size={13} />
                </button>
              </div>

              <button
                type="button"
                className="icon-plain"
                onClick={() => onRemove(item.key)}
                aria-label="Удалить из корзины"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <div className="label summary-title">
            Шаг {step + 1} — {CHECKOUT_STEPS[step]}
          </div>

          {step === 0 && (
            <>
              <div className="summary-row">
                <span className="label">Товары ({count} шт)</span>
                <span className="price-sm">{formatPrice(goods)}</span>
              </div>
              <button
                type="button"
                className="btn btn-solid btn-block"
                style={{ marginTop: '22px' }}
                onClick={toDelivery}
              >
                Перейти к доставке
              </button>
            </>
          )}

          {step === 1 && (
            <>
              {FIELDS.map((field) => (
                <label key={field.id} className="field">
                  <span className="label">{field.label}</span>
                  {field.area ? (
                    <textarea
                      className="field-textarea"
                      rows={2}
                      value={form[field.id]}
                      onChange={(event) => set(field.id, event.target.value)}
                    />
                  ) : (
                    <input
                      className="field-input"
                      type={field.id === 'phone' ? 'tel' : 'text'}
                      value={form[field.id]}
                      onChange={(event) => set(field.id, event.target.value)}
                    />
                  )}
                </label>
              ))}

              <div style={{ marginTop: '30px' }}>
                <span className="label">Способ доставки</span>
                <div className="delivery-list">
                  {DELIVERY_METHODS.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      className={`delivery-option ${
                        method.id === delivery.id ? 'is-active' : ''
                      }`.trim()}
                      onClick={() => setDelivery(method)}
                    >
                      <span>
                        {method.name}
                        <span className="eta">{method.eta}</span>
                      </span>
                      <span className="cost">
                        {method.price ? formatPrice(method.price) : 'бесплатно'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="summary-actions">
                <button type="button" className="btn btn-outline" onClick={() => setStep(0)}>
                  Назад
                </button>
                <button
                  type="button"
                  className="btn btn-solid"
                  style={{ flex: 2 }}
                  onClick={toSummary}
                >
                  К итогу
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="summary-row">
                <span>Товары</span>
                <span className="price-sm">{formatPrice(goods)}</span>
              </div>
              <div className="summary-row">
                <span>Доставка — {delivery.name}</span>
                <span className="price-sm">
                  {delivery.price ? formatPrice(delivery.price) : 'бесплатно'}
                </span>
              </div>

              <div className="summary-block">
                <div>{form.name}</div>
                <div>{form.phone}</div>
                <div>
                  {[form.city, form.address].filter(Boolean).join(', ')}
                </div>
                {form.comment && <div>{form.comment}</div>}
              </div>

              <div className="summary-total">
                <span className="label">К оплате</span>
                <span className="price">{formatPrice(total)}</span>
              </div>

              <div className="summary-actions">
                <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                  Назад
                </button>
                <button
                  type="button"
                  className="btn btn-solid"
                  style={{ flex: 2 }}
                  onClick={confirm}
                >
                  Подтвердить заказ
                </button>
              </div>

              <p className="summary-note">
                Оплата при получении. Онлайн-оплату подключим позже.
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
