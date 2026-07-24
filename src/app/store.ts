import { create } from 'zustand';

export interface Toast {
  id: number;
  message: string;
}

export interface Celebration {
  title: string;
  detail: string;
  achievements: { name: string; reason: string }[];
}

interface UiState {
  toasts: Toast[];
  announcement: string;
  celebration: Celebration | null;
  offline: boolean;
  /** Bumped after any data mutation to trigger re-fetch in views. */
  dataVersion: number;
  pushToast: (message: string) => void;
  dismissToast: (id: number) => void;
  announce: (message: string) => void;
  celebrate: (c: Celebration) => void;
  clearCelebration: () => void;
  setOffline: (offline: boolean) => void;
  bumpData: () => void;
}

let toastId = 0;

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  announcement: '',
  celebration: null,
  offline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  dataVersion: 0,
  pushToast: (message) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts, { id, message }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  announce: (message) => set({ announcement: message }),
  celebrate: (celebration) => set({ celebration }),
  clearCelebration: () => set({ celebration: null }),
  setOffline: (offline) => set({ offline }),
  bumpData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
}));
