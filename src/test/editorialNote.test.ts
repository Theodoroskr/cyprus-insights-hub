import { describe, it, expect } from "vitest";
import { pickNoteStories, cyprusDate } from "../../supabase/functions/generate-editorial-note/noteRules";

const now = new Date("2026-12-12T08:00:00Z");
const s = (id: string, title: string, edition = ["cy"], hoursAgo = 1) => ({ id, title, summary: "s", edition, published_at: new Date(now.getTime() - hoursAgo * 3600_000).toISOString() });

describe("daily editorial note story pick", () => {
  it("keeps Cyprus and International stories in their own edition", () => {
    const rows = [s("a", "Cyprus bank results"), s("b", "Nicosia rents"), s("c", "Limassol port"), s("d", "ECB holds rates")];
    expect(pickNoteStories(rows, "cy", now).map((x) => x.id).sort()).toEqual(["a", "b", "c"]);
    expect(pickNoteStories(rows, "intl", now)).toEqual([]); // only one international story: too few
  });
  it("ignores stories older than the edition window", () => {
    const rows = [s("a", "Cyprus x"), s("b", "Cyprus y"), s("c", "Cyprus z", ["cy"], 40)];
    expect(pickNoteStories(rows, "cy", now)).toEqual([]);
  });
  it("gives Greece a longer window", () => {
    const rows = [1, 2, 3].map((i) => s(`g${i}`, "Αθήνα", ["gr"], 60));
    expect(pickNoteStories(rows, "gr", now)).toHaveLength(3);
  });
  it("dates notes by the Cyprus calendar day", () => {
    expect(cyprusDate(new Date("2026-12-11T22:30:00Z"))).toBe("2026-12-12");
  });
});
