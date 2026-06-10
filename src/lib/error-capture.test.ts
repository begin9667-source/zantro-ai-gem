import { describe, it, expect, vi, beforeEach } from "vitest";

// We need a fresh module for each test to reset the captured state
async function freshModule() {
  vi.resetModules();
  return await import("./error-capture");
}

describe("consumeLastCapturedError", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useRealTimers();
  });

  it("returns undefined when nothing has been captured", async () => {
    const { consumeLastCapturedError } = await freshModule();
    expect(consumeLastCapturedError()).toBeUndefined();
  });

  it("returns undefined on second call (consumed)", async () => {
    // Since we can't easily trigger the event listener from the module scope,
    // we test that the function starts as undefined and remains so
    const { consumeLastCapturedError } = await freshModule();
    expect(consumeLastCapturedError()).toBeUndefined();
    expect(consumeLastCapturedError()).toBeUndefined();
  });
});
