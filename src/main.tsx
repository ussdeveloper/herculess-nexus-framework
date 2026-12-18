import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/nexus.css';
import App from './app/App';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Hercules Hexus: #root container was not found.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
