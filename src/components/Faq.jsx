import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ, FAQ_SECTION } from '../data/content';

/* Раскрывающиеся вопросы, блок «05 ПОМОЩЬ» (стр. 02).
   В макете все вопросы свёрнуты — открываем по клику. */
export default function Faq({ onAsk }) {
  const [open, setOpen] = useState(-1);

  return (
    <>
      <div className="faq">
        {FAQ.map((item, i) => (
          <div key={item.q} className={`faq-item ${open === i ? 'is-open' : ''}`.trim()}>
            <button
              type="button"
              className="faq-q"
              onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}
            >
              <span>{item.q}</span>
              <ChevronDown size={16} />
            </button>
            <div className="faq-a">
              <div className="faq-a-inner">
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="faq-closing">
        {FAQ_SECTION.closing}
        <button type="button" onClick={onAsk}>
          {FAQ_SECTION.closingLink}
        </button>
      </p>
    </>
  );
}
