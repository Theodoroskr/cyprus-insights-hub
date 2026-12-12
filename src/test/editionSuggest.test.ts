import { describe, it, expect } from "vitest";
import { editionSuggestion } from "@/lib/editionSuggest";

describe("edition suggestion", () => {
  it("offers Cyprus in Greek to Cyprus visitors", () => expect(editionSuggestion("Asia/Nicosia", "/", null, false)).toBe("cy-el"));
  it("offers the Greece edition to Greece visitors", () => expect(editionSuggestion("Europe/Athens", "/", null, false)).toBe("gr"));
  it("never asks again after a choice", () => {
    expect(editionSuggestion("Europe/Athens", "/", "en", false)).toBeNull();
    expect(editionSuggestion("Asia/Nicosia", "/", null, true)).toBeNull();
  });
  it("stays silent elsewhere", () => {
    expect(editionSuggestion("Europe/London", "/", null, false)).toBeNull();
    expect(editionSuggestion("Europe/Athens", "/directory", null, false)).toBeNull();
  });
});
