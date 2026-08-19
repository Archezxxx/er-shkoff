import { useEffect, useState } from 'react';
import { Menu, X, ShoppingBag, Sun, Moon } from 'lucide-react';
import Logo from './Logo';
import { BRAND } from '../data/content';

/* Навигация шапки: КАТАЛОГ, О БРЕНДЕ, тема, корзина.
   На мобильном вместо меню — бургер и оверлей на весь экран. */
const NAV = [
  { id: 'catalog', label: 'Каталог' },
  { id: 'about', label: 'О бренде' }
];

const MOBILE_NAV = [
  { id: 'home', label: 'Главная' },
  { id: 'catalog', label: 'Каталог' },
  { id: 'about', label: 'О бренде' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'support', label: 'Поддержка' }
];

export default function Header({ page, onNavigate, theme, onToggleTheme, cartCount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  /* Листаем вниз — логотип уезжает в центр шапки, вверх — возвращается */
  const [logoCentered, setLogoCentered] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;

    const read = () => {
      frame = 0;
      const y = window.scrollY;
      /* Порог в 6px — чтобы логотип не дёргался от инерции прокрутки */
      if (y < 48) setLogoCentered(false);
      else if (y > last + 6) setLogoCentered(true);
      else if (y < last - 6) setLogoCentered(false);
      last = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* Новая страница начинается сверху — логотип тоже возвращается на место */
  useEffect(() => setLogoCentered(false), [page]);

  const go = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className={`header ${logoCentered ? 'is-logo-centered' : ''}`.trim()}>
        <div className="container header-inner">
          <button type="button" className="header-logo" onClick={() => go('home')}>
            <Logo />
          </button>

          <nav className="nav">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${page === item.id ? 'is-active' : ''}`.trim()}
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="icon-btn header-cart"
              onClick={() => go('cart')}
              aria-label="Корзина"
            >
              <ShoppingBag size={16} />
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn header-burger"
              onClick={() => setMenuOpen(true)}
              aria-label={cartCount > 0 ? `Открыть меню, в корзине ${cartCount}` : 'Открыть меню'}
            >
              <Menu size={18} />
              {/* Значок корзины уехал в меню, поэтому точка на бургере — это
                  единственный намёк, что в корзине что-то лежит. Ширины она не
                  добавляет, так что логотип остаётся ровно по центру. */}
              {cartCount > 0 && <span className="burger-dot" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Меню">
          <div className="mobile-menu-top">
            <Logo />
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMenuOpen(false)}
              aria-label="Закрыть меню"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="mobile-menu-links">
            {MOBILE_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mobile-menu-link"
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            ))}

            {/* Корзина — в том же меню под тремя полосками (пункт 15).
                Без иконки: список чисто текстовый, значок рядом со словом
                «Корзина» был единственным на весь экран и выбивался. */}
            <button
              type="button"
              className="mobile-menu-link mobile-menu-cart"
              onClick={() => go('cart')}
            >
              Корзина
              {cartCount > 0 && <span className="mobile-menu-count">{cartCount}</span>}
            </button>

            {/* Тема переехала сюда из шапки: справа остался один бургер, поэтому
                при прокрутке логотип встаёт ровно по центру. Меню не закрываем —
                смена темы видна сразу по самому меню. */}
            <button
              type="button"
              className="mobile-menu-link mobile-menu-theme"
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            </button>
          </nav>

          <span className="mobile-menu-tagline">{BRAND.tagline}</span>
        </div>
      )}
    </>
  );
}
