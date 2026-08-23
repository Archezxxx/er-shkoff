import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import CaseRoulette from './CaseRoulette';
import { CONFIGURATOR } from '../data/content';
import { caseSpecs, formatPrice, priceFor } from '../data/products';

/* Конфигуратор с главной (стр. 02).

   Раскладка: модель сверху, карточка с ценой и характеристиками слева, чехол
   справа, снизу бесконечная рулетка видов. Раздел целиком должен влезать в один
   экран, поэтому всё считано плотно.

   Пункт 17 — карточка с названием, ценой, кнопкой «Подробнее» и
   характеристиками переехала в левую часть; чехол теперь справа. Порядок в
   разметке остался «сначала чехол, потом карточка» — на телефоне колонка одна и
   фото должно идти первым, а местами их меняет grid-column в CSS.

   Пункт 8 — цвет корпуса больше не выглядит как цвет чехла. Он стоял под
   конфигуратором чехла и читался как «цвет этого чехла», хотя это цвет
   телефона, на котором показан чехол. Теперь он в левой карточке, называется
   «Цвет айфона» и подписан прямым текстом, зачем он нужен.
   Пункт 9 — набор цветов приходит уже отфильтрованным под выбранную модель.
   Пункт 10 — характеристики берутся из общей функции caseSpecs, той же, что и
   на странице чехла: до этого здесь был свой порядок и своя подпись для
   магнита, и один чехол выглядел в каталоге и в конфигураторе по-разному.
   Пункт 3 — паттерн отсюда убран: он рисуется на весь раздел в HomePage, а два
   слоя друг на друге давали двойную плотность ровно в этом месте. */
export default function Configurator({
  product,
  models,
  model,
  onModel,
  colors,
  color,
  onColor,
  onAdd,
  products,
  onCase,
  onOpenProduct
}) {
  const index = models.indexOf(model);
  const price = priceFor(product, model);

  /* Один и тот же набор и порядок, что на странице чехла (пункт 10) */
  const specs = caseSpecs(product);

  const step = (delta) => {
    const next = (index + delta + models.length) % models.length;
    onModel(models[next]);
  };

  const trackRef = useRef(null);
  const firstRun = useRef(true);

  /* Пункт 24, вторая половина. Обрезанное «Айфо» на телефоне бралось не только
     из сжатия текста (его лечит flex: none в CSS): шесть названий в 390px не
     влезают, дорожка прокручиваемая, и выбранная модель просто оставалась за
     правым краем — от неё было видно три буквы. Сама дорожка не прокрутится,
     scroll-snap-align: center без прокрутки ничего не делает. Поэтому доводим
     активную кнопку до середины руками.

     Меняем scrollLeft, а не зовём scrollIntoView: последний тянет за собой и
     вертикальную прокрутку страницы, то есть при выборе модели страницу
     дёргало бы вверх. На первом кадре — без анимации, дальше — плавно. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const button = track.querySelector('.cfg-model.is-active');
    if (!button) return;

    const middle = button.offsetLeft - (track.clientWidth - button.offsetWidth) / 2;
    const limit = track.scrollWidth - track.clientWidth;
    const target = Math.max(0, Math.min(limit, Math.round(middle)));
    const instant = firstRun.current;
    firstRun.current = false;

    if (Math.abs(track.scrollLeft - target) < 2) return;
    if (instant) track.scrollLeft = target;
    else track.scrollTo({ left: target, behavior: 'smooth' });
  }, [model, models]);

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

        <div className="cfg-models-track" ref={trackRef}>
          {models.map((item) => (
            <button
              key={item}
              type="button"
              className={`cfg-model ${item === model ? 'is-active' : ''}`.trim()}
              aria-pressed={item === model}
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

        {/* Пункты 6 и 7: рулетка стоит в той же колонке, что и чехол, прямо под
            ним — так выбор вида оказывается рядом с тем, что он меняет, а по
            высоте раздел укладывается в один экран: раньше рулетка шла отдельной
            строкой под подложкой, и её высота прибавлялась к высоте карточки
            вместо того, чтобы уместиться в незанятое место рядом. */}
        <CaseRoulette
          items={products}
          value={product}
          onChange={onCase}
          label={CONFIGURATOR.stripLabel}
        />

        <div className="cfg-card">
          <div className="cfg-card-head">
            <div className="cfg-card-name">{product.name}</div>
            <div className="cfg-card-price price">{formatPrice(price)}</div>
          </div>

          <div className="cfg-colors">
            <span className="label">{CONFIGURATOR.colorLabel}</span>
            <span className="cfg-color-hint">{CONFIGURATOR.colorHint}</span>

            <div className="cfg-swatches">
              {colors.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`cfg-swatch ${item.id === color.id ? 'is-active' : ''}`.trim()}
                  style={{ '--swatch': item.hex }}
                  onClick={() => onColor(item)}
                  aria-label={item.name}
                  aria-pressed={item.id === color.id}
                />
              ))}
            </div>

            <span className="cfg-color-name">{color.name}</span>
          </div>

          <div className="cfg-card-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onOpenProduct(product, model)}
            >
              {CONFIGURATOR.details}
            </button>
            <button type="button" className="btn btn-solid" onClick={onAdd}>
              {CONFIGURATOR.add}
            </button>
          </div>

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
