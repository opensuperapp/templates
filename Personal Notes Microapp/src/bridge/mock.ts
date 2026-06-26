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
import type { NativeBridge } from "./types";

// Distinct prefixes keep the two stores from colliding on a shared key name and
// mirror the host's split between AsyncStorage (plain) and SecureStore (secure).
const ASYNC_PREFIX = "mock.async.";
const SECURE_PREFIX = "mock.secure.";

const FAKE_TOKEN = "mock-access-token";
const FAKE_ID_TOKEN = "mock-id-token";
const SAMPLE_QR = "https://example.com/import?note=Sample%20note";

// requestX fires its resolve asynchronously, matching the real host's round-trip
// so the override-then-request flow (assign resolveX, then call requestX) holds
// in a plain browser and in jsdom alike.
function later(run: () => void): void {
  queueMicrotask(run);
}

// jsdom's confirm/prompt/open throw "Not implemented"; this lets interactive
// stubs attempt the real browser dialog yet fall back to a deterministic default.
function attempt<T>(run: () => T, fallback: T): T {
  try {
    return run();
  } catch {
    return fallback;
  }
}

export function installMockBridge(): void {
  // Never overwrite a real host bridge.
  if (window.nativebridge) {
    return;
  }

  const bridge: NativeBridge = {
    requestToken: () => later(() => bridge.resolveToken(FAKE_TOKEN)),
    resolveToken: () => {},
    requestIdToken: () => later(() => bridge.resolveIdToken(FAKE_ID_TOKEN)),
    resolveIdToken: () => {},

    requestGetLocalData: (key) => {
      const value = localStorage.getItem(ASYNC_PREFIX + key);
      later(() => bridge.resolveGetLocalData({ value: value ?? undefined }));
    },
    resolveGetLocalData: () => {},
    requestSaveLocalData: (key, value) => {
      localStorage.setItem(ASYNC_PREFIX + key, value);
      later(() => bridge.resolveSaveLocalData());
    },
    resolveSaveLocalData: () => {},

    requestSecureStorePersistence: (key, value) => {
      localStorage.setItem(SECURE_PREFIX + key, value);
      later(() => bridge.resolveSecureStorePersistence());
    },
    resolveSecureStorePersistence: () => {},
    requestSecureStoreRetrieval: (key) => {
      const value = localStorage.getItem(SECURE_PREFIX + key);
      later(() => bridge.resolveSecureStoreRetrieval({ value: value ?? undefined }));
    },
    resolveSecureStoreRetrieval: () => {},

    requestConfirmAlert: (title, message) => {
      // jsdom's confirm returns undefined (not a real choice); only an explicit
      // false from a genuine browser dialog counts as cancel. Default is confirm.
      const ok = attempt(() => window.confirm(`${title}\n\n${message}`), true);
      later(() => bridge.resolveConfirmAlert(ok !== false ? "confirm" : "cancel"));
    },
    resolveConfirmAlert: () => {},

    requestComposeEmail: (config) => {
      attempt(() => console.log("[mock bridge] composeEmail", config), undefined);
      later(() => bridge.resolveComposeEmail());
    },
    resolveComposeEmail: () => {},

    requestQr: () => {
      const value = attempt(() => window.prompt("Mock QR scan — enter a value") ?? SAMPLE_QR, SAMPLE_QR);
      later(() => bridge.resolveQrCode(value));
    },
    resolveQrCode: () => {},

    requestOpenUrl: (config) => {
      attempt(() => console.log("[mock bridge] openUrl", config.url), undefined);
    },

    requestKeyboardWillShow: () => {},
    requestKeyboardWillHide: () => {},
    resolveKeyboardWillShow: () => {},
    resolveKeyboardWillHide: () => {},
  };

  window.nativebridge = bridge;
}
