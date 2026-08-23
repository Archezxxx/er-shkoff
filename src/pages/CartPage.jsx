import { ShoppingBag } from 'lucide-react';
import Pattern from '../components/Pattern';
import { EMPTY_CART } from '../data/content';

/* Пустая корзина (стр. 04).

   Пункт 14: в брендбуке у корзины есть фирменный паттерн, а здесь его не было —
   единственный пустой экран на сайте. Теперь паттерн такой же и на всю высоту
   экрана, как на странице 404. */
export default function CartPage({ onCatalog }) {
  return (
    <div className="center-state">
      <Pattern />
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
