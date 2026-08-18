import { Check, X } from 'lucide-react';
import Stripes from './Stripes';
import { ORDER_SUCCESS } from '../data/content';
import { formatPrice } from '../data/products';

/* «Спасибо за заказ» (стр. 05) */
export default function OrderSuccessModal({ order, onClose, onCatalog, onHome }) {
  const lead = ORDER_SUCCESS.lead
    .replace('{name}', order.name)
    .replace('{order}', order.number);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={ORDER_SUCCESS.title}>
      <div className="modal">
        <Stripes variant="graphite" />

        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
          <X size={18} />
        </button>

        <div className="success-icon">
          <Check size={26} strokeWidth={1.6} />
        </div>

        <h2 className="h1-page">{ORDER_SUCCESS.title}</h2>
        <p className="modal-lead">{lead}</p>

        <div className="modal-summary">
          <div className="summary-row">
            <span>{ORDER_SUCCESS.rowItems}</span>
            <span className="price-sm">{order.count}</span>
          </div>
          <div className="summary-row">
            <span>{ORDER_SUCCESS.rowDelivery}</span>
            <span className="price-sm">{order.delivery}</span>
          </div>
          <div className="summary-row">
            <span className="label">{ORDER_SUCCESS.rowTotal}</span>
            <span className="price">{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-solid" onClick={onCatalog}>
            {ORDER_SUCCESS.toCatalog}
          </button>
          <button type="button" className="btn btn-outline" onClick={onHome}>
            {ORDER_SUCCESS.toHome}
          </button>
        </div>
      </div>
    </div>
  );
}
