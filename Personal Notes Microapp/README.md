# Personal Notes

A micro-app that lets users write, edit, and delete plain notes, plus keep one encrypted secret note. Runs inside opensuperapp.

# Screenshots
| Basic Notes | Secret Notes | Note Deletion |
|---|---|---|
| <img src="./docs/storing_local_data.png" alt="Basic Notes screen showing local note storage"> | <img src="./docs/storing_secrets.png" alt="Secret Notes screen showing secure note storage"> | <img src="./docs/delete_alert.png" alt="Note deletion confirmation alert"> |

## What it does

**Notes tab**
- Add a note with a title and body (both required before the Add button enables).
- Tap any note to edit it inline; Save or Cancel.
- Delete a note — confirmed via a native alert before removal.
- Empty state: "No notes yet — add one above."
- Each note shows a relative timestamp ("Just now", "3 min ago", "Yesterday").

**Secret tab**
- A multi-line masked text field backed by SecureStore.
- Auto-saves on blur — no manual Save button.
- Toggle to reveal or hide the text.

**Keyboard**
- The bottom tab bar slides off-screen when the soft keyboard is up and back when it dismisses.

## Bridge methods used

| Bridge call | Wrapper | Used in | Why |
|---|---|---|---|
| `requestGetLocalData` / `resolveGetLocalData` | `getLocalData(key)` | `notes.ts` | Load the full notes list on mount |
| `requestSaveLocalData` / `resolveSaveLocalData` | `saveLocalData(key, value)` | `notes.ts` | Persist notes after every add, edit, or delete |
| `requestSecureStoreRetrieval` / `resolveSecureStoreRetrieval` | `secureStoreGet(key)` | `notes.ts` | Load the secret note on mount |
| `requestSecureStorePersistence` / `resolveSecureStorePersistence` | `secureStoreSet(key, value)` | `notes.ts` | Auto-save the secret note on blur |
| `requestConfirmAlert(title, message, confirmText, cancelText)` / `resolveConfirmAlert` | `confirmAlert(cfg)` | `PersonalNotesApp.tsx` | Native confirm sheet before deleting a note |
| `resolveKeyboardWillShow` / `resolveKeyboardWillHide` | `subscribeKeyboard(handler)` via `useKeyboard()` | `PersonalNotesApp.tsx` | Keyboard visibility — detected via `visualViewport` resize; bridge callbacks kept as host fallback |

The notes list is stored as a JSON string in AsyncStorage under the key `"notes"`. The secret note is stored in SecureStore under `"secret-note"` — kept separate so the secret never lands in the unencrypted notes blob.

`confirmAlert` receives four positional arguments on the native side (`title`, `message`, `confirmButtonText`, `cancelButtonText`). The `confirmAlert(cfg)` wrapper spreads the config object internally.

Keyboard visibility is detected via `window.visualViewport` resize events rather than bridge subscription topics — the host does not implement a keyboard subscription handler.

## Structure

```
src/example/
  notes.ts            Note type; load, save, add, update, remove, loadSecret, saveSecret
  PersonalNotesApp.tsx  Tab shell; delete + keyboard handlers
  components/
    NoteComposer.tsx  Title + body inputs; Add button (disabled until both non-empty)
    NoteItem.tsx      View mode (tap to edit, delete button) + inline edit mode
    NoteList.tsx      Maps notes to NoteItems; empty state
    SecretNote.tsx    Masked textarea; reveal toggle; auto-save on blur
```

## Develop

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # Vitest + Testing Library (jsdom)
pnpm lint
pnpm build        # → build/
```

The dev server shows an "open in the super app" gate because `window.nativebridge` is absent in a plain browser. Run on a simulator or device with the host app to use the app fully.

## Ship

```bash
pnpm build
cd build && zip -r ../microapp.zip . && cd ..
```

Upload `microapp.zip` to the app store. Set the real `clientId` and `displayMode` in `microapp.json` first.

## What to verify on device

- Notes persist across app close and reopen (AsyncStorage round-trip).
- Secret note persists across app close and reopen (SecureStore round-trip).
- Delete confirm sheet appears and blocks deletion on Cancel.
- Tab bar slides off when the keyboard is up; returns when dismissed.
- Secret field content is masked by default; reveal toggle works.
- Safe-area insets — bottom tab bar clears the home indicator on notched devices.
