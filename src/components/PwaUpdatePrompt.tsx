import React, { useEffect, useState } from 'react';

type UpdateAvailableEvent = CustomEvent<ServiceWorkerRegistration>;

export const PwaUpdatePrompt: React.FC = () => {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const handleUpdateAvailable = (event: Event) => {
      setRegistration((event as UpdateAvailableEvent).detail);
    };

    window.addEventListener('pwa:update-available', handleUpdateAvailable);
    return () => window.removeEventListener('pwa:update-available', handleUpdateAvailable);
  }, []);

  if (!registration) return null;

  const updateApp = () => {
    if (!registration.waiting) return;

    setIsUpdating(true);
    const reload = () => window.location.reload();
    navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  };

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-[100] mx-auto w-auto max-w-sm rounded-xl border border-slate-200 bg-white p-4 shadow-lg sm:inset-x-auto sm:right-5 sm:w-[360px]"
    >
      <h2 className="text-sm font-semibold text-slate-900">Update Available</h2>
      <p className="mt-1 text-sm leading-5 text-slate-600">
        A new version of the app is available. Update now to get the latest improvements.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setRegistration(null)}
          disabled={isUpdating}
          className="min-h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Later
        </button>
        <button
          type="button"
          onClick={updateApp}
          disabled={isUpdating}
          className="min-h-10 rounded-lg bg-slate-900 px-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUpdating ? 'Updating...' : 'Update App'}
        </button>
      </div>
    </aside>
  );
};
