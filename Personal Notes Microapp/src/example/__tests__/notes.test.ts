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
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { addNote, loadNotes, loadSecret, NOTES_KEY, removeNote, saveNotes, saveSecret, SECRET_KEY } from "../notes";

// In-memory backing for the two stores the bridge fronts. The mock makes
// getLocalData/saveLocalData and the SecureStore pair actually round-trip so
// tests exercise real serialization, not just call assertions.
const local = new Map<string, string>();
const secure = new Map<string, string>();

vi.mock("@bridge/native", () => ({
  getLocalData: vi.fn((key: string) => Promise.resolve(local.has(key) ? local.get(key)! : null)),
  saveLocalData: vi.fn((key: string, value: string) => {
    local.set(key, value);
    return Promise.resolve();
  }),
  secureStoreGet: vi.fn((key: string) => Promise.resolve(secure.has(key) ? secure.get(key)! : null)),
  secureStoreSet: vi.fn((key: string, value: string) => {
    secure.set(key, value);
    return Promise.resolve();
  }),
}));

beforeEach(() => {
  local.clear();
  secure.clear();
  // Deterministic ids so the persisted JSON and returned list are assertable.
  let n = 0;
  vi.spyOn(crypto, "randomUUID").mockImplementation(
    () => `id-${++n}` as `${string}-${string}-${string}-${string}-${string}`,
  );
  vi.spyOn(Date, "now").mockReturnValue(1_000);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("loadNotes", () => {
  it("returns an empty list when the key is absent", async () => {
    await expect(loadNotes()).resolves.toEqual([]);
  });

  it("parses the stored JSON list", async () => {
    const notes = [{ id: "id-1", title: "t", body: "b", createdAt: 1 }];
    local.set(NOTES_KEY, JSON.stringify(notes));
    await expect(loadNotes()).resolves.toEqual(notes);
  });
});

describe("saveNotes", () => {
  it("writes the list as JSON under the notes key", async () => {
    const notes = [{ id: "id-1", title: "t", body: "b", createdAt: 1 }];
    await saveNotes(notes);
    expect(local.get(NOTES_KEY)).toBe(JSON.stringify(notes));
  });
});

describe("addNote", () => {
  it("appends a new note and persists the exact JSON", async () => {
    const result = await addNote("First", "Body one");

    const expected = [{ id: "id-1", title: "First", body: "Body one", createdAt: 1_000 }];
    expect(result).toEqual(expected);
    expect(local.get(NOTES_KEY)).toBe(JSON.stringify(expected));
  });

  it("appends onto an existing list, keeping order", async () => {
    await addNote("First", "one");
    const result = await addNote("Second", "two");

    expect(result).toEqual([
      { id: "id-1", title: "First", body: "one", createdAt: 1_000 },
      { id: "id-2", title: "Second", body: "two", createdAt: 1_000 },
    ]);
  });
});

describe("removeNote", () => {
  it("drops the matching note and persists the rest", async () => {
    await addNote("First", "one");
    await addNote("Second", "two");

    const result = await removeNote("id-1");

    const expected = [{ id: "id-2", title: "Second", body: "two", createdAt: 1_000 }];
    expect(result).toEqual(expected);
    expect(local.get(NOTES_KEY)).toBe(JSON.stringify(expected));
  });

  it("leaves the list untouched when the id is unknown", async () => {
    await addNote("First", "one");
    const result = await removeNote("nope");
    expect(result).toEqual([{ id: "id-1", title: "First", body: "one", createdAt: 1_000 }]);
  });
});

describe("notes round-trip", () => {
  it("load reflects what add wrote", async () => {
    await addNote("First", "one");
    await expect(loadNotes()).resolves.toEqual([{ id: "id-1", title: "First", body: "one", createdAt: 1_000 }]);
  });
});

describe("secret note", () => {
  it("returns an empty string when unset", async () => {
    await expect(loadSecret()).resolves.toBe("");
  });

  it("round-trips through the SecureStore mock", async () => {
    await saveSecret("my secret");
    expect(secure.get(SECRET_KEY)).toBe("my secret");
    await expect(loadSecret()).resolves.toBe("my secret");
  });

  it("is stored separately from the plain notes list", async () => {
    await addNote("First", "one");
    await saveSecret("hidden");

    expect(local.has(SECRET_KEY)).toBe(false);
    expect(secure.has(NOTES_KEY)).toBe(false);
  });
});
