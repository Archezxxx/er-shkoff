import { useRef } from 'react';
import { ArrowDown, Shield, Magnet, Feather, CheckCircle2 } from 'lucide-react';
import Stripes from '../components/Stripes';
import SectionHead from '../components/SectionHead';
import Configurator from '../components/Configurator';
import CaseTypeStrip from '../components/CaseTypeStrip';
import Faq from '../components/Faq';
import Reveal from '../components/Reveal';
import {
  HERO,
  CONFIGURATOR,
  ENGINEERING,
  REVIEWS_SECTION,
  REVIEWS,
  REVIEW_CTA,
  FAQ_SECTION
} from '../data/content';
import { asset } from '../data/asset';

const ICONS = {
  shield: Shield,
  magnet: Magnet,
  feather: Feather,
  check: CheckCircle2
};

/* Главная (стр. 02): герой, 01 конфигуратор + лента видов,
   02 инженерия, 03 отзывы, призыв оставить отзыв, 05 помощь. */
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

  const scrollToConfig = () => {
    cfgRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section className="hero">
        <Stripes variant="graphite" />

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

          <div className="hero-photo">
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

      <section className="section" ref={cfgRef}>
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
          />

          <div style={{ marginTop: '54px' }}>
            <CaseTypeStrip
              products={products}
              active={activeCase}
              onSelect={onCase}
              model={model}
              onOpen={onOpenProduct}
              onAdd={onAdd}
            />
          </div>
        </div>
      </section>

      <section className="section">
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

      <section className="section">
        <div className="container">
          <SectionHead
            num={REVIEWS_SECTION.num}
            eyebrow={REVIEWS_SECTION.eyebrow}
            title={REVIEWS_SECTION.title}
            lead={REVIEWS_SECTION.lead}
            layout="below"
          />

          <div className="reviews-grid">
            {REVIEWS.map((review, i) => (
              <Reveal key={review.id} className="review-card" delay={i * 70}>
                <span className="review-quote">&laquo;</span>
                <p className="review-text">{review.text}</p>
                <span className="review-author">
                  — {review.author} · {review.city}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            num={REVIEW_CTA.num}
            eyebrow={REVIEW_CTA.eyebrow}
            title={REVIEW_CTA.title}
          />
          <p className="body-text" style={{ marginTop: '22px' }}>
            {REVIEW_CTA.lead}
          </p>
          <button
            type="button"
            className="btn btn-solid"
            style={{ marginTop: '48px' }}
            onClick={onReviews}
          >
            {REVIEW_CTA.button}
          </button>
        </div>
      </section>

      <section className="section">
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
