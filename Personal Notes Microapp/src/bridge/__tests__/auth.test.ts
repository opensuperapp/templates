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
