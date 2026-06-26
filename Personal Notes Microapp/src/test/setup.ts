import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// This jsdom build exposes a `localStorage` object without the Storage methods,
// so back it with an in-memory Storage when the real implementation is missing.
// The mock bridge persists AsyncStorage/SecureStore through localStorage; without
// this, those code paths can't be exercised under jsdom.
if (typeof localStorage === "undefined" || typeof localStorage.getItem !== "function") {
  const store = new Map<string, string>();
  const polyfill: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => (store.has(key) ? store.get(key)! : null),
    key: (index) => Array.from(store.keys())[index] ?? null,
    removeItem: (key) => void store.delete(key),
    setItem: (key, value) => void store.set(key, String(value)),
  };
  Object.defineProperty(globalThis, "localStorage", { value: polyfill, configurable: true });
}

// React Testing Library does not auto-clean between tests under Vitest's
// globals mode, so unmount rendered trees ourselves to keep tests isolated.
afterEach(() => {
  cleanup();
});
