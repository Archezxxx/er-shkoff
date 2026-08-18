import Reveal from '../components/Reveal';
import { ABOUT } from '../data/content';

/* О бренде (стр. 12) */
export default function AboutPage({ onCatalog }) {
  return (
    <div className="container stack-page">
      <div className="eyebrow section-eyebrow">{ABOUT.eyebrow}</div>
      <h1 className="h1-page">{ABOUT.title}</h1>
      <p className="about-lead">{ABOUT.lead}</p>

      <div className="bordered-grid bordered-grid-2">
        {ABOUT.cards.map((card, i) => (
          <Reveal key={card.title} className="bordered-cell" delay={i * 70}>
            <div className="label cell-title">{card.title}</div>
            <p className="body-text">{card.text}</p>
          </Reveal>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-solid"
        style={{ marginTop: '42px' }}
        onClick={onCatalog}
      >
        {ABOUT.button}
      </button>
    </div>
  );
}
