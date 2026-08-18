/* Логотип: «ер.» строчными, «ШКОФФ» прописными — как в макетах */
export default function Logo({ withTagline = false, tagline = '' }) {
  const mark = (
    <span className="logo">
      ер.<span className="logo-caps">шкофф</span>
    </span>
  );

  if (!withTagline) return mark;

  return (
    <span className="logo-stack">
      {mark}
      <span className="logo-tagline">{tagline}</span>
    </span>
  );
}
