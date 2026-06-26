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
