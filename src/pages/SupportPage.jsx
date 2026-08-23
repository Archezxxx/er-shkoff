import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUp, Paperclip } from 'lucide-react';
import { SUPPORT } from '../data/content';

/* Поддержка (стр. 25): чёрное окно чата с пузырями и строкой ввода.

   Пункт 23: раньше окно чата росло вниз с каждым сообщением — высота задавалась
   через min-height, поэтому «вниз уезжало» само окно вместе со страницей, а
   лента сообщений при этом не прокручивалась. Теперь высота окна фиксированная
   (в CSS), а прокручивается только лента внутри — как в любом мессенджере.
   Докручиваем плавно и только саму ленту, страницу не трогаем.

   Пункт 19: у отправки появилась анимация. Своё сообщение вылетает снизу вверх,
   кнопка отправки коротко подмигивает, и пока поддержка «печатает», в ленте
   стоит пузырь с тремя точками — ответ больше не появляется из ниоткуда. */

/* Сколько поддержка «печатает» перед ответом, мс */
const REPLY_DELAY = 1400;

/* Столько держится подсветка кнопки отправки, мс */
const PULSE = 420;

export default function SupportPage({ onBack }) {
  const [messages, setMessages] = useState(SUPPORT.messages);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [pulse, setPulse] = useState(false);
  const logRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* Докручиваем ленту к последнему сообщению. Плавно — чтобы было видно, что
     появилось новое, а не просто дёрнулось. Пузырь «печатает» тоже считается
     новым событием, поэтому в зависимостях и он. */
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;

    log.scrollTo({
      top: log.scrollHeight,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth'
    });
  }, [messages, typing]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;

    setDraft('');
    setMessages((prev) => [...prev, { from: 'out', text }]);

    setPulse(true);
    timers.current.push(setTimeout(() => setPulse(false), PULSE));

    setTyping(true);
    timers.current.push(
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [...prev, { from: 'in', text: SUPPORT.autoReply }]);
      }, REPLY_DELAY)
    );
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
        <div className="chat-log" ref={logRef} aria-live="polite">
          {messages.map((message, i) => (
            <div
              key={`${i}-${message.text}`}
              className={`bubble ${message.from === 'in' ? 'bubble-in' : 'bubble-out'}`}
            >
              {message.text}
            </div>
          ))}

          {typing && (
            <div className="bubble bubble-in bubble-typing" aria-label="Поддержка печатает">
              <i />
              <i />
              <i />
            </div>
          )}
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
          <button
            type="button"
            className={`chat-circle chat-send ${pulse ? 'is-sending' : ''}`.trim()}
            onClick={send}
            aria-label="Отправить"
          >
            <ArrowUp size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
