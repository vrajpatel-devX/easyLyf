type Entry<T> = { data: T; timestamp: number };

const store = new Map<string, Entry<unknown>>();
const listeners = new Map<string, Set<() => void>>();

export function getCache<T>(key: string): T | undefined {
  return (store.get(key) as Entry<T> | undefined)?.data;
}

export function setCache<T>(key: string, data: T) {
  store.set(key, { data, timestamp: Date.now() });
  listeners.get(key)?.forEach((fn) => fn());
}

export function invalidateCache(key: string) {
  store.delete(key);
  listeners.get(key)?.forEach((fn) => fn());
}

export function isStale(key: string, maxAgeMs: number): boolean {
  const entry = store.get(key);
  if (!entry) return true;
  return Date.now() - entry.timestamp > maxAgeMs;
}

export function subscribe(key: string, fn: () => void) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(fn);
  return () => listeners.get(key)?.delete(fn);
}
