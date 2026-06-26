import type { NativeBridge } from "./types";

// Single point where bridge absence becomes an error, so wrappers never scatter
// their own null checks. Callers that need the bridge run their override-then-
// request body through here; the one branch lives here and nowhere else.
export function withBridge<T>(run: (bridge: NativeBridge) => T): T {
  const bridge = window.nativebridge;
  if (!bridge) {
    throw new Error("nativebridge unavailable: not running inside the native host (call installMockBridge for dev)");
  }
  return run(bridge);
}
