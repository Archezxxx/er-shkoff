/* Шапка блока: «02  ИНЖЕНЕРИЯ», заголовок, подпись и черта под ними.
   layout — как в макетах: split (подпись справа), stacked (подпись под
   заголовком, стр. 02 «Собери свой чехол»), below (подпись под чертой). */
export default function SectionHead({ num, eyebrow, title, lead, layout = 'split' }) {
  return (
    <>
      {eyebrow && (
        <div className="eyebrow section-eyebrow">
          {num && <span className="eyebrow-num">{num}</span>}
          {eyebrow}
        </div>
      )}

      <div className={`section-head ${layout === 'stacked' ? 'is-stacked' : ''}`.trim()}>
        <h2 className="h2-section">{title}</h2>
        {lead && layout !== 'below' && <p className="lead">{lead}</p>}
      </div>

      <hr className="rule" />

      {lead && layout === 'below' && <p className="lead lead-right">{lead}</p>}
    </>
  );
}
