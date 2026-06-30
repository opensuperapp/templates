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
import { useState } from "react";

import { Button, Stack, TextField } from "@wso2/oxygen-ui";
import { Plus } from "@wso2/oxygen-ui-icons-react";

interface NoteComposerProps {
  onAdd: (title: string, body: string) => Promise<void>;
}

export function NoteComposer({ onAdd }: NoteComposerProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  async function submit() {
    await onAdd(title, body);
    setTitle("");
    setBody("");
  }

  return (
    <Stack spacing={1}>
      <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <TextField label="Body" value={body} onChange={(e) => setBody(e.target.value)} multiline minRows={2} />
      <Button startIcon={<Plus />} onClick={submit} disabled={title.trim() === "" || body.trim() === ""}>
        Add note
      </Button>
    </Stack>
  );
}
