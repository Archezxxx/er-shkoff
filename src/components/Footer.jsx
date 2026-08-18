import Logo from './Logo';
import { BRAND } from '../data/content';

/* Подвал (стр. 05 / 12): логотип с подписью, НАВИГАЦИЯ, КОНТАКТЫ.
   Текст под логотипом на карточке чехла отличается — отсюда variant. */
export default function Footer({ onNavigate, variant = 'default' }) {
  const note = variant === 'product' ? BRAND.footerNoteProduct : BRAND.footerNote;

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo withTagline tagline={BRAND.tagline} />
          <p className="footer-note">{note}</p>
        </div>

        <div>
          <div className="label footer-col-title">Навигация</div>
          <ul className="footer-list">
            <li>
              <button type="button" onClick={() => onNavigate('catalog')}>
                Каталог
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('about')}>
                О бренде
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('cart')}>
                Корзина
              </button>
            </li>
          </ul>
        </div>

        <div>
          <div className="label footer-col-title">Контакты</div>
          <ul className="footer-list">
            <li>
              <a href={`tel:${BRAND.phone.replace(/[^+\d]/g, '')}`}>{BRAND.phone}</a>
            </li>
            <li>
              <span>Телеграм: {BRAND.telegram}</span>
            </li>
            <li>
              <span>{BRAND.delivery}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">{BRAND.copyright}</div>
    </footer>
  );
}
