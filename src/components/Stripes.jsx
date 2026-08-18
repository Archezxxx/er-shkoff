import { useId } from 'react';

/* Диагональные полосы — декоративная подложка из макетов (стр. 09 / 20).
   Сделано на inline-SVG, а не на repeating-linear-gradient: в макете каждая
   полоса гаснет по своей длине отдельно, повторяющийся градиент так не умеет. */

const TONES = ['var(--s1)', 'var(--s2)', 'var(--s3)'];

/* Полосы: x — сдвиг, w — толщина, t — тон, f — как гаснет, o — прозрачность.
   Набор фиксированный, чтобы рисунок не «дрожал» между перерисовками. */
const STRIPES = [
  { x: -180, w: 70, t: 0, f: 'a', o: 0.5 },
  { x: -60, w: 14, t: 2, f: 't', o: 0.35 },
  { x: 40, w: 90, t: 1, f: 'a', o: 0.6 },
  { x: 200, w: 26, t: 0, f: 'b', o: 0.45 },
  { x: 300, w: 12, t: 2, f: 'a', o: 0.3 },
  { x: 380, w: 60, t: 1, f: 't', o: 0.5 },
  { x: 520, w: 100, t: 0, f: 'a', o: 0.4 },
  { x: 680, w: 18, t: 2, f: 'b', o: 0.4 },
  { x: 760, w: 44, t: 1, f: 'a', o: 0.55 },
  { x: 880, w: 76, t: 0, f: 't', o: 0.45 },
  { x: 1020, w: 12, t: 2, f: 'a', o: 0.32 },
  { x: 1100, w: 54, t: 1, f: 'b', o: 0.5 },
  { x: 1220, w: 30, t: 0, f: 'a', o: 0.42 },
  { x: 1330, w: 84, t: 1, f: 't', o: 0.5 },
  { x: 1460, w: 16, t: 2, f: 'a', o: 0.34 }
];

/* t — гаснет вверху, b — внизу, a — с двух сторон */
const FADES = {
  t: [
    [0, 0],
    [0.34, 1],
    [1, 1]
  ],
  b: [
    [0, 1],
    [0.66, 1],
    [1, 0]
  ],
  a: [
    [0, 0],
    [0.3, 1],
    [0.72, 1],
    [1, 0]
  ]
};

export default function Stripes({ variant = 'graphite', angle = 34, className = '' }) {
  const uid = useId().replace(/:/g, '');

  return (
    <div className={`stripes stripes-${variant} ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 1500 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          {Object.keys(FADES).map((fade) =>
            TONES.map((tone, i) => (
              <linearGradient
                key={`${fade}${i}`}
                id={`st-${uid}-${fade}${i}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                {FADES[fade].map(([offset, opacity], s) => (
                  <stop key={s} offset={offset} stopColor={tone} stopOpacity={opacity} />
                ))}
              </linearGradient>
            ))
          )}
        </defs>

        <g transform={`rotate(${angle} 750 500)`}>
          {STRIPES.map((s, i) => (
            <rect
              key={i}
              x={s.x}
              y={-900}
              width={s.w}
              height={2800}
              fill={`url(#st-${uid}-${s.f}${s.t})`}
              opacity={s.o}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
