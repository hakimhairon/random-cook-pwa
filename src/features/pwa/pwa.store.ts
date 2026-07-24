import { create } from 'zustand';

type UpdateFn = (reload?: boolean) => Promise<void>;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'rc-install-dismissed-until';
const DISMISS_DAYS = 14;

interface PwaState {
  updateAvailable: boolean;
  applyUpdate: UpdateFn | null;
  deferredPrompt: BeforeInstallPromptEvent | null;
  installed: boolean;
  setUpdate: (fn: UpdateFn) => void;
  setDeferredPrompt: (e: BeforeInstallPromptEvent | null) => void;
  setInstalled: (v: boolean) => void;
  canInstall: () => boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  dismissInstall: () => void;
  isDismissed: () => boolean;
}

export const usePwaStore = create<PwaState>((set, get) => ({
  updateAvailable: false,
  applyUpdate: null,
  deferredPrompt: null,
  installed:
    typeof window !== 'undefined' &&
    window.matchMedia?.('(display-mode: standalone)').matches,
  setUpdate: (fn) => set({ updateAvailable: true, applyUpdate: fn }),
  setDeferredPrompt: (e) => set({ deferredPrompt: e }),
  setInstalled: (v) => set({ installed: v }),
  canInstall: () => !!get().deferredPrompt && !get().installed && !get().isDismissed(),
  promptInstall: async () => {
    const evt = get().deferredPrompt;
    if (!evt) return 'unavailable';
    await evt.prompt();
    const choice = await evt.userChoice;
    set({ deferredPrompt: null });
    if (choice.outcome === 'dismissed') get().dismissInstall();
    else set({ installed: true });
    return choice.outcome;
  },
  dismissInstall: () => {
    const until = Date.now() + DISMISS_DAYS * 86400000;
    try {
      localStorage.setItem(DISMISS_KEY, String(until));
    } catch {
      /* ignore */
    }
    set({ deferredPrompt: null });
  },
  isDismissed: () => {
    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      return raw ? Number(raw) > Date.now() : false;
    } catch {
      return false;
    }
  },
}));

export type { BeforeInstallPromptEvent };
