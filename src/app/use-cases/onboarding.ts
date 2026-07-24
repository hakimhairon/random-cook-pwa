import type { AppContext } from '../container';
import type { LocalProfile } from '@domain/progression/progression.entity';
import type { AppSettings } from '@config/settings';
import { defaultSettings } from '@config/settings';
import { SEED_DISHES, seedToDish } from '@config/seed-data';
import { initialStreak } from '@domain/progression/streak';
import { sourceKeys } from '@domain/progression/source-key';
import { XP } from '@domain/progression/reward-policy';
import { recordProgress } from './progression';

export interface Bootstrap {
  profile: LocalProfile;
  settings: AppSettings;
}

/** Ensure a profile, settings, and streak baseline exist. */
export async function ensureBootstrap(ctx: AppContext): Promise<Bootstrap> {
  const now = ctx.clock.nowIso();
  let profile = await ctx.repos.profile.get();
  if (!profile) {
    profile = {
      id: ctx.ids.create(),
      onboardingCompleted: false,
      createdAt: now,
      updatedAt: now,
    };
    await ctx.repos.profile.put(profile);
  }
  let settings = await ctx.repos.settings.get();
  if (!settings) {
    settings = defaultSettings(now);
    await ctx.repos.settings.put(settings);
  }
  const streak = await ctx.repos.streak.get();
  if (!streak) {
    await ctx.repos.streak.put(initialStreak(now));
  }
  return { profile, settings };
}

export async function addStarterDishes(ctx: AppContext, codes: string[]): Promise<number> {
  const selected = SEED_DISHES.filter((s) => codes.includes(s.code));
  for (const seed of selected) {
    await ctx.repos.dishes.put(seedToDish(seed, ctx));
  }
  return selected.length;
}

export async function completeOnboarding(
  ctx: AppContext,
  displayName?: string,
): Promise<LocalProfile> {
  const { profile } = await ensureBootstrap(ctx);
  const updated: LocalProfile = {
    ...profile,
    ...(displayName ? { displayName } : {}),
    onboardingCompleted: true,
    updatedAt: ctx.clock.nowIso(),
  };
  await ctx.repos.profile.put(updated);
  await recordProgress(ctx, {
    type: 'onboarding_completed',
    sourceKey: sourceKeys.onboarding(profile.id),
    xpDelta: XP.onboarding,
    coinDelta: 0,
  });
  return updated;
}

export async function updateProfileName(ctx: AppContext, displayName: string): Promise<void> {
  const profile = await ctx.repos.profile.get();
  if (!profile) return;
  await ctx.repos.profile.put({ ...profile, displayName, updatedAt: ctx.clock.nowIso() });
}
