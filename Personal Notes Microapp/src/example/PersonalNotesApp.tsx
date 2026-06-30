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

import { BottomNavigation, BottomNavigationAction, Box, Stack, Typography } from "@wso2/oxygen-ui";
import { Lock, StickyNote } from "@wso2/oxygen-ui-icons-react";

import { confirmAlert } from "@bridge/native";

import { useKeyboard } from "../hooks/useKeyboard";
import { NoteComposer } from "./components/NoteComposer";
import { NoteList } from "./components/NoteList";
import { SecretNote } from "./components/SecretNote";
import { addNote, loadNotes, type Note, removeNote, updateNote } from "./notes";

type Tab = "notes" | "secret";

export function PersonalNotesApp() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [tab, setTab] = useState<Tab>("notes");
  const scrollRef = useRef<HTMLDivElement>(null);
  const keyboardVisible = useKeyboard();

  useEffect(() => {
    loadNotes().then(setNotes);
  }, []);

  async function handleAdd(title: string, body: string) {
    const updated = await addNote(title, body);
    setNotes(updated);
    scrollRef.current?.scrollTo?.({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    const action = await confirmAlert({
      title: "Delete note",
      message: "This note will be permanently removed.",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });
    if (action === "confirm") {
      setNotes(await removeNote(id));
    }
  }

  async function handleUpdate(id: string, title: string, body: string) {
    setNotes(await updateNote(id, title, body));
  }

  // Both panels stay mounted so the secret field keeps its loaded value when the
  // user flips tabs; only the inactive one is hidden. The fixed bottom bar sits
  // below a scrolling content region inside the shell's safe-area box.
  return (
    <Stack sx={{ flex: 1, minHeight: 0 }}>
      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          overflowY: "auto",
          padding: 2,
          overscrollBehavior: keyboardVisible ? "none" : "auto",
        }}
      >
        <Typography variant="h5" component="h1" sx={{ marginBottom: 2 }}>
          Personal Notes
        </Typography>

        <Box sx={{ display: tab === "notes" ? "block" : "none" }}>
          <Stack spacing={2}>
            <NoteComposer onAdd={handleAdd} />
            <NoteList notes={notes} onDelete={handleDelete} onUpdate={handleUpdate} />
          </Stack>
        </Box>

        <Box sx={{ display: tab === "secret" ? "block" : "none" }}>
          <SecretNote />
        </Box>
      </Box>

      {/* The wrapper pads the home-indicator inset via CSS env() (works because
          index.html sets viewport-fit=cover) and shares the bar's surface, so the
          bar reads full-bleed while its controls stay above the safe area. */}
      <Box
        sx={{
          flexShrink: 0,
          borderTop: 1,
          borderColor: "divider",
          backgroundColor: "background.paper",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          transform: keyboardVisible ? "translateY(100%)" : "translateY(0)",
          transition: "transform 0.25s ease-in-out",
        }}
      >
        <BottomNavigation value={tab} onChange={(_, next: Tab) => setTab(next)} showLabels>
          <BottomNavigationAction value="notes" label="Notes" icon={<StickyNote />} />
          <BottomNavigationAction value="secret" label="Secret" icon={<Lock />} />
        </BottomNavigation>
      </Box>
    </Stack>
  );
}
