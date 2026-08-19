import { Phone } from 'lucide-react';
import Logo from './Logo';
import { BRAND } from '../data/content';

/* Подвал (стр. 05 / 12): логотип с подписью, разделы, контакты.
   Пункт 13 правок: информация мельче, лишние отступы убраны,
   телефон ведёт в звонилку, телеграм — в канал, рядом с иконкой юзернейм.
   Текст под логотипом на карточке чехла отличается — отсюда variant. */

const NAV_ITEMS = [
  { id: 'catalog', label: 'Каталог' },
  { id: 'about', label: 'О бренде' },
  { id: 'cart', label: 'Корзина' }
];

/* Логотип телеграма рисуем сами: в lucide-react есть только Send, а он
   не читается как телеграм. Цвет наследуется от текста — палитра брендбука
   строго монохромная, фирменного синего тут быть не должно. */
function TelegramIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M23.91 3.79 20.3 20.84c-.25 1.21-.98 1.5-2 .94l-5.5-4.07-2.66 2.57c-.3.3-.55.56-1.1.56-.72 0-.6-.27-.84-.95L6.3 13.7.85 12c-1.18-.35-1.19-1.16.26-1.75l21.1-8.13c.97-.44 1.91.14 1.7 1.67z" />
    </svg>
  );
}

export default function Footer({ onNavigate, variant = 'default' }) {
  const note = variant === 'product' ? BRAND.footerNoteProduct : BRAND.footerNote;
  /* В tel: только плюс и цифры — пробелы и дефисы звонилка не переваривает */
  const telHref = `tel:${BRAND.phone.replace(/[^+\d]/g, '')}`;

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo withTagline />
          <p className="footer-note">{note}</p>
        </div>

        <div className="footer-side">
          <nav className="footer-nav" aria-label="Разделы сайта">
            {NAV_ITEMS.map((item) => (
              <button key={item.id} type="button" onClick={() => onNavigate(item.id)}>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="footer-contacts">
            <a className="footer-contact" href={telHref}>
              <Phone aria-hidden="true" strokeWidth={1.75} />
              <span>{BRAND.phone}</span>
            </a>
            <a
              className="footer-contact"
              href={BRAND.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <TelegramIcon />
              <span>{BRAND.telegram}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>{BRAND.copyright}</span>
        <span>{BRAND.delivery}</span>
        <span>{BRAND.site}</span>
      </div>
    </footer>
  );
}
