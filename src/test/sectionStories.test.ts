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

import { pickCompanyStories } from "@/lib/sectionStories";
describe("pickCompanyStories", () => {
  it("gives each company its newest story, never repeating a story or company or a story already shown", () => {
    const stories = [r("s1", "general"), r("s2", "general"), r("s3", "general"), r("s4", "general")];
    const links = [
      { article_id: "s1", entity_id: "A", entity_label: "Alpha" },
      { article_id: "s2", entity_id: "A", entity_label: "Alpha" },
      { article_id: "s2", entity_id: "B", entity_label: "Beta" },
      { article_id: "s3", entity_id: "C", entity_label: "Gamma" },
      { article_id: "s4", entity_id: "D", entity_label: "Delta" },
    ];
    const out = pickCompanyStories(links, stories, { A: "alpha" }, ["s3"]);
    expect(out.map((o) => [o.company, o.story.id])).toEqual([["Alpha", "s1"], ["Beta", "s2"], ["Delta", "s4"]]);
    expect(out[0].companySlug).toBe("alpha");
  });
});
