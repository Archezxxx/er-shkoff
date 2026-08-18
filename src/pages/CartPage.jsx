import { ShoppingBag } from 'lucide-react';
import { EMPTY_CART } from '../data/content';

/* Пустая корзина (стр. 04) */
export default function CartPage({ onCatalog }) {
  return (
    <div className="center-state">
      <ShoppingBag size={30} strokeWidth={1} />
      <h1 className="h1-page">{EMPTY_CART.title}</h1>
      <p className="lead">{EMPTY_CART.lead}</p>
      <div className="center-state-actions">
        <button type="button" className="btn btn-solid" onClick={onCatalog}>
          {EMPTY_CART.button}
        </button>
      </div>
    </div>
  );
}
