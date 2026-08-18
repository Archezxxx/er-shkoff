import { useEffect, useState } from 'react';
import { Menu, X, ShoppingBag, Sun, Moon } from 'lucide-react';
import Logo from './Logo';
import { BRAND } from '../data/content';

/* Навигация шапки — как в макетах: КАТАЛОГ, О БРЕНДЕ, тема, корзина.
   На мобильном (стр. 35) вместо меню — бургер и оверлей на весь экран. */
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

  const go = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="header">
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
              className="icon-btn"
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
              aria-label="Открыть меню"
            >
              <Menu size={18} />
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
          </nav>

          <span className="mobile-menu-tagline">{BRAND.tagline}</span>
        </div>
      )}
    </>
  );
}
