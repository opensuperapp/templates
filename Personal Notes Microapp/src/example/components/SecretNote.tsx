import { useEffect, useState } from "react";

import { IconButton, InputAdornment, Stack, TextField, Typography } from "@wso2/oxygen-ui";
import { Eye, EyeOff, Lock } from "@wso2/oxygen-ui-icons-react";

import { loadSecret, saveSecret } from "../notes";

export function SecretNote() {
  const [secret, setSecret] = useState("");
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    loadSecret().then(setSecret);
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
        onChange={(e) => setSecret(e.target.value)}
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
