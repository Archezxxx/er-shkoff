import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUp, Paperclip } from 'lucide-react';
import { SUPPORT } from '../data/content';

/* Поддержка (стр. 25): чёрное окно чата с пузырями и строкой ввода */
export default function SupportPage({ onBack }) {
  const [messages, setMessages] = useState(SUPPORT.messages);
  const [draft, setDraft] = useState('');
  const logRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;

    setDraft('');
    setMessages((prev) => [...prev, { from: 'out', text }]);

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setMessages((prev) => [...prev, { from: 'in', text: SUPPORT.autoReply }]);
    }, 900);
  };

  return (
    <div className="container stack-page">
      <button type="button" className="back-pill" onClick={onBack}>
        <ArrowLeft size={13} />
        {SUPPORT.back}
      </button>

      <h1 className="h1-page">{SUPPORT.title}</h1>
      <hr className="rule" />

      <div className="chat">
        <div className="chat-log" ref={logRef}>
          {messages.map((message, i) => (
            <div
              key={`${i}-${message.text}`}
              className={`bubble ${message.from === 'in' ? 'bubble-in' : 'bubble-out'}`}
            >
              {message.text}
            </div>
          ))}
        </div>

        <div className="chat-input">
          <span className="chat-circle chat-clip" aria-hidden="true">
            <Paperclip size={17} />
          </span>
          <input
            type="text"
            placeholder={SUPPORT.placeholder}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') send();
            }}
            aria-label="Сообщение в поддержку"
          />
          <button type="button" className="chat-circle" onClick={send} aria-label="Отправить">
            <ArrowUp size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
