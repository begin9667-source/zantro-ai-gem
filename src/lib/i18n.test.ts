import { describe, it, expect } from "vitest";
import { pickLocalized } from "./i18n";

describe("pickLocalized", () => {
  const row = {
    name_my: "မြန်မာ အမည်",
    name_en: "English Name",
    desc_en: "English only desc",
  };

  it("returns the Burmese value when lang is 'my'", () => {
    expect(pickLocalized(row, "name", "my")).toBe("မြန်မာ အမည်");
  });

  it("returns the English value when lang is 'en'", () => {
    expect(pickLocalized(row, "name", "en")).toBe("English Name");
  });

  it("falls back to _en when _my field is missing", () => {
    expect(pickLocalized(row, "desc", "my")).toBe("English only desc");
  });

  it("returns empty string when no localized field exists", () => {
    expect(pickLocalized(row, "missing", "en")).toBe("");
  });

  it("returns empty string when field value is not a string", () => {
    const numRow = { price_en: 100 };
    expect(pickLocalized(numRow, "price", "en")).toBe("");
  });

  it("falls back to bare key if _lang and _en are missing", () => {
    const bare = { title: "Bare Title" };
    expect(pickLocalized(bare, "title", "my")).toBe("Bare Title");
  });
});
