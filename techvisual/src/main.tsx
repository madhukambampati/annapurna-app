import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import './styles/platform.css';
import './styles/beginner.css';
import './styles/journey.css';
import './styles/studio.css';
import './styles/showcase.css';
import App from './App';

const root = document.getElementById('root')!;
// Keep the static introduction on screen through route and lesson suspense.
// Hand off in the same paint as the first real content or error message.
const opening = document.getElementById('first-read');
if (opening) {
  const observer = new MutationObserver(() => {
    if (root.querySelector('#main > .loading') && !root.querySelector('#main h1, [role="alert"]')) return;
    observer.disconnect();
    opening.remove();
    delete document.documentElement.dataset.opening;
    delete document.documentElement.dataset.route;
  });
  observer.observe(root, { childList: true, subtree: true });
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
