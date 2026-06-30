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
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NoteComposer } from "../NoteComposer";

describe("NoteComposer", () => {
  it("disables Add until both title and body are entered", async () => {
    render(<NoteComposer onAdd={vi.fn().mockResolvedValue(undefined)} />);

    const add = screen.getByRole("button", { name: /add note/i });
    expect(add).toBeDisabled();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), "Has a title");
    expect(add).toBeDisabled(); // body still empty

    await user.type(screen.getByLabelText(/body/i), "Has a body");
    expect(add).toBeEnabled();
  });

  it("passes the entered title and body to onAdd", async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<NoteComposer onAdd={onAdd} />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), "T");
    await user.type(screen.getByLabelText(/body/i), "B");
    await user.click(screen.getByRole("button", { name: /add note/i }));

    expect(onAdd).toHaveBeenCalledWith("T", "B");
  });
});
