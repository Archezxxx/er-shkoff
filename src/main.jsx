import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';
/* Подвал живёт в отдельном файле и подключается после index.css — при равной
   специфичности выигрывают его правила (пункт 13) */
import './styles/footer.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
