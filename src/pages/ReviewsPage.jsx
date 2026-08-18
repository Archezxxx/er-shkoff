import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { REVIEW_CTA } from '../data/content';

/* Оставить отзыв (стр. 24) */
export default function ReviewsPage({ onBack, onToast }) {
  const [text, setText] = useState('');

  const submit = () => {
    if (text.trim().length < 4) {
      onToast('Напишите пару слов об отзыве', 'error');
      return;
    }
    setText('');
    onToast('Спасибо за отзыв');
    onBack();
  };

  return (
    <div className="container stack-page">
      <button type="button" className="back-pill" onClick={onBack}>
        <ArrowLeft size={13} />
        Назад на сайт
      </button>

      <h1 className="h1-page">{REVIEW_CTA.title}</h1>
      <hr className="rule" />
      <p className="lead" style={{ marginTop: '20px', maxWidth: '58ch' }}>
        {REVIEW_CTA.lead}
      </p>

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
