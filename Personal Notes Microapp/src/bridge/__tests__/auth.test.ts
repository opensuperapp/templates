import { afterEach, describe, expect, it, vi } from "vitest";

import { getIdToken, getToken } from "../auth";
import type { NativeBridge } from "../types";

afterEach(() => {
  delete window.nativebridge;
});

// A spy bridge lets us prove the override-then-request mechanics directly:
// the wrapper must assign resolveX before calling requestX, so by the time the
// request spy fires we can read back the resolver the host would invoke.
function stubBridge(): NativeBridge {
  return {
    requestToken: vi.fn(),
    resolveToken: vi.fn(),
    requestIdToken: vi.fn(),
    resolveIdToken: vi.fn(),
  } as unknown as NativeBridge;
}

describe("getToken", () => {
  it("assigns resolveToken then calls requestToken, resolving with the host's token", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = getToken();
    expect(bridge.requestToken).toHaveBeenCalledOnce();

    bridge.resolveToken("access-123");
    await expect(promise).resolves.toBe("access-123");
  });

  it("rejects when the bridge is absent", async () => {
    await expect(getToken()).rejects.toThrow();
  });
});

describe("getIdToken", () => {
  it("assigns resolveIdToken then calls requestIdToken, resolving with the host's token", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = getIdToken();
    expect(bridge.requestIdToken).toHaveBeenCalledOnce();

    bridge.resolveIdToken("id-456");
    await expect(promise).resolves.toBe("id-456");
  });

  it("rejects when the bridge is absent", async () => {
    await expect(getIdToken()).rejects.toThrow();
  });
});
