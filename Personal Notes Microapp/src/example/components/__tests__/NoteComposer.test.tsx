import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NoteComposer } from "../NoteComposer";

describe("NoteComposer", () => {
  it("disables Add until both title and body are entered", async () => {
    render(<NoteComposer onAdd={vi.fn()} />);

    const add = screen.getByRole("button", { name: /add note/i });
    expect(add).toBeDisabled();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), "Has a title");
    expect(add).toBeDisabled(); // body still empty

    await user.type(screen.getByLabelText(/body/i), "Has a body");
    expect(add).toBeEnabled();
  });

  it("passes the entered title and body to onAdd", async () => {
    const onAdd = vi.fn();
    render(<NoteComposer onAdd={onAdd} />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), "T");
    await user.type(screen.getByLabelText(/body/i), "B");
    await user.click(screen.getByRole("button", { name: /add note/i }));

    expect(onAdd).toHaveBeenCalledWith("T", "B");
  });
});
