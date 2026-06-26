import { useState } from "react";

import { Box, Button, IconButton, ListItem, Stack, TextField, Typography } from "@wso2/oxygen-ui";
import { Trash2 } from "@wso2/oxygen-ui-icons-react";

import type { Note } from "../notes";

interface NoteItemProps {
  note: Note;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string, body: string) => void;
}

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export function NoteItem({ note, onDelete, onUpdate }: NoteItemProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(note.title);
  const [editBody, setEditBody] = useState(note.body);

  function startEdit() {
    setEditTitle(note.title);
    setEditBody(note.body);
    setEditing(true);
  }

  function saveEdit() {
    onUpdate(note.id, editTitle, editBody);
    setEditing(false);
  }

  if (editing) {
    return (
      <ListItem>
        <Stack spacing={1} sx={{ width: "100%" }}>
          <TextField label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} size="small" />
          <TextField
            label="Body"
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            multiline
            minRows={2}
            size="small"
          />
          <Stack direction="row" spacing={1}>
            <Button size="small" onClick={saveEdit} disabled={editTitle.trim() === ""}>
              Save
            </Button>
            <Button size="small" variant="outlined" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </Stack>
        </Stack>
      </ListItem>
    );
  }

  return (
    <ListItem disablePadding>
      <Box sx={{ display: "flex", alignItems: "flex-start", width: "100%", px: 2, py: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={startEdit}>
          <Typography variant="subtitle1">{note.title}</Typography>
          <Typography variant="body2">{note.body}</Typography>
          <Typography variant="caption" color="text.secondary">
            {relativeTime(note.createdAt)}
          </Typography>
        </Box>
        <IconButton aria-label="Delete" onClick={() => onDelete(note.id)}>
          <Trash2 />
        </IconButton>
      </Box>
    </ListItem>
  );
}
