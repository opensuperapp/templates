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
