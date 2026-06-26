// Copyright (c) 2026 WSO2 LLC. (https://www.wso2.com).
//
// WSO2 LLC. licenses this file to you under the Apache License,
// Version 2.0 (the "License"); you may not use this file except
// in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied.  See the License for the
// specific language governing permissions and limitations
// under the License.
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  composeEmail,
  confirmAlert,
  getLocalData,
  openExternalUrl,
  saveLocalData,
  scanQr,
  secureStoreGet,
  secureStoreSet,
  subscribeKeyboard,
} from "../native";
import type { NativeBridge } from "../types";

afterEach(() => {
  delete window.nativebridge;
});

// Bare spy bridge — only the methods a given test exercises need to exist.
function stubBridge(): NativeBridge {
  return {
    requestGetLocalData: vi.fn(),
    requestSaveLocalData: vi.fn(),
    requestSecureStorePersistence: vi.fn(),
    requestSecureStoreRetrieval: vi.fn(),
    requestConfirmAlert: vi.fn(),
    requestComposeEmail: vi.fn(),
    requestQr: vi.fn(),
    requestOpenUrl: vi.fn(),
    requestKeyboardWillShow: vi.fn(),
    requestKeyboardWillHide: vi.fn(),
  } as unknown as NativeBridge;
}

describe("getLocalData", () => {
  it("resolves the stored value", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = getLocalData("k");
    expect(bridge.requestGetLocalData).toHaveBeenCalledWith("k");

    bridge.resolveGetLocalData({ value: "stored" });
    await expect(promise).resolves.toBe("stored");
  });

  it("resolves null when the key is missing", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = getLocalData("k");
    bridge.resolveGetLocalData({ value: undefined });
    await expect(promise).resolves.toBeNull();
  });

  it("rejects when the host calls rejectGetLocalData", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = getLocalData("k");
    bridge.rejectGetLocalData?.("boom");
    await expect(promise).rejects.toThrow("boom");
  });

  it("rejects when the bridge is absent", async () => {
    await expect(getLocalData("k")).rejects.toThrow();
  });
});

describe("saveLocalData", () => {
  it("resolves on success", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = saveLocalData("k", "v");
    expect(bridge.requestSaveLocalData).toHaveBeenCalledWith("k", "v");

    bridge.resolveSaveLocalData();
    await expect(promise).resolves.toBeUndefined();
  });

  it("rejects when the host calls rejectSaveLocalData", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = saveLocalData("k", "v");
    bridge.rejectSaveLocalData?.("nope");
    await expect(promise).rejects.toThrow("nope");
  });

  it("rejects when the bridge is absent", async () => {
    await expect(saveLocalData("k", "v")).rejects.toThrow();
  });
});

describe("secureStoreSet", () => {
  it("resolves on success", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = secureStoreSet("k", "v");
    expect(bridge.requestSecureStorePersistence).toHaveBeenCalledWith("k", "v");

    bridge.resolveSecureStorePersistence();
    await expect(promise).resolves.toBeUndefined();
  });

  it("rejects when the host calls reject", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = secureStoreSet("k", "v");
    bridge.rejectSecureStorePersistence?.("fail");
    await expect(promise).rejects.toThrow("fail");
  });
});

describe("secureStoreGet", () => {
  it("resolves the stored value", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = secureStoreGet("k");
    expect(bridge.requestSecureStoreRetrieval).toHaveBeenCalledWith("k");

    bridge.resolveSecureStoreRetrieval({ value: "secret" });
    await expect(promise).resolves.toBe("secret");
  });

  it("resolves null when the key is missing", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = secureStoreGet("k");
    bridge.resolveSecureStoreRetrieval({ value: undefined });
    await expect(promise).resolves.toBeNull();
  });

  it("rejects when the host calls reject", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = secureStoreGet("k");
    bridge.rejectSecureStoreRetrieval?.("fail");
    await expect(promise).rejects.toThrow("fail");
  });
});

describe("confirmAlert", () => {
  it("resolves the chosen action", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const config = { title: "T", message: "M", confirmButtonText: "Y", cancelButtonText: "N" };
    const promise = confirmAlert(config);
    expect(bridge.requestConfirmAlert).toHaveBeenCalledWith("T", "M", "Y", "N");

    bridge.resolveConfirmAlert("cancel");
    await expect(promise).resolves.toBe("cancel");
  });

  it("rejects when the bridge is absent", async () => {
    await expect(
      confirmAlert({ title: "T", message: "M", confirmButtonText: "Y", cancelButtonText: "N" }),
    ).rejects.toThrow();
  });
});

describe("composeEmail", () => {
  it("resolves on success", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const config = { to: ["a@b.c"], subject: "hi" };
    const promise = composeEmail(config);
    expect(bridge.requestComposeEmail).toHaveBeenCalledWith(config);

    bridge.resolveComposeEmail();
    await expect(promise).resolves.toBeUndefined();
  });

  it("rejects when the host calls rejectComposeEmail", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = composeEmail({});
    bridge.rejectComposeEmail?.("cancelled");
    await expect(promise).rejects.toThrow("cancelled");
  });
});

describe("scanQr", () => {
  it("resolves the scanned value", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = scanQr();
    expect(bridge.requestQr).toHaveBeenCalledOnce();

    bridge.resolveQrCode("qr-payload");
    await expect(promise).resolves.toBe("qr-payload");
  });

  it("rejects when the host calls rejectQr", async () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const promise = scanQr();
    bridge.rejectQr?.("no camera");
    await expect(promise).rejects.toThrow("no camera");
  });
});

describe("openExternalUrl", () => {
  it("requests the URL in a page sheet", () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    openExternalUrl("https://example.com");
    expect(bridge.requestOpenUrl).toHaveBeenCalledWith({
      url: "https://example.com",
      presentationStyle: "pageSheet",
    });
  });

  it("no-ops when the bridge is absent", () => {
    expect(() => openExternalUrl("https://example.com")).not.toThrow();
  });
});

describe("subscribeKeyboard", () => {
  it("invokes the handler on show and hide, and unsubscribes", () => {
    const bridge = stubBridge();
    window.nativebridge = bridge;

    const handler = vi.fn();
    const unsubscribe = subscribeKeyboard(handler);

    bridge.resolveKeyboardWillShow({ height: 300 });
    expect(handler).toHaveBeenLastCalledWith(true);

    bridge.resolveKeyboardWillHide();
    expect(handler).toHaveBeenLastCalledWith(false);

    unsubscribe();
    bridge.resolveKeyboardWillShow();
    bridge.resolveKeyboardWillHide();
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("returns a no-op unsubscribe when the bridge is absent", () => {
    const unsubscribe = subscribeKeyboard(vi.fn());
    expect(() => unsubscribe()).not.toThrow();
  });
});
