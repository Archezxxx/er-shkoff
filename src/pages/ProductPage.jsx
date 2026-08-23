import Pattern from '../components/Pattern';
import { CATALOG_MODELS, PRODUCTS, caseSpecs, formatPrice, priceFor } from '../data/products';

/* Карточка чехла (стр. 01): хлебные крошки, панель с фото и фирменным паттерном,
   описание, модели, 2×2 характеристики, список особенностей, цена и кнопка. */
export default function ProductPage({
  product,
  model,
  onModel,
  onAdd,
  onOpenProduct,
  onNavigate
}) {
  const others = PRODUCTS.filter((item) => item.id !== product.id);
  /* Пункт 10: тот же набор и порядок, что в конфигураторе на главной. Раньше
     здесь стоял Object.entries(specs) — порядок брался из объекта, а магнит
     назывался MagSafe вместо «Магнита», и один чехол выглядел в двух местах
     сайта по-разному. */
  const specs = caseSpecs(product);

  return (
    <div className="container stack-page">
      <nav className="crumbs" aria-label="Хлебные крошки">
        <button type="button" onClick={() => onNavigate('home')}>
          Главная
        </button>
        <span>/</span>
        <button type="button" onClick={() => onNavigate('catalog')}>
          Каталог
        </button>
        <span>/</span>
        <span className="is-current">{product.name}</span>
      </nav>

      <div className="product-layout">
        <div className="product-stage">
          <Pattern />
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-info">
          <h1 className="h3-product">{product.name}</h1>
          <p className="body-text">{product.description}</p>

          <div>
            <span className="label">Модель телефона</span>
            <div className="pill-row" style={{ marginTop: '14px' }}>
              {CATALOG_MODELS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="pill"
                  aria-pressed={item === model}
                  onClick={() => onModel(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="spec-grid">
            {specs.map(([key, value]) => (
              <div key={key} className="spec-cell">
                <span className="label">{key}</span>
                <div className="spec-value">{value}</div>
              </div>
            ))}
          </div>

          <ul className="feature-list">
            {product.features.map((feature) => (
              <li key={feature}>— {feature}</li>
            ))}
          </ul>

          <div className="buy-row">
            <span className="price">{formatPrice(priceFor(product, model))}</span>
            <button type="button" className="btn btn-solid" onClick={onAdd}>
              В корзину
            </button>
          </div>
        </div>
      </div>

      <div className="other-cases">
        <h2 className="other-cases-title">Другие чехлы</h2>
        <div className="other-grid">
          {others.map((item) => (
            <button
              key={item.id}
              type="button"
              className="other-card"
              onClick={() => onOpenProduct(item)}
            >
              <img src={item.image} alt={item.name} loading="lazy" />
              <span className="other-card-name">{item.word1}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
