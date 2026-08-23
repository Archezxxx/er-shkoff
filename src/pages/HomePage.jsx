import { useRef } from 'react';
import { ArrowDown, Shield, Magnet, Feather, CheckCircle2 } from 'lucide-react';
import Pattern from '../components/Pattern';
import SectionHead from '../components/SectionHead';
import Configurator from '../components/Configurator';
import ReviewsRail from '../components/ReviewsRail';
import Faq from '../components/Faq';
import Reveal from '../components/Reveal';
import useScreenFit from '../hooks/useScreenFit';
import useScrollShift from '../hooks/useScrollShift';
import {
  HERO,
  CONFIGURATOR,
  ENGINEERING,
  REVIEWS_SECTION,
  FAQ_SECTION
} from '../data/content';
import { asset } from '../data/asset';

const ICONS = {
  shield: Shield,
  magnet: Magnet,
  feather: Feather,
  check: CheckCircle2
};

/* Главная (стр. 02): герой, 01 конфигуратор, 02 инженерия, 03 отзывы, 05 помощь.

   Каждый раздел — отдельный экран (класс section-screen): высота в 100dvh и
   прилипание при прокрутке, чтобы «одна страница занимала один полный экран».
   Блок «оставьте свой отзыв» с главной убран — призыв живёт на странице отзывов.
   Выбор вида чехла переехал внутрь конфигуратора: там он теперь рулетка и не
   занимает отдельный экран. */
export default function HomePage({
  products,
  models,
  model,
  onModel,
  colors,
  color,
  onColor,
  activeCase,
  onCase,
  onAdd,
  onOpenProduct,
  onReviews,
  onSupport
}) {
  const cfgRef = useRef(null);

  /* Пункт 17: телефон в герое едет вниз вслед за прокруткой */
  const heroPhotoRef = useRef(null);
  useScrollShift(heroPhotoRef, 0.32, 200);

  /* Пункт 7: раздел, который в экран не уложился, из прилипания выпадает */
  useScreenFit();

  const scrollToConfig = () => {
    cfgRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section className="hero section-screen">
        <Pattern />

        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">{HERO.eyebrow}</div>
            <h1 className="h1-hero">
              {HERO.titleLines.map((line) => (
                <span key={line} style={{ display: 'block' }}>
                  {line}
                </span>
              ))}
            </h1>
          </div>

          <div className="hero-photo" ref={heroPhotoRef}>
            <img src={asset('cases/hero-iphone.png')} alt="Айфон в чехле ер.шкофф" />
          </div>
        </div>

        <button
          type="button"
          className="hero-hint"
          onClick={scrollToConfig}
          aria-label={HERO.hint}
        >
          <ArrowDown className="hero-arrow" size={16} />
        </button>
      </section>

      <section className="section section-screen" ref={cfgRef}>
        {/* Подложка всего раздела «Собери свой чехол» тоже берёт оттенок
            выбранного вида — иначе она спорила бы с паттерном внутри бокса */}
        <Pattern tint={activeCase?.id} />

        <div className="container">
          <SectionHead
            num={CONFIGURATOR.num}
            eyebrow={CONFIGURATOR.eyebrow}
            title={CONFIGURATOR.title}
            lead={CONFIGURATOR.lead}
            layout="stacked"
          />

          <Configurator
            product={activeCase}
            models={models}
            model={model}
            onModel={onModel}
            colors={colors}
            color={color}
            onColor={onColor}
            onAdd={onAdd}
            products={products}
            onCase={onCase}
            onOpenProduct={onOpenProduct}
          />
        </div>
      </section>

      <section className="section section-screen">
        <div className="container">
          <SectionHead
            num={ENGINEERING.num}
            eyebrow={ENGINEERING.eyebrow}
            title={ENGINEERING.title}
            lead={ENGINEERING.lead}
          />

          <div className="bordered-grid bordered-grid-4">
            {ENGINEERING.cards.map((card, i) => {
              const Icon = ICONS[card.icon];
              return (
                <Reveal key={card.num} className="bordered-cell" delay={i * 70}>
                  <div className="cell-top">
                    <Icon size={18} strokeWidth={1.4} />
                    <span className="cell-num">{card.num}</span>
                  </div>
                  <div className="label cell-title">{card.title}</div>
                  <p className="body-text">{card.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-screen">
        <Pattern />

        <div className="container">
          <SectionHead
            num={REVIEWS_SECTION.num}
            eyebrow={REVIEWS_SECTION.eyebrow}
            title={REVIEWS_SECTION.title}
            lead={REVIEWS_SECTION.lead}
            layout="below"
          />

          <ReviewsRail onAll={onReviews} />
        </div>
      </section>

      <section className="section section-screen">
        <div className="container">
          <SectionHead
            num={FAQ_SECTION.num}
            eyebrow={FAQ_SECTION.eyebrow}
            title={FAQ_SECTION.title}
          />
          <Faq onAsk={onSupport} />
        </div>
      </section>
    </>
  );
}
