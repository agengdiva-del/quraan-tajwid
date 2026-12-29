import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

export const STORAGE_KEYS = {
  settings: 'elarjawy_settings_v1',
  bookmarks: 'elarjawy_bookmarks_v1',
  lastRead: 'elarjawy_last_read_v1',
  history: 'elarjawy_history_v1',
  khatam: 'elarjawy_khatam_v1',
} as const;

function isNativePreferencesAvailable(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Preferences');
  } catch {
    return false;
  }
}

let nativeMirrorEnabled = !isNativePreferencesAvailable();

export function enableNativeMirror(): void {
  nativeMirrorEnabled = true;
}

export function readStorageSync<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  let serialized = '';
  try {
    serialized = JSON.stringify(value);
  } catch {
    return;
  }

  try {
    localStorage.setItem(key, serialized);
  } catch {
    // Ignore quota or private-mode errors safely
  }

  if (nativeMirrorEnabled && isNativePreferencesAvailable()) {
    void Preferences.set({ key, value: serialized }).catch(() => {
      // Ignore native bridge errors gracefully
    });
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }

  if (isNativePreferencesAvailable()) {
    void Preferences.remove({ key }).catch(() => {
      // Ignore
    });
  }
}

/**
 * On Android/iOS APK builds, restore persisted values from Capacitor Preferences
 * so user reading history, bookmarks, settings, and khatam progress remain intact
 * even if the WebView ever clears localStorage.
 */
export async function readPreferenceBackup<T>(key: string): Promise<T | null> {
  if (!isNativePreferencesAvailable()) return null;
  try {
    const { value } = await Preferences.get({ key });
    if (!value) return null;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore
    }
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function isValidPageNumber(num: unknown): num is number {
  return typeof num === 'number' && Number.isInteger(num) && num >= 1 && num <= 604;
}
