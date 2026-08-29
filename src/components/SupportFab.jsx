import { MessageCircle } from 'lucide-react';

/* Чёрный круг поддержки — правый нижний угол макетов. Пункт 4: красной единицы
   больше нет — счётчик непрочитанных ничего не отражал, только пугал. */
export default function SupportFab({ onOpen }) {
  return (
    <button type="button" className="support-fab" onClick={onOpen} aria-label="Открыть поддержку">
      <MessageCircle size={22} />
    </button>
  );
}
