export interface KeyValueStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export type SensorMode = "real" | "demo";

export function memoryStore(): KeyValueStore {
  const values = new Map<string, string>();
  return {
    getItem: (k) => values.get(k) ?? null,
    setItem(k, v) { values.set(k, v); },
    removeItem(k) { values.delete(k); },
  };
}

export function prefixedStore(base: KeyValueStore, prefix: string): KeyValueStore {
  return {
    getItem: (k) => base.getItem(prefix + k),
    setItem: (k, v) => base.setItem(prefix + k, v),
    removeItem: (k) => base.removeItem(prefix + k),
  };
}
