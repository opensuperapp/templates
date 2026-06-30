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
        <Box
          role="button"
          tabIndex={0}
          sx={{ flex: 1, minWidth: 0, cursor: "pointer" }}
          onClick={startEdit}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && startEdit()}
        >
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
