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
