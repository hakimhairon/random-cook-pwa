import { useEffect } from 'react';
import { useCtx, useAsyncData } from './hooks';
import type { AppSettings } from '@config/settings';

export function useSettings() {
  const ctx = useCtx();
  return useAsyncData<AppSettings | undefined>(() => ctx.repos.settings.get(), []);
}

function applyTheme(theme: string, motion: string): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const resolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
  root.setAttribute('data-theme', resolvedTheme);

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const resolvedMotion =
    motion === 'system' ? (prefersReduced ? 'reduced' : 'full') : motion;
  root.setAttribute('data-motion', resolvedMotion);
}

/** Applies theme + motion preferences to the document root. */
export function ThemeManager() {
  const { data: settings } = useSettings();
  const theme = settings?.theme ?? 'system';
  const motion = settings?.motion ?? 'system';

  useEffect(() => {
    applyTheme(theme, motion);
    const mqDark = window.matchMedia?.('(prefers-color-scheme: dark)');
    const mqMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handler = () => applyTheme(theme, motion);
    mqDark?.addEventListener?.('change', handler);
    mqMotion?.addEventListener?.('change', handler);
    return () => {
      mqDark?.removeEventListener?.('change', handler);
      mqMotion?.removeEventListener?.('change', handler);
    };
  }, [theme, motion]);

  return null;
}

/** Whether reduced motion is currently active (system or in-app override). */
export function prefersReducedMotion(motion: string | undefined): boolean {
  if (motion === 'reduced') return true;
  if (motion === 'full') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
