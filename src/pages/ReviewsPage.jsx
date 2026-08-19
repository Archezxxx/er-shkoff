import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import ReviewCard, { Stars } from '../components/ReviewCard';
import { REVIEWS, REVIEWS_PAGE, REVIEW_CTA } from '../data/content';

/* Все отзывы (пункт 17): фильтры «сначала свежие / хорошие оценки / плохие
   оценки» и форма отзыва под списком. Кнопка сюда живёт под лентой на главной —
   отдельный блок-призыв с главной убран (пункт 10). */

const sortFresh = (list) => [...list].sort((a, b) => b.date.localeCompare(a.date));

const FILTERS = {
  fresh: (list) => sortFresh(list),
  good: (list) => sortFresh(list.filter((review) => review.rating >= 4)),
  bad: (list) => sortFresh(list.filter((review) => review.rating <= 3))
};

export default function ReviewsPage({ onBack, onToast }) {
  const [filter, setFilter] = useState('fresh');
  const [text, setText] = useState('');

  const list = useMemo(() => (FILTERS[filter] ?? FILTERS.fresh)(REVIEWS), [filter]);

  /* Средняя по всем отзывам, а не по отфильтрованным: иначе на вкладке «плохие
     оценки» сайт рассказывал бы, что средняя оценка магазина — двойка. */
  const average = useMemo(() => {
    const sum = REVIEWS.reduce((total, review) => total + review.rating, 0);
    return Math.round((sum / REVIEWS.length) * 10) / 10;
  }, []);

  const submit = () => {
    if (text.trim().length < 4) {
      onToast('Напишите пару слов об отзыве', 'error');
      return;
    }
    setText('');
    onToast('Спасибо за отзыв');
  };

  return (
    <div className="container stack-page">
      <button type="button" className="back-pill" onClick={onBack}>
        <ArrowLeft size={13} />
        {REVIEWS_PAGE.back}
      </button>

      <h1 className="h1-page">{REVIEWS_PAGE.title}</h1>
      <hr className="rule" />

      <div className="reviews-summary">
        <div className="reviews-score">
          <span className="reviews-score-value">{average.toLocaleString('ru-RU')}</span>
          <span className="label">{REVIEWS_PAGE.ratingLabel}</span>
        </div>

        <div className="reviews-score">
          <Stars rating={Math.round(average)} />
          <span className="label">
            {REVIEWS_PAGE.countLabel}: {REVIEWS.length}
          </span>
        </div>

        <p className="reviews-summary-lead">{REVIEWS_PAGE.lead}</p>
      </div>

      <div className="reviews-filters pill-row" role="tablist" aria-label="Фильтр отзывов">
        {REVIEWS_PAGE.filters.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === filter}
            className={`pill ${item.id === filter ? 'is-active' : ''}`.trim()}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="reviews-list">
          {list.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <p className="reviews-empty">{REVIEWS_PAGE.empty}</p>
      )}

      <h2 className="h2-section reviews-write-title">{REVIEW_CTA.title}</h2>

      <div className="panel">
        <textarea
          className="panel-textarea"
          placeholder={REVIEW_CTA.placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </div>

      <div className="review-submit">
        <button type="button" className="btn btn-solid" onClick={submit}>
          {REVIEW_CTA.submit}
        </button>
      </div>
    </div>
  );
}
