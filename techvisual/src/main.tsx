import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import './styles/platform.css';
import './styles/beginner.css';
import './styles/journey.css';
import './styles/studio.css';
import './styles/showcase.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
