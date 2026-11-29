import { describe, expect, it } from "vitest";
import { lessonIsPublic, programmeCheck } from "@/lib/academy";
import { ACADEMY_SEED } from "@/lib/academySeed";
import { DRAFT_PREVIEWS } from "@/lib/academyPreviews";

const now = new Date("2026-11-29T12:00:00Z");
const pub = { status: "published", publish_at: null };
describe("academy publishing", () => {
  it("draft programme hides its published lessons", () => {
    const c = programmeCheck({ status: "draft", publish_at: null }, [pub, pub], now);
    expect(c.eligible).toBe(0);
    expect(c.hiddenByDraft).toBe(true);
  });
  it("future publish date is not public", () => {
    expect(lessonIsPublic(pub, { status: "published", publish_at: "2026-12-01T00:00:00Z" }, now)).toBe(false);
    expect(lessonIsPublic({ status: "published", publish_at: "2026-12-01T00:00:00Z" }, pub, now)).toBe(false);
  });
  it("published programme counts eligible lessons", () => {
    expect(programmeCheck(pub, [pub, { status: "review", publish_at: null }], now).eligible).toBe(1);
  });
});

import { academyEntries } from "@/lib/sitemap";
describe("academy sitemap", () => {
  it("lists only live programmes and their live lessons", () => {
    const progs = [{ id: "a", slug: "pa", status: "published", publish_at: null }, { id: "b", slug: "pb", status: "draft", publish_at: null }];
    const lessons = [{ programme_id: "a", slug: "l1", status: "published", publish_at: null }, { programme_id: "a", slug: "l2", status: "published", publish_at: "2999-01-01" }, { programme_id: "b", slug: "l3", status: "published", publish_at: null }];
    expect(academyEntries(progs, lessons, now).map((e) => e.path)).toEqual(["/financial-literacy/academy/pa", "/financial-literacy/academy/pa/l1"]);
  });
});

describe("academy public previews", () => {
  it("provides English and Greek previews for every lesson", () => {
    const lessons = ACADEMY_SEED.flatMap((p) => p.lessons.map((l) => `${p.slug}/${l.slug}`));
    expect(lessons).toHaveLength(44);
    for (const key of lessons) {
      expect(DRAFT_PREVIEWS[key]?.en.trim().length, `${key} English preview`).toBeGreaterThan(80);
      expect(DRAFT_PREVIEWS[key]?.el.trim().length, `${key} Greek preview`).toBeGreaterThan(80);
    }
  });
});
