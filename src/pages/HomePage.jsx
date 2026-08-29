import { useRef } from 'react';
import { ArrowDown, Shield, Magnet, Feather, CheckCircle2 } from 'lucide-react';
import Pattern from '../components/Pattern';
import SectionHead from '../components/SectionHead';
import Configurator from '../components/Configurator';
import ReviewsRail from '../components/ReviewsRail';
import Faq from '../components/Faq';
import Reveal from '../components/Reveal';
import useGentleSnap from '../hooks/useGentleSnap';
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

   Каждый раздел держит высоту в один экран (класс section-screen, min-height
   100dvh). Жёсткого CSS-прилипания больше нет — на пк работает мягкая доводка
   useGentleSnap (правки 5, 8, 11): она подводит раздел к месту, только когда
   прокрутка замерла рядом с границей, и уступает любому движению; до футера
   всегда можно долистать. На телефоне прокрутка свободная (правки 1, 10). */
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

  /* Правки 1 и 11: телефон в герое едет вниз вслед за прокруткой — дальше и
     плавнее, чтобы он опускался почти до конфигуратора */
  const heroPhotoRef = useRef(null);
  useScrollShift(heroPhotoRef, 0.55, 620);

  /* Правки 5 и 8: мягкая доводка разделов на пк, без ловушки у футера */
  useGentleSnap();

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
