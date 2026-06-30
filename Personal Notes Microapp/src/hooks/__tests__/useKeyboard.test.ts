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
