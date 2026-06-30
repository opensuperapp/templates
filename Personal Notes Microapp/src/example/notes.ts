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
import { getLocalData, saveLocalData, secureStoreGet, secureStoreSet } from "@bridge/native";

// Plain notes live as one JSON list under a single AsyncStorage key; the secret
// note's body lives on its own in SecureStore. The two stores stay separate on
// purpose so the secret never lands in the unencrypted notes blob.
export const NOTES_KEY = "notes";
export const SECRET_KEY = "secret-note";

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: number;
}

export async function loadNotes(): Promise<Note[]> {
  const raw = await getLocalData(NOTES_KEY);
  if (raw === null) return [];
  try {
    return JSON.parse(raw) as Note[];
  } catch {
    return [];
  }
}

export function saveNotes(notes: Note[]): Promise<void> {
  return saveLocalData(NOTES_KEY, JSON.stringify(notes));
}

export async function addNote(title: string, body: string): Promise<Note[]> {
  const notes = await loadNotes();
  const next = [...notes, { id: crypto.randomUUID(), title, body, createdAt: Date.now() }];
  await saveNotes(next);
  return next;
}

export async function removeNote(id: string): Promise<Note[]> {
  const notes = await loadNotes();
  const next = notes.filter((note) => note.id !== id);
  await saveNotes(next);
  return next;
}

export async function updateNote(id: string, title: string, body: string): Promise<Note[]> {
  const notes = await loadNotes();
  const next = notes.map((note) => (note.id === id ? { ...note, title, body } : note));
  await saveNotes(next);
  return next;
}

export async function loadSecret(): Promise<string> {
  return (await secureStoreGet(SECRET_KEY)) ?? "";
}

export function saveSecret(body: string): Promise<void> {
  return secureStoreSet(SECRET_KEY, body);
}
