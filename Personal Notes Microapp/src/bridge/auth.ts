import { withBridge } from "./internal";

// Throwing inside the Promise executor rejects the promise, so the bridge-absent
// guard surfaces as a rejection rather than a synchronous throw.
export function getToken(): Promise<string> {
  return new Promise<string>((resolve) =>
    withBridge((bridge) => {
      bridge.resolveToken = resolve;
      bridge.requestToken();
    }),
  );
}

export function getIdToken(): Promise<string> {
  return new Promise<string>((resolve) =>
    withBridge((bridge) => {
      bridge.resolveIdToken = resolve;
      bridge.requestIdToken();
    }),
  );
}
