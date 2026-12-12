// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";
import { trackPageFailed } from "../lib/analytics";

vi.mock("../lib/analytics", () => ({ trackPageFailed: vi.fn() }));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function Broken() { throw new Error("secret detail SW1A 1AA"); }

describe("a page that fails to draw", () => {
  it("is counted under its page name, without the error message", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const host = document.createElement("div");
    const root = createRoot(host);
    await act(async () => { root.render(<ErrorBoundary page="howLawMade"><Broken /></ErrorBoundary>); });
    expect(host.textContent).toContain("Something broke on this page");
    expect(trackPageFailed.mock.calls).toEqual([["howLawMade"]]);
    act(() => root.unmount());
    vi.restoreAllMocks();
  });
});
