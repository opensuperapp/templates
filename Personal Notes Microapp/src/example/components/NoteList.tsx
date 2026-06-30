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
