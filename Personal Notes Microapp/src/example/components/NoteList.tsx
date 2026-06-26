import { List, Typography } from "@wso2/oxygen-ui";

import type { Note } from "../notes";
import { NoteItem } from "./NoteItem";

interface NoteListProps {
  notes: Note[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string, body: string) => void;
}

export function NoteList({ notes, onDelete, onUpdate }: NoteListProps) {
  if (notes.length === 0) {
    return <Typography variant="body2">No notes yet — add one above</Typography>;
  }

  return (
    <List>
      {notes.map((note) => (
        <NoteItem key={note.id} note={note} onDelete={onDelete} onUpdate={onUpdate} />
      ))}
    </List>
  );
}
