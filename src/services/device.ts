/** Screen Wake Lock adapter with feature detection. */
export interface WakeLockHandle {
  release(): Promise<void>;
  readonly supported: boolean;
}

export async function requestWakeLock(): Promise<WakeLockHandle> {
  const nav = navigator as Navigator & {
    wakeLock?: { request(type: 'screen'): Promise<{ release(): Promise<void> }> };
  };
  if (!nav.wakeLock) {
    return { supported: false, release: async () => {} };
  }
  try {
    const sentinel = await nav.wakeLock.request('screen');
    return {
      supported: true,
      release: () => sentinel.release(),
    };
  } catch {
    return { supported: false, release: async () => {} };
  }
}

export interface StorageEstimate {
  supported: boolean;
  usageBytes?: number;
  quotaBytes?: number;
  percentUsed?: number;
}

export async function estimateStorage(): Promise<StorageEstimate> {
  if (!navigator.storage || typeof navigator.storage.estimate !== 'function') {
    return { supported: false };
  }
  const est = await navigator.storage.estimate();
  const usage = est.usage ?? 0;
  const quota = est.quota ?? 0;
  return {
    supported: true,
    usageBytes: usage,
    quotaBytes: quota,
    percentUsed: quota > 0 ? (usage / quota) * 100 : undefined,
  };
}

export function isQuotaError(error: unknown): boolean {
  if (error instanceof DOMException) {
    return error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED';
  }
  return error instanceof Error && /quota/i.test(error.message);
}
