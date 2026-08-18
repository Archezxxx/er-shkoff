import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { CATALOG_MODELS, PRODUCTS } from '../data/products';

/* Каталог (стр. 10): надзаголовок, заголовок, фильтр моделей, сетка карточек */
export default function CatalogPage({ model, onModel, onOpenProduct }) {
  return (
    <div className="container stack-page">
      <div className="eyebrow section-eyebrow">Каталог</div>
      <h1 className="h1-page">Наши чехлы</h1>

      <div className="pill-row catalog-filters">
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

      <div className="card-grid">
        {PRODUCTS.map((product, i) => (
          <Reveal key={product.id} delay={(i % 3) * 70}>
            <ProductCard product={product} model={model} onOpen={onOpenProduct} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
