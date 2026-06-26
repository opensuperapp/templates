import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useKeyboard } from "../useKeyboard";

const unsubscribe = vi.fn();
let lastHandler: ((visible: boolean) => void) | undefined;

const subscribeKeyboard = vi.fn((handler: (visible: boolean) => void) => {
  lastHandler = handler;
  return unsubscribe;
});

vi.mock("@bridge/native", () => ({
  subscribeKeyboard: (handler: (visible: boolean) => void) => subscribeKeyboard(handler),
}));

afterEach(() => {
  subscribeKeyboard.mockClear();
  unsubscribe.mockClear();
  lastHandler = undefined;
});

describe("useKeyboard", () => {
  it("starts false", () => {
    const { result } = renderHook(() => useKeyboard());
    expect(result.current).toBe(false);
  });

  it("flips to true on show and back to false on hide", () => {
    const { result } = renderHook(() => useKeyboard());

    act(() => lastHandler?.(true));
    expect(result.current).toBe(true);

    act(() => lastHandler?.(false));
    expect(result.current).toBe(false);
  });

  it("unsubscribes on unmount", () => {
    const { unmount } = renderHook(() => useKeyboard());
    const before = unsubscribe.mock.calls.length;

    unmount();

    expect(unsubscribe.mock.calls.length).toBe(before + 1);
  });
});
