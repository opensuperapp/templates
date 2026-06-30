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
import { withBridge } from "./internal";
import type { ConfirmAlertAction, ConfirmAlertConfig, EmailConfig } from "./types";

// Local data values cross the bridge as plain strings. The original portal
// base64-encoded them for its host; that transform would belong here if a host
// ever requires it. Kept transparent on purpose.

// Each bridge topic has one shared resolve/reject slot on the bridge object.
// Concurrent calls to the same topic would overwrite that slot, causing the
// earlier promise to hang or resolve with the wrong response. Serialising per
// topic ensures at most one request is in-flight at a time per slot.
function makeSerializer() {
  let last: Promise<unknown> = Promise.resolve();
  return function serialise<T>(task: () => Promise<T>): Promise<T> {
    const p = last.then(task, task);
    last = p.catch(() => {});
    return p;
  };
}

const serGetLocalData = makeSerializer();
const serSaveLocalData = makeSerializer();
const serSecureStoreGet = makeSerializer();
const serSecureStoreSet = makeSerializer();
const serConfirmAlert = makeSerializer();
const serComposeEmail = makeSerializer();
const serScanQr = makeSerializer();

export function getLocalData(key: string): Promise<string | null> {
  return serGetLocalData(() =>
    new Promise<string | null>((resolve, reject) =>
      withBridge((bridge) => {
        bridge.resolveGetLocalData = (data) => resolve(data.value ?? null);
        bridge.rejectGetLocalData = (error) => reject(new Error(error));
        bridge.requestGetLocalData(key);
      }),
    ),
  );
}

export function saveLocalData(key: string, value: string): Promise<void> {
  return serSaveLocalData(() =>
    new Promise<void>((resolve, reject) =>
      withBridge((bridge) => {
        bridge.resolveSaveLocalData = () => resolve();
        bridge.rejectSaveLocalData = (error) => reject(new Error(error));
        bridge.requestSaveLocalData(key, value);
      }),
    ),
  );
}

export function secureStoreSet(key: string, value: string): Promise<void> {
  return serSecureStoreSet(() =>
    new Promise<void>((resolve, reject) =>
      withBridge((bridge) => {
        bridge.resolveSecureStorePersistence = () => resolve();
        bridge.rejectSecureStorePersistence = (error) => reject(new Error(error));
        bridge.requestSecureStorePersistence(key, value);
      }),
    ),
  );
}

export function secureStoreGet(key: string): Promise<string | null> {
  return serSecureStoreGet(() =>
    new Promise<string | null>((resolve, reject) =>
      withBridge((bridge) => {
        bridge.resolveSecureStoreRetrieval = (data) => resolve(data.value ?? null);
        bridge.rejectSecureStoreRetrieval = (error) => reject(new Error(error));
        bridge.requestSecureStoreRetrieval(key);
      }),
    ),
  );
}

export function confirmAlert(config: ConfirmAlertConfig): Promise<ConfirmAlertAction> {
  return serConfirmAlert(() =>
    new Promise<ConfirmAlertAction>((resolve) =>
      withBridge((bridge) => {
        bridge.resolveConfirmAlert = resolve;
        bridge.requestConfirmAlert(config.title, config.message, config.confirmButtonText, config.cancelButtonText);
      }),
    ),
  );
}

export function composeEmail(config: EmailConfig): Promise<void> {
  return serComposeEmail(() =>
    new Promise<void>((resolve, reject) =>
      withBridge((bridge) => {
        bridge.resolveComposeEmail = () => resolve();
        bridge.rejectComposeEmail = (error) => reject(new Error(error));
        bridge.requestComposeEmail(config);
      }),
    ),
  );
}

export function scanQr(): Promise<string> {
  return serScanQr(() =>
    new Promise<string>((resolve, reject) =>
      withBridge((bridge) => {
        bridge.resolveQrCode = resolve;
        bridge.rejectQr = (error) => reject(new Error(error));
        bridge.requestQr();
      }),
    ),
  );
}

// Fire-and-forget: the contract has no resolve for openUrl. Bridge absence is a
// no-op rather than a throw — opening a link is non-critical, so a dev browser
// without the mock should degrade quietly instead of crashing the caller.
export function openExternalUrl(url: string): void {
  const bridge = window.nativebridge;
  bridge?.requestOpenUrl({ url, presentationStyle: "pageSheet" });
}

// Keyboard visibility is detected via visualViewport resize events, which is the
// reliable mechanism in mobile WebViews: the visual viewport shrinks when the
// soft keyboard appears while the layout viewport stays fixed.
//
// The bridge resolve overrides are kept so that a future host implementation that
// actively pushes keyboard events will also work without changes here.
// requestKeyboard* are intentionally not called: the host has no switch case for
// those topics and would log "Unknown topic" for each one.
export function subscribeKeyboard(handler: (visible: boolean) => void): () => void {
  const bridge = window.nativebridge;
  if (bridge) {
    bridge.resolveKeyboardWillShow = () => handler(true);
    bridge.resolveKeyboardWillHide = () => handler(false);
  }

  const vv = window.visualViewport;
  if (!vv) {
    return () => {
      if (bridge) {
        bridge.resolveKeyboardWillShow = () => {};
        bridge.resolveKeyboardWillHide = () => {};
      }
    };
  }

  const initialHeight = vv.height;

  function onResize() {
    // Soft keyboards cover 40-50 % of the screen; a 25 % threshold avoids false
    // positives from address-bar hide/show and other small layout shifts.
    // vv is guaranteed non-null here: the early return above handles the null case.
    handler(vv!.height < initialHeight * 0.75);
  }

  vv.addEventListener("resize", onResize);

  return () => {
    vv.removeEventListener("resize", onResize);
    if (bridge) {
      bridge.resolveKeyboardWillShow = () => {};
      bridge.resolveKeyboardWillHide = () => {};
    }
  };
}
