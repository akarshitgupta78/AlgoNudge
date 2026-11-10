// Storage helper supporting both browser localStorage and chrome.storage.local

declare const chrome: any;

export const STORAGE_KEYS = {
  GEMINI_API_KEY: 'algonudge_gemini_api_key',
  PREFERRED_MODEL: 'algonudge_preferred_model',
} as const;

export async function getStoredValue<T = string>(key: string): Promise<T | null> {
  // If running in Chrome Extension context
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    try {
      const result = await chrome.storage.local.get(key);
      return (result[key] as T) ?? null;
    } catch (e) {
      console.warn('Failed to read chrome.storage.local, falling back to localStorage', e);
    }
  }

  // Fallback to window.localStorage for local testing/simulator
  if (typeof window !== 'undefined' && window.localStorage) {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  }

  return null;
}

export async function setStoredValue<T>(key: string, value: T): Promise<void> {
  // If running in Chrome Extension context
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    try {
      await chrome.storage.local.set({ [key]: value });
      return;
    } catch (e) {
      console.warn('Failed to write chrome.storage.local, falling back to localStorage', e);
    }
  }

  // Fallback to window.localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    const stringified = typeof value === 'string' ? value : JSON.stringify(value);
    window.localStorage.setItem(key, stringified);
  }
}

export async function removeStoredValue(key: string): Promise<void> {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    try {
      await chrome.storage.local.remove(key);
      return;
    } catch (e) {
      console.warn('Failed to remove chrome.storage.local', e);
    }
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(key);
  }
}

