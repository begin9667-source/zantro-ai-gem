import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTg, initTelegram, hapticLight, hapticSuccess } from "./telegram";

describe("getTg", () => {
  beforeEach(() => {
    // Reset any global Telegram mock
    delete (globalThis as Record<string, unknown>).window;
  });

  it("returns null when window is undefined (SSR)", () => {
    // In node environment, window is not defined by default
    const original = globalThis.window;
    // @ts-expect-error: intentionally deleting for SSR test
    delete globalThis.window;
    expect(getTg()).toBeNull();
    if (original !== undefined) {
      globalThis.window = original;
    }
  });

  it("returns null when Telegram is not on window", () => {
    // Simulate a browser env without Telegram
    globalThis.window = {} as typeof window;
    expect(getTg()).toBeNull();
    // @ts-expect-error: cleanup
    delete globalThis.window;
  });

  it("returns the WebApp object when available", () => {
    const mockWebApp = {
      ready: vi.fn(),
      expand: vi.fn(),
    };
    globalThis.window = { Telegram: { WebApp: mockWebApp } } as unknown as typeof window;
    expect(getTg()).toBe(mockWebApp);
    // @ts-expect-error: cleanup
    delete globalThis.window;
  });
});

describe("initTelegram", () => {
  it("returns null when Telegram is unavailable", () => {
    const original = globalThis.window;
    // @ts-expect-error: intentionally deleting for SSR test
    delete globalThis.window;
    expect(initTelegram()).toBeNull();
    if (original !== undefined) {
      globalThis.window = original;
    }
  });

  it("calls ready() and expand() when Telegram is available", () => {
    const mockWebApp = {
      ready: vi.fn(),
      expand: vi.fn(),
    };
    globalThis.window = { Telegram: { WebApp: mockWebApp } } as unknown as typeof window;

    const result = initTelegram();
    expect(result).toBe(mockWebApp);
    expect(mockWebApp.ready).toHaveBeenCalledOnce();
    expect(mockWebApp.expand).toHaveBeenCalledOnce();

    // @ts-expect-error: cleanup
    delete globalThis.window;
  });

  it("handles errors from ready/expand gracefully", () => {
    const mockWebApp = {
      ready: vi.fn(() => {
        throw new Error("fail");
      }),
      expand: vi.fn(),
    };
    globalThis.window = { Telegram: { WebApp: mockWebApp } } as unknown as typeof window;

    expect(initTelegram()).toBe(mockWebApp);

    // @ts-expect-error: cleanup
    delete globalThis.window;
  });
});

describe("hapticLight", () => {
  it("calls impactOccurred with 'light'", () => {
    const impactOccurred = vi.fn();
    globalThis.window = {
      Telegram: { WebApp: { HapticFeedback: { impactOccurred } } },
    } as unknown as typeof window;

    hapticLight();
    expect(impactOccurred).toHaveBeenCalledWith("light");

    // @ts-expect-error: cleanup
    delete globalThis.window;
  });
});

describe("hapticSuccess", () => {
  it("calls notificationOccurred with 'success'", () => {
    const notificationOccurred = vi.fn();
    globalThis.window = {
      Telegram: { WebApp: { HapticFeedback: { notificationOccurred } } },
    } as unknown as typeof window;

    hapticSuccess();
    expect(notificationOccurred).toHaveBeenCalledWith("success");

    // @ts-expect-error: cleanup
    delete globalThis.window;
  });
});
