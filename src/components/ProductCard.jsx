import { formatPrice, priceFor } from '../data/products';

/* Карточка каталога (стр. 10 / 37): название в одну строку —
   первое слово тёмное, второе светлее. */
export default function ProductCard({ product, model, onOpen }) {
  return (
    <button type="button" className="product-card" onClick={() => onOpen(product)}>
      <span className="product-card-media">
        <img src={product.image} alt={product.name} loading="lazy" />
      </span>

      <span className="product-card-body">
        <span className="product-card-title">
          {product.word1} <span>{product.word2}</span>
        </span>
        <span className="product-card-desc">{product.short}</span>
        <span className="price">{formatPrice(priceFor(product, model))}</span>
      </span>
    </button>
  );
}
