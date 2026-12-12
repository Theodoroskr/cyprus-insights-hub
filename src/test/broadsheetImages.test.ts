import { describe, it, expect } from "vitest";
import { pageImages, broadsheetArt } from "@/lib/broadsheetArt";

describe("newspaper page pictures", () => {
  it("never repeats a picture on a page", () => {
    const rows = Array.from({ length: 8 }, (_, i) => ({ id: `s${i}`, vertical: "fintech", image_url: null }));
    const srcs = Object.values(pageImages(rows)).map((x) => x.src);
    expect(new Set(srcs).size).toBe(8);
  });
  it("replaces a publisher photo already used higher up", () => {
    const p = "https://example.com/photo-1.jpg";
    const r = pageImages([{ id: "a", image_url: p }, { id: "b", image_url: p }]);
    expect(r.a).toEqual({ src: p, illustration: false });
    expect(r.b.src).not.toBe(p);
    expect(r.b.illustration).toBe(true);
  });
  it("matches the topic first", () => {
    expect(pageImages([{ id: "e", vertical: "energy" }]).e.src).toBe(broadsheetArt("energy"));
  });
});
