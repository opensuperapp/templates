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
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as native from "@bridge/native";
import { installMockBridge } from "@bridge/mock";

import { PersonalNotesApp } from "../PersonalNotesApp";

// Integration-style: the real notes.ts + native.ts run over the mock bridge so
// these tests exercise the full round-trip, not call assertions.
beforeEach(() => {
  delete (window as unknown as { nativebridge?: unknown }).nativebridge;
  localStorage.clear();
  installMockBridge();
});

afterEach(() => {
  vi.restoreAllMocks();
});

async function addNoteViaComposer(title: string, body: string): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/title/i), title);
  await user.type(screen.getByLabelText(/body/i), body);
  await user.click(screen.getByRole("button", { name: /add note/i }));
}

describe("PersonalNotesApp", () => {
  it("renders the heading and an empty state", async () => {
    render(<PersonalNotesApp />);

    expect(screen.getByRole("heading", { name: /personal notes/i })).toBeInTheDocument();
    expect(await screen.findByText(/no notes yet/i)).toBeInTheDocument();
  });

  it("adds a note through the composer and shows it in the list", async () => {
    render(<PersonalNotesApp />);
    await screen.findByText(/no notes yet/i);

    await addNoteViaComposer("Groceries", "Milk and eggs");

    expect(await screen.findByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("Milk and eggs")).toBeInTheDocument();
    expect(screen.queryByText(/no notes yet/i)).not.toBeInTheDocument();
  });

  it("clears the composer inputs after adding", async () => {
    render(<PersonalNotesApp />);
    await screen.findByText(/no notes yet/i);

    await addNoteViaComposer("Title here", "Body here");
    await screen.findByText("Title here");

    expect(screen.getByLabelText(/title/i)).toHaveValue("");
    expect(screen.getByLabelText(/body/i)).toHaveValue("");
  });

  it("deletes a note when the native confirm resolves confirm", async () => {
    render(<PersonalNotesApp />);
    await screen.findByText(/no notes yet/i);

    await addNoteViaComposer("Throwaway", "delete me");
    const note = (await screen.findByText("Throwaway")).closest("li") as HTMLElement;

    const user = userEvent.setup();
    await user.click(within(note).getByRole("button", { name: /delete/i }));

    await waitFor(() => expect(screen.queryByText("Throwaway")).not.toBeInTheDocument());
    expect(await screen.findByText(/no notes yet/i)).toBeInTheDocument();
  });

  it("keeps the note when the native confirm resolves cancel", async () => {
    vi.spyOn(native, "confirmAlert").mockResolvedValue("cancel");
    render(<PersonalNotesApp />);
    await screen.findByText(/no notes yet/i);

    await addNoteViaComposer("Keeper", "stays");
    const note = (await screen.findByText("Keeper")).closest("li") as HTMLElement;

    const user = userEvent.setup();
    await user.click(within(note).getByRole("button", { name: /delete/i }));

    // Give the (mocked) confirm + would-be removal a chance to run.
    await Promise.resolve();
    expect(screen.getByText("Keeper")).toBeInTheDocument();
  });

  it("round-trips the secret note across a remount", async () => {
    const { unmount } = render(<PersonalNotesApp />);

    const user = userEvent.setup();
    // The secret lives on its own tab; switch to it before driving the field.
    await user.click(screen.getByRole("button", { name: /^secret$/i }));
    const secretField = await screen.findByLabelText("Secret");
    await user.type(secretField, "my private text");
    // Tab away to trigger auto-save on blur; the mock writes to localStorage synchronously.
    await user.tab();
    unmount();

    render(<PersonalNotesApp />);
    await user.click(screen.getByRole("button", { name: /^secret$/i }));
    await waitFor(() => expect(screen.getByLabelText("Secret")).toHaveValue("my private text"));
  });

  it("switches between the Notes and Secret tabs", async () => {
    render(<PersonalNotesApp />);
    await screen.findByText(/no notes yet/i);

    // Notes tab is active first: composer is visible, secret field is hidden
    // (both panels stay mounted; visibility is toggled via display:none).
    expect(screen.getByRole("button", { name: /add note/i })).toBeVisible();
    expect(screen.getByLabelText("Secret")).not.toBeVisible();

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /^secret$/i }));

    expect(await screen.findByLabelText("Secret")).toBeVisible();
    // The Notes panel is now hidden — its title input is still in the DOM but not visible.
    expect(screen.getByLabelText(/title/i)).not.toBeVisible();
  });
});
