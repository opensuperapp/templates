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
import { useEffect, useState } from "react";

import { Box, CircularProgress, Stack, Typography } from "@wso2/oxygen-ui";

import { getToken } from "@bridge/auth";

// Four states, not a nullable token plus booleans: the bridge is either absent
// (the app is open in a plain browser instead of the super app), or present and
// loading until getToken settles into ready or error. A tagged union keeps the
// render a plain switch with no impossible combinations to guard.
type Gate = { status: "unsupported" } | { status: "loading" } | { status: "ready" } | { status: "error" };

export default function App({ children }: { children?: React.ReactNode }) {
  // The native host injects window.nativebridge before page load. Its absence
  // means we're in a plain browser, where this app can't run on its own.
  const [gate, setGate] = useState<Gate>(() =>
    window.nativebridge ? { status: "loading" } : { status: "unsupported" },
  );

  useEffect(() => {
    if (!window.nativebridge) {
      return;
    }
    let active = true;
    const timeoutId = setTimeout(() => {
      if (active) setGate({ status: "error" });
    }, 10_000);
    getToken()
      .then(() => {
        clearTimeout(timeoutId);
        if (active) setGate({ status: "ready" });
      })
      .catch(() => {
        clearTimeout(timeoutId);
        if (active) setGate({ status: "error" });
      });
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, []);

  // Safe-area insets come from CSS env() (the page sets viewport-fit=cover); the
  // host's inset bridge isn't wired up, so env() is the only reliable source.
  // Top/left/right pad the shell so content clears the notch and rounded corners.
  // The bottom inset is owned by the bottom-anchored tab bar, which fills to the
  // screen edge — padding it here too would double the offset.
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      {gate.status === "ready" ? children : <Centered>{gateContent(gate)}</Centered>}
    </Box>
  );
}

function gateContent(gate: Gate) {
  if (gate.status === "unsupported") {
    return (
      <Stack spacing={1} sx={{ alignItems: "center", textAlign: "center", maxWidth: 360, paddingX: 2 }}>
        <Typography variant="h6">Open this in the super app</Typography>
        <Typography color="text.secondary">
          This app runs inside the super app. Open it from there to continue.
        </Typography>
      </Stack>
    );
  }
  if (gate.status === "error") {
    return <Typography>Couldn't reach the native host.</Typography>;
  }
  return <CircularProgress />;
}

function Centered({ children }: { children: React.ReactNode }) {
  return <Stack sx={{ flex: 1, alignItems: "center", justifyContent: "center" }}>{children}</Stack>;
}
