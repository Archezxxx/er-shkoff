import { Star } from 'lucide-react';

/* Карточка отзыва — общая для ленты на главной и страницы всех отзывов,
   чтобы оценка, дата и подпись выглядели одинаково в обоих местах. */

/* 'YYYY-MM-DD' → «14 августа».
   Разбираем строку руками: new Date('2026-08-14') читается как UTC-полночь,
   и в отрицательных часовых поясах дата уезжала бы на день назад. */
export const formatReviewDate = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long'
  });
};

/* Звёзды монохромные: палитра брендбука цветов не предусматривает */
export function Stars({ rating }) {
  return (
    <span className="stars" aria-label={`Оценка ${rating} из 5`}>
      {[1, 2, 3, 4, 5].map((point) => (
        <Star
          key={point}
          size={13}
          strokeWidth={1.6}
          className={point <= rating ? 'star is-on' : 'star'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

/* cellRef нужен ленте на главной: она считает, какая карточка сейчас в центре,
   и для этого ей нужен доступ к самим узлам. */
export default function ReviewCard({ review, className = '', cellRef }) {
  return (
    <article className={`review-card ${className}`.trim()} ref={cellRef}>
      <div className="review-top">
        <Stars rating={review.rating} />
        <time className="review-date" dateTime={review.date}>
          {formatReviewDate(review.date)}
        </time>
      </div>

      <p className="review-text">{review.text}</p>

      <span className="review-author">
        — {review.author} · {review.city}
      </span>
    </article>
  );
}
