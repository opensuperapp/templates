import { useState } from "react";

import { Button, Stack, TextField } from "@wso2/oxygen-ui";
import { Plus } from "@wso2/oxygen-ui-icons-react";

interface NoteComposerProps {
  onAdd: (title: string, body: string) => void;
}

export function NoteComposer({ onAdd }: NoteComposerProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  function submit() {
    onAdd(title, body);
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
