/**
 * Tiny localStorage-backed external store for use with `useSyncExternalStore`.
 *
 * - Server snapshot is always the empty value, so SSR and hydration match.
 * - The client snapshot is referentially stable until storage actually changes.
 * - Updates broadcast to every subscriber in this tab and (via the `storage`
 *   event) to other tabs.
 * - If localStorage is unavailable (private mode, blocked), it falls back to
 *   in-memory state so the UI keeps working for the session.
 */
export interface LocalStore<T> {
  subscribe: (listener: () => void) => () => void;
  get: () => T;
  getServer: () => T;
  set: (next: T) => void;
}

export function createLocalStore<T>(
  key: string,
  empty: T,
  parse: (value: unknown) => T,
): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined = undefined;
  let cachedValue: T = empty;
  let storageAttached = false;

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) notify();
  }

  function get(): T {
    if (typeof window === "undefined") return empty;

    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cachedValue;
    }

    if (raw === cachedRaw) return cachedValue;

    cachedRaw = raw;
    if (raw === null) {
      cachedValue = empty;
    } else {
      try {
        cachedValue = parse(JSON.parse(raw));
      } catch {
        cachedValue = empty;
      }
    }
    return cachedValue;
  }

  function set(next: T) {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedValue = next;
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      /* storage unavailable: keep the in-memory value */
    }
    notify();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!storageAttached && typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
      storageAttached = true;
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && storageAttached) {
        window.removeEventListener("storage", onStorage);
        storageAttached = false;
      }
    };
  }

  return { subscribe, get, getServer: () => empty, set };
}
