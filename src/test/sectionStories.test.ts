import { describe, it, expect } from "vitest";
import { pickPerSection } from "@/lib/sectionStories";

const r = (id: string, vertical: string) => ({ id, title: id, vertical, published_at: null });
describe("pickPerSection", () => {
  it("takes the newest stories per section and never repeats a story", () => {
    const rows = [r("a", "compliance"), r("b", "compliance"), r("c", "compliance"), r("d", "fintech")];
    const out = pickPerSection(rows, [{ id: "s1", vertical: "compliance" }, { id: "s2", vertical: "compliance" }, { id: "s3", vertical: "fintech" }], 2);
    expect(out.s1.map((x) => x.id)).toEqual(["a", "b"]);
    expect(out.s2.map((x) => x.id)).toEqual(["c"]);
    expect(out.s3.map((x) => x.id)).toEqual(["d"]);
  });
});

describe("pickPerSection exclude", () => {
  it("skips stories already shown in the newspaper", () => {
    const out = pickPerSection([r("a", "fintech"), r("b", "fintech"), r("c", "fintech")], [{ id: "f", vertical: "fintech" }], 2, ["a"]);
    expect(out.f.map((x) => x.id)).toEqual(["b", "c"]);
  });
});
