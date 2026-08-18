import { MessageCircle } from 'lucide-react';

/* Чёрный круг поддержки с красной единицей — правый нижний угол макетов */
export default function SupportFab({ onOpen }) {
  return (
    <button type="button" className="support-fab" onClick={onOpen} aria-label="Открыть поддержку">
      <MessageCircle size={22} />
      <span className="fab-badge">1</span>
    </button>
  );
}
