import { ChevronLeft, ChevronRight } from 'lucide-react';
import Stripes from './Stripes';
import { formatPrice, priceFor } from '../data/products';

/* Конфигуратор с главной (стр. 02): модель сверху, цвета слева,
   чехол по центру, плавающая карточка с ценой и характеристиками справа. */
export default function Configurator({
  product,
  models,
  model,
  onModel,
  colors,
  color,
  onColor,
  onAdd
}) {
  const index = models.indexOf(model);
  const price = priceFor(product, model);

  /* Порядок и подписи полей — как в карточке конфигуратора на стр. 02 */
  const specs = [
    ['Толщина', product.specs['Толщина']],
    ['Магнит', product.specs.MagSafe],
    ['Материал', product.specs['Материал']],
    ['Защита', product.specs['Защита']]
  ];

  const step = (delta) => {
    const next = (index + delta + models.length) % models.length;
    onModel(models[next]);
  };

  return (
    <div className="cfg">
      <div className="cfg-models">
        <button
          type="button"
          className="arrow-btn"
          onClick={() => step(-1)}
          aria-label="Предыдущая модель"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="cfg-models-track">
          {models.map((item) => (
            <button
              key={item}
              type="button"
              className={`cfg-model ${item === model ? 'is-active' : ''}`.trim()}
              onClick={() => onModel(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="arrow-btn"
          onClick={() => step(1)}
          aria-label="Следующая модель"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="cfg-stage">
        <Stripes variant={color.stripes} />

        <div className="cfg-colors">
          <span className="label">Цвет</span>
          <div className="cfg-swatches">
            {colors.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`cfg-swatch ${item.id === color.id ? 'is-active' : ''}`.trim()}
                style={{ background: item.hex }}
                onClick={() => onColor(item)}
                aria-label={item.name}
                aria-pressed={item.id === color.id}
              />
            ))}
          </div>
          <span className="cfg-color-name">{color.name}</span>
        </div>

        <div className="cfg-preview">
          <img
            key={`${product.id}-${color.id}`}
            className="cfg-photo"
            src={product.image}
            alt={`${product.name} — ${color.name}`}
            loading="lazy"
          />
          <span className="cfg-hint">{model}</span>
        </div>

        <div className="cfg-card">
          <div className="cfg-card-name">{product.name}</div>
          <div className="cfg-card-price price">{formatPrice(price)}</div>
          <div className="cfg-card-meta">
            {model} · {color.name}
          </div>

          <button type="button" className="btn btn-solid btn-block" onClick={onAdd}>
            Добавить в корзину
          </button>

          <div className="cfg-specs">
            {specs.map(([key, value]) => (
              <div key={key} className="cfg-spec">
                <span className="label">{key}</span>
                <div className="cfg-spec-value">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
