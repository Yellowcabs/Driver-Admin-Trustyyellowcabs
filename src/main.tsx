import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt.tsx';
import './index.css';

// Public tracking/privacy pages do not register the admin service worker. Do not
// unregister an existing admin installation merely because its user opens a link.
if (typeof window !== 'undefined') {
  const isTrackingPage =
    window.location.search.includes('track=') ||
    window.location.search.includes('page=privacy');

  if ('serviceWorker' in navigator) {
    if (!isTrackingPage) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          let notifiedWorker: ServiceWorker | null = null;

          const notifyIfUpdateIsWaiting = (worker: ServiceWorker | null) => {
            if (!worker || worker.state !== 'installed' || !navigator.serviceWorker.controller || worker === notifiedWorker) return;
            notifiedWorker = worker;
            window.dispatchEvent(new CustomEvent<ServiceWorkerRegistration>('pwa:update-available', { detail: registration }));
          };

          if (registration.waiting) notifyIfUpdateIsWaiting(registration.waiting);
          registration.addEventListener('updatefound', () => {
            const installingWorker = registration.installing;
            installingWorker?.addEventListener('statechange', () => notifyIfUpdateIsWaiting(installingWorker));
          });

          const checkForUpdate = () => {
            if (document.visibilityState === 'visible') void registration.update();
          };

          checkForUpdate();
          document.addEventListener('visibilitychange', checkForUpdate);
          window.addEventListener('pageshow', checkForUpdate);
        })
        .catch(() => {});
    }
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <PwaUpdatePrompt />
  </StrictMode>
);
