import { useEffect } from 'react';
import { useUiStore } from '@app/store';
import { copy } from '@config/copy';
import { Button } from './ui';

export function LiveRegion() {
  const announcement = useUiStore((s) => s.announcement);
  return (
    <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  );
}

export function ToastRegion() {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);
  if (toasts.length === 0) return null;
  return (
    <div className="toast-region">
      {toasts.map((t) => (
        <div key={t.id} className="toast" role="status">
          <div className="row-between">
            <span>{t.message}</span>
            <button
              className="btn btn-ghost"
              style={{ minHeight: 32, padding: '2px 10px' }}
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OfflineBanner() {
  const offline = useUiStore((s) => s.offline);
  const setOffline = useUiStore((s) => s.setOffline);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, [setOffline]);
  if (!offline) return null;
  return (
    <div className="offline-banner" role="status">
      {copy.offlineBanner}
    </div>
  );
}

export function CelebrationOverlay() {
  const celebration = useUiStore((s) => s.celebration);
  const clear = useUiStore((s) => s.clearCelebration);
  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(clear, 6000);
    return () => clearTimeout(timer);
  }, [celebration, clear]);

  if (!celebration) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && clear()}>
      <div className="dialog reveal" role="alertdialog" aria-labelledby="celebrate-title">
        <h2 id="celebrate-title">{celebration.title}</h2>
        <p>{celebration.detail}</p>
        {celebration.achievements.length > 0 && (
          <ul className="stack-sm" style={{ listStyle: 'none', padding: 0 }}>
            {celebration.achievements.map((a) => (
              <li key={a.name} className="card card-raised">
                <strong>🏅 {a.name}</strong>
                <div className="muted">{a.reason}</div>
              </li>
            ))}
          </ul>
        )}
        <Button variant="primary" block onClick={clear} style={{ marginTop: 16 }}>
          Continue
        </Button>
      </div>
    </div>
  );
}
