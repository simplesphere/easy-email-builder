import type { JsonStorage } from './types';

function getStore(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (error) {
    console.error('localStorage unavailable', error);
    return null;
  }
}

/**
 * Thin JSON wrapper over localStorage that swallows quota and privacy-mode
 * errors so persistence failures never break editing.
 */
export const jsonStorage: JsonStorage = {
  read: <T>(key: string): T | null => {
    const store = getStore();
    if (!store) return null;
    try {
      const raw = store.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (error) {
      console.error('storage read failed', error);
      return null;
    }
  },
  write: (key, value) => {
    const store = getStore();
    if (!store) return;
    try {
      store.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('storage write failed', error);
    }
  },
  remove: (key) => {
    const store = getStore();
    if (!store) return;
    try {
      store.removeItem(key);
    } catch (error) {
      console.error('storage remove failed', error);
    }
  },
};

export type { JsonStorage } from './types';
