import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatPrice, priceFor } from '../data/products';

/* Лента «ВИД ЧЕХЛА» с главной (стр. 02): шесть ячеек с общей рамкой,
   круглые стрелки по краям, под лентой — цена и две кнопки.
   На телефоне (макет m31) стрелки уходят в строку с заголовком,
   ячейки становятся сеткой 2 × 3 — раскладку задаёт CSS. */
export default function CaseTypeStrip({ products, active, onSelect, model, onOpen, onAdd }) {
  const index = products.findIndex((item) => item.id === active.id);

  const step = (delta) => {
    const next = (index + delta + products.length) % products.length;
    onSelect(products[next]);
  };

  return (
    <div className="strip-block">
      <div className="strip-head">
        <span className="label">Вид чехла</span>
      </div>

      <div className="strip-wrap">
        <button
          type="button"
          className="arrow-btn arrow-lg strip-prev"
          onClick={() => step(-1)}
          aria-label="Предыдущий вид"
        >
          <ChevronLeft size={17} />
        </button>

        <div className="strip">
          {products.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`strip-cell ${item.id === active.id ? 'is-active' : ''}`.trim()}
              onClick={() => onSelect(item)}
              aria-pressed={item.id === active.id}
            >
              <img src={item.image} alt={item.name} loading="lazy" />
              <span className="strip-cell-title">
                {item.word1}
                <span>{item.word2}</span>
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="arrow-btn arrow-lg strip-next"
          onClick={() => step(1)}
          aria-label="Следующий вид"
        >
          <ChevronRight size={17} />
        </button>
      </div>

      <div className="strip-foot">
        <div className="strip-foot-info">
          <div className="strip-foot-meta">
            {active.name} · {model}
          </div>
          <div className="price">{formatPrice(priceFor(active, model))}</div>
        </div>

        <div className="strip-foot-actions">
          <button type="button" className="btn btn-outline" onClick={() => onOpen(active)}>
            Подробнее
          </button>
          <button type="button" className="btn btn-solid" onClick={onAdd}>
            В корзину
          </button>
        </div>
      </div>
    </div>
  );
}
