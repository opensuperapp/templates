import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { installMockBridge } from "@bridge/mock";

import App from "../App";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unmock("@bridge/auth");
  delete window.nativebridge;
});

describe("App", () => {
  it("shows a loading indicator until the token resolves, then renders children", async () => {
    // The bridge is what makes the app run; install the mock so getToken
    // resolves the stub's fake token.
    installMockBridge();
    render(
      <App>
        <div>child content</div>
      </App>,
    );

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(await screen.findByText("child content")).toBeInTheDocument();
  });
});

describe("App without a native bridge", () => {
  it("tells the user to open the app in the super app and renders no children", async () => {
    // No installMockBridge(): window.nativebridge is absent, as in a plain browser.
    render(
      <App>
        <div>child content</div>
      </App>,
    );

    expect(await screen.findByText(/open this in the super app/i)).toBeInTheDocument();
    expect(screen.queryByText("child content")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});

describe("App when the bridge is present but the token request fails", () => {
  it("renders an error state and not its children", async () => {
    vi.resetModules();
    vi.doMock("@bridge/auth", () => ({
      getToken: () => Promise.reject(new Error("nativebridge unavailable")),
      getIdToken: () => Promise.reject(new Error("nativebridge unavailable")),
    }));

    // A bridge is present (so the shell tries the token) but the request rejects.
    installMockBridge();
    // Reset modules + dynamic import so App re-evaluates against the mocked auth
    // module instead of the cached one from the happy-path test.
    const { default: MockedApp } = await import("../App");
    render(
      <MockedApp>
        <div>child content</div>
      </MockedApp>,
    );

    expect(await screen.findByText(/couldn't reach the native host/i)).toBeInTheDocument();
    expect(screen.queryByText("child content")).not.toBeInTheDocument();
  });
});
