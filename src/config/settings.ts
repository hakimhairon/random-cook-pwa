import type { ThemePreference, MotionPreference } from '@domain/shared/types';
import type { DrawWeightPolicy, DrawFilters } from '@domain/draw/draw.entity';
import { DEFAULT_DRAW_POLICY, DEFAULT_DRAW_FILTERS } from '@domain/draw/draw.entity';

export interface AppSettings {
  id: 'app-settings';
  theme: ThemePreference;
  motion: MotionPreference;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  celebrationEnabled: boolean;
  streakVisible: boolean;
  drawAnimationMs: number;
  drawPolicy: DrawWeightPolicy;
  defaultFilters: DrawFilters;
  locale: string;
  updatedAt: string;
}

export function defaultSettings(now: string): AppSettings {
  return {
    id: 'app-settings',
    theme: 'system',
    motion: 'system',
    soundEnabled: false,
    hapticsEnabled: true,
    celebrationEnabled: true,
    streakVisible: true,
    drawAnimationMs: 1200,
    drawPolicy: { ...DEFAULT_DRAW_POLICY },
    defaultFilters: { ...DEFAULT_DRAW_FILTERS },
    locale: 'en',
    updatedAt: now,
  };
}
