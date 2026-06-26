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
export interface BrowserConfiguration {
  url: string;
  presentationStyle: string;
  dismissButtonStyle?: string;
}

export interface ConfirmAlertConfig {
  title: string;
  message: string;
  confirmButtonText: string;
  cancelButtonText: string;
}

export type ConfirmAlertAction = "confirm" | "cancel";

export interface EmailConfig {
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body?: string;
}

// The native host injects this object on window before page load. Every native
// capability is reached by assigning a resolveX (and optional rejectX) callback,
// then calling the matching requestX(); the host invokes the callback later.
export interface NativeBridge {
  requestToken: () => void;
  resolveToken: (token: string) => void;
  requestIdToken: () => void;
  resolveIdToken: (token: string) => void;
  requestGetLocalData: (key: string) => void;
  resolveGetLocalData: (data: { value?: string }) => void;
  rejectGetLocalData?: (error: string) => void;
  requestSaveLocalData: (key: string, value: string) => void;
  resolveSaveLocalData: () => void;
  rejectSaveLocalData?: (error: string) => void;
  requestSecureStorePersistence: (key: string, value: string) => void;
  resolveSecureStorePersistence: () => void;
  rejectSecureStorePersistence?: (error: string) => void;
  requestSecureStoreRetrieval: (key: string) => void;
  resolveSecureStoreRetrieval: (data: { value?: string }) => void;
  rejectSecureStoreRetrieval?: (error: string) => void;
  requestConfirmAlert: (title: string, message: string, confirmButtonText: string, cancelButtonText: string) => void;
  resolveConfirmAlert: (action: ConfirmAlertAction) => void;
  requestComposeEmail: (config: EmailConfig) => void;
  resolveComposeEmail: () => void;
  rejectComposeEmail?: (error: string) => void;
  requestQr: () => void;
  resolveQrCode: (value: string) => void;
  rejectQr?: (error: string) => void;
  requestOpenUrl: (config: BrowserConfiguration) => void;
  requestKeyboardWillShow?: () => void;
  requestKeyboardWillHide?: () => void;
  resolveKeyboardWillShow: (data?: { height?: number }) => void;
  resolveKeyboardWillHide: () => void;
}

declare global {
  interface Window {
    nativebridge?: NativeBridge;
  }
}
