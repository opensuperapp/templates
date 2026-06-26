import { afterEach, describe, expect, it } from "vitest";

import { getToken } from "../auth";
import { installMockBridge } from "../mock";
import { confirmAlert, getLocalData, saveLocalData, scanQr, secureStoreGet, secureStoreSet } from "../native";
import type { NativeBridge } from "../types";

afterEach(() => {
  delete window.nativebridge;
  localStorage.clear();
});

describe("installMockBridge", () => {
  it("installs a stub when none is present", () => {
    expect(window.nativebridge).toBeUndefined();
    installMockBridge();
    expect(window.nativebridge).toBeDefined();
  });

  it("never overwrites an existing host bridge", () => {
    const real = { requestToken: () => {} } as unknown as NativeBridge;
    window.nativebridge = real;
    installMockBridge();
    expect(window.nativebridge).toBe(real);
  });

  it("resolves a fake token end-to-end via override-then-request", async () => {
    installMockBridge();
    await expect(getToken()).resolves.toMatch(/.+/);
  });

  it("round-trips AsyncStorage: save then get returns the stored value", async () => {
    installMockBridge();
    await saveLocalData("note", "hello");
    await expect(getLocalData("note")).resolves.toBe("hello");
  });

  it("returns null for a missing AsyncStorage key", async () => {
    installMockBridge();
    await expect(getLocalData("absent")).resolves.toBeNull();
  });

  it("round-trips SecureStore independently of AsyncStorage", async () => {
    installMockBridge();
    await secureStoreSet("secret", "s3cr3t");
    await expect(secureStoreGet("secret")).resolves.toBe("s3cr3t");
    // Same key name must not collide across the two stores.
    await expect(getLocalData("secret")).resolves.toBeNull();
  });

  it("defaults confirmAlert to confirm without throwing in jsdom", async () => {
    installMockBridge();
    await expect(
      confirmAlert({ title: "T", message: "M", confirmButtonText: "Y", cancelButtonText: "N" }),
    ).resolves.toBe("confirm");
  });

  it("resolves a sample QR string without throwing in jsdom", async () => {
    installMockBridge();
    await expect(scanQr()).resolves.toMatch(/.+/);
  });
});
