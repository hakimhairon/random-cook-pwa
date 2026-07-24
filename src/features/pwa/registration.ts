import { registerSW } from 'virtual:pwa-register';
import { usePwaStore, type BeforeInstallPromptEvent } from './pwa.store';

/** Register the service worker (production only) and wire install/update state. */
export function initPwa(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    usePwaStore.getState().setDeferredPrompt(e as BeforeInstallPromptEvent);
  });

  window.addEventListener('appinstalled', () => {
    usePwaStore.getState().setInstalled(true);
    usePwaStore.getState().setDeferredPrompt(null);
  });

  if (import.meta.env.PROD) {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        usePwaStore.getState().setUpdate(async (reload = true) => {
          await updateSW(reload);
        });
      },
    });
  }
}
