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
import { useEffect, useRef, useState } from "react";

import { IconButton, InputAdornment, Stack, TextField, Typography } from "@wso2/oxygen-ui";
import { Eye, EyeOff, Lock } from "@wso2/oxygen-ui-icons-react";

import { loadSecret, saveSecret } from "../notes";

export function SecretNote() {
  const [secret, setSecret] = useState("");
  const [revealed, setRevealed] = useState(false);
  const pristine = useRef(true);

  useEffect(() => {
    let active = true;
    loadSecret().then((value) => {
      if (active && pristine.current) {
        setSecret(value);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Lock />
        <Typography variant="subtitle1">Secret note</Typography>
      </Stack>
      <TextField
        label="Secret"
        value={secret}
        multiline
        minRows={3}
        onChange={(e) => {
          pristine.current = false;
          setSecret(e.target.value);
        }}
        onBlur={() => saveSecret(secret)}
        slotProps={{
          input: {
            sx: revealed ? {} : { WebkitTextSecurity: "disc" },
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={revealed ? "Hide secret" : "Show secret"}
                  onClick={() => setRevealed((v) => !v)}
                >
                  {revealed ? <EyeOff /> : <Eye />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Stack>
  );
}
