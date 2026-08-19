import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Toasts from './components/Toasts';
import SupportFab from './components/SupportFab';
import DotCursor from './components/DotCursor';
import OrderSuccessModal from './components/OrderSuccessModal';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import AboutPage from './pages/AboutPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ReviewsPage from './pages/ReviewsPage';
import SupportPage from './pages/SupportPage';
import NotFoundPage from './pages/NotFoundPage';
import useEdgeSwipeBack from './hooks/useEdgeSwipeBack';
import { TOAST_TEXT } from './data/content';
import {
  CASE_COLORS,
  CATALOG_MODELS,
  CONFIG_MODELS,
  PRODUCTS,
  priceFor
} from './data/products';

const THEME_KEY = 'er_shkoff_theme';

export function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [page, setPage] = useState('home');

  /* Модели: конфигуратор на главной и фильтр каталога — разные списки (стр. 02 / 10) */
  const [configModel, setConfigModel] = useState(CONFIG_MODELS[3]);
  const [catalogModel, setCatalogModel] = useState(CATALOG_MODELS[3]);
  const [color, setColor] = useState(CASE_COLORS[0]);
  const [activeCase, setActiveCase] = useState(PRODUCTS[0]);
  const [product, setProduct] = useState(PRODUCTS[0]);

  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [toasts, setToasts] = useState([]);

  /* Стек посещённых разделов — по нему работают и кнопки «назад»,
     и свайп от левой кромки экрана. pageRef нужен, чтобы не читать page
     внутри колбэков и не пересоздавать navigate на каждом переходе. */
  const historyRef = useRef([]);
  const pageRef = useRef('home');
  const timers = useRef([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  /* Браузер любит восстанавливать прошлую позицию прокрутки при перезагрузке —
     из-за этого сайт открывался где-то посередине. Отключаем. */
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  /* Новый раздел всегда начинается сверху.
     Раньше здесь был scrollTo({ behavior: 'auto' }) внутри navigate — и он не
     работал по двум причинам: 'auto' подчиняется css-свойству scroll-behavior:
     smooth, то есть прокрутка была плавной, а не мгновенной; и выполнялась она
     ДО того, как отрисуется новая страница, поэтому смена высоты документа
     обрывала анимацию на середине или в самом низу. Теперь сбрасываем в
     useLayoutEffect (после коммита новой страницы, до отрисовки) и на время
     сброса выключаем плавность. */
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;

    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }, [page]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3500);
    timers.current.push(timer);
  }, []);

  const navigate = useCallback((next) => {
    if (pageRef.current === next) return;

    /* Держим последние 20 шагов — этого хватает, а расти бесконечно незачем */
    historyRef.current = [...historyRef.current, pageRef.current].slice(-20);
    pageRef.current = next;
    setPage(next);
  }, []);

  const goBack = useCallback(() => {
    const stack = historyRef.current;

    if (!stack.length) {
      pageRef.current = 'home';
      setPage('home');
      return;
    }

    const back = stack[stack.length - 1];
    historyRef.current = stack.slice(0, -1);
    pageRef.current = back;
    setPage(back);
  }, []);

  /* Пункт 16: свайп от края экрана = назад. На главной возвращаться некуда */
  useEdgeSwipeBack(goBack, page !== 'home');

  const openProduct = useCallback(
    (item) => {
      setProduct(item);
      setActiveCase(item);
      navigate('product');
    },
    [navigate]
  );

  const addToCart = useCallback(
    (item, model) => {
      const key = `${item.id}::${model}`;
      setCart((prev) => {
        const known = prev.some((line) => line.key === key);
        if (known) {
          return prev.map((line) =>
            line.key === key ? { ...line, qty: line.qty + 1 } : line
          );
        }
        return [
          ...prev,
          {
            key,
            id: item.id,
            name: item.name,
            model,
            image: item.image,
            price: priceFor(item, model),
            qty: 1
          }
        ];
      });
      addToast(TOAST_TEXT.added);
    },
    [addToast]
  );

  const changeQty = useCallback(
    (key, delta) => {
      setCart((prev) =>
        prev.flatMap((line) => {
          if (line.key !== key) return [line];
          const qty = line.qty + delta;
          if (qty < 1) {
            addToast(TOAST_TEXT.removed, 'info');
            return [];
          }
          return [{ ...line, qty }];
        })
      );
    },
    [addToast]
  );

  const removeLine = useCallback(
    (key) => {
      setCart((prev) => prev.filter((line) => line.key !== key));
      addToast(TOAST_TEXT.removed, 'info');
    },
    [addToast]
  );

  const submitOrder = useCallback((data) => {
    setOrder({ ...data, number: String(Math.floor(100000 + Math.random() * 900000)) });
  }, []);

  const closeOrder = useCallback(
    (next) => {
      setOrder(null);
      setCart([]);
      if (next) navigate(next);
    },
    [navigate]
  );

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);

  return (
    <>
      <Header
        page={page}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        cartCount={cartCount}
      />

      <main key={page} className="page-fade">
        {page === 'home' && (
          <HomePage
            products={PRODUCTS}
            models={CONFIG_MODELS}
            model={configModel}
            onModel={setConfigModel}
            colors={CASE_COLORS}
            color={color}
            onColor={setColor}
            activeCase={activeCase}
            onCase={setActiveCase}
            onAdd={() => addToCart(activeCase, configModel)}
            onOpenProduct={openProduct}
            onReviews={() => navigate('reviews')}
            onSupport={() => navigate('support')}
          />
        )}

        {page === 'catalog' && (
          <CatalogPage
            model={catalogModel}
            onModel={setCatalogModel}
            onOpenProduct={openProduct}
          />
        )}

        {page === 'product' && (
          <ProductPage
            product={product}
            model={catalogModel}
            onModel={setCatalogModel}
            onAdd={() => addToCart(product, catalogModel)}
            onOpenProduct={openProduct}
            onNavigate={navigate}
          />
        )}

        {page === 'about' && <AboutPage onCatalog={() => navigate('catalog')} />}

        {page === 'cart' &&
          (cart.length === 0 ? (
            <CartPage onCatalog={() => navigate('catalog')} />
          ) : (
            <CheckoutPage
              items={cart}
              onQty={changeQty}
              onRemove={removeLine}
              onSubmit={submitOrder}
              onToast={addToast}
            />
          ))}

        {page === 'reviews' && <ReviewsPage onBack={goBack} onToast={addToast} />}

        {page === 'support' && <SupportPage onBack={goBack} />}

        {page === '404' && (
          <NotFoundPage
            onCatalog={() => navigate('catalog')}
            onHome={() => navigate('home')}
          />
        )}
      </main>

      <Footer onNavigate={navigate} variant={page === 'product' ? 'product' : 'default'} />

      {page !== 'support' && <SupportFab onOpen={() => navigate('support')} />}

      {order && (
        <OrderSuccessModal
          order={order}
          onClose={() => closeOrder(null)}
          onCatalog={() => closeOrder('catalog')}
          onHome={() => closeOrder('home')}
        />
      )}

      <Toasts toasts={toasts} />
      <DotCursor />
    </>
  );
}
