import { describe, it, expect } from "vitest";
import { localizeStory } from "@/lib/localizeStory";
const s = { title: "Bank profits rise", summary: "EN", title_el: "Άνοδος κερδών", summary_el: "ΕΛ" };
describe("localizeStory", () => {
  it("uses Greek when chosen and available", () => { const r = localizeStory(s, "el"); expect(r.title).toBe("Άνοδος κερδών"); expect(r.summary).toBe("ΕΛ"); expect(r._lang).toBe("el"); });
  it("falls back to English without a Greek headline", () => { const r = localizeStory({ ...s, title_el: null }, "el"); expect(r.title).toBe("Bank profits rise"); expect(r._lang).toBe("en"); });
  it("keeps English when English is chosen", () => { expect(localizeStory(s, "en").title).toBe("Bank profits rise"); });
});
