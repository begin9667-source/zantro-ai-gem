import { describe, it, expect } from "vitest";
import { formatMMK, publicImg } from "./format";

describe("formatMMK", () => {
  it("returns 'Free' for 0", () => {
    expect(formatMMK(0)).toBe("Free");
  });

  it("returns dash for null", () => {
    expect(formatMMK(null)).toBe("\u2014");
  });

  it("returns dash for undefined", () => {
    expect(formatMMK(undefined)).toBe("\u2014");
  });

  it("formats a round number with commas and Ks suffix", () => {
    expect(formatMMK(5000)).toBe("5,000 Ks");
  });

  it("rounds fractional amounts", () => {
    expect(formatMMK(1234.56)).toBe("1,235 Ks");
  });

  it("formats small numbers without commas", () => {
    expect(formatMMK(99)).toBe("99 Ks");
  });

  it("formats large numbers with commas", () => {
    expect(formatMMK(1_000_000)).toBe("1,000,000 Ks");
  });

  it("handles negative values", () => {
    expect(formatMMK(-500)).toBe("-500 Ks");
  });
});

describe("publicImg", () => {
  it("returns fallback for null path", () => {
    expect(publicImg(null, "/default.png")).toBe("/default.png");
  });

  it("returns empty string fallback by default", () => {
    expect(publicImg(undefined)).toBe("");
  });

  it("returns fallback for empty string path", () => {
    expect(publicImg("", "/fallback.png")).toBe("/fallback.png");
  });

  it("returns the URL unchanged if it starts with http", () => {
    const url = "https://example.com/img.jpg";
    expect(publicImg(url)).toBe(url);
  });

  it("returns http URLs unchanged", () => {
    const url = "http://cdn.example.com/pic.png";
    expect(publicImg(url)).toBe(url);
  });

  it("returns non-http paths as-is (storage path)", () => {
    expect(publicImg("user123/photo.jpg")).toBe("user123/photo.jpg");
  });
});
