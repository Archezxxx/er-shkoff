import Stripes from '../components/Stripes';
import { NOT_FOUND, ORDER_SUCCESS } from '../data/content';

/* 404 (стр. 03) */
export default function NotFoundPage({ onCatalog, onHome }) {
  return (
    <div className="center-state">
      <Stripes variant="graphite" />
      <div className="code-404">{NOT_FOUND.code}</div>
      <h1 className="h1-page">{NOT_FOUND.title}</h1>
      <p className="lead">{NOT_FOUND.lead}</p>
      <div className="center-state-actions">
        <button type="button" className="btn btn-solid" onClick={onCatalog}>
          {ORDER_SUCCESS.toCatalog}
        </button>
        <button type="button" className="btn btn-outline" onClick={onHome}>
          {ORDER_SUCCESS.toHome}
        </button>
      </div>
    </div>
  );
}
