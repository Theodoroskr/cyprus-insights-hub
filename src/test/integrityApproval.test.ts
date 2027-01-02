import { describe, expect, it } from "vitest";
import { approveUpdate, dismissUpdate } from "../../supabase/functions/ingest-integrity/approval";

/** In-memory stand-in for the two tables, honouring the filters the code sends. */
function fakeDb(failInsert = false) {
  const update = { id: "u1", status: "pending", audience: ["cy", "gr"], article_ids: [] as string[] };
  const drafts: unknown[] = [];
  const from = (table: string) => {
    if (table === "cna_articles") return { insert: (rows: unknown[]) => ({ select: async () => {
      if (failInsert) return { data: null, error: { message: "down" } };
      drafts.push(...rows);
      return { data: rows.map((_, i) => ({ id: `a${i}` })), error: null };
    } }) };
    return { update: (patch: object) => {
      const filters: [string, unknown][] = [];
      const run = () => {
        const hit = filters.every(([k, v]) => (update as Record<string, unknown>)[k] === v);
        if (hit) Object.assign(update, patch);
        return { data: hit ? { ...update } : null, error: null };
      };
      const q = { eq: (k: string, v: unknown) => { filters.push([k, v]); return q; }, select: () => ({ maybeSingle: async () => run() }),
        then: (done: (r: unknown) => void) => done(run()) };
      return q;
    } };
  };
  return { db: { from }, update, drafts };
}
const rows = (u: { audience: string[] }) => u.audience.map((a) => ({ edition: [a] }));

describe("public integrity updates are decided once", () => {
  it("approving twice, even at the same moment, creates one set of drafts", async () => {
    const t = fakeDb();
    const results = await Promise.all([approveUpdate(t.db, "u1", rows), approveUpdate(t.db, "u1", rows)]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(t.drafts).toHaveLength(2);
    expect(t.update).toMatchObject({ status: "drafted", article_ids: ["a0", "a1"] });
  });
  it("a dismissed update cannot be approved, nor an approved one dismissed", async () => {
    const a = fakeDb(); await dismissUpdate(a.db, "u1");
    expect(await approveUpdate(a.db, "u1", rows)).toMatchObject({ ok: false, status: 409 });
    expect(a.drafts).toHaveLength(0);
    const b = fakeDb(); await approveUpdate(b.db, "u1", rows);
    expect(await dismissUpdate(b.db, "u1")).toMatchObject({ ok: false, status: 409 });
    expect(b.update.status).toBe("drafted");
  });
  it("a failed attempt leaves the update waiting for another try", async () => {
    const t = fakeDb(true);
    expect(await approveUpdate(t.db, "u1", rows)).toMatchObject({ ok: false, status: 500 });
    expect(t.update.status).toBe("pending");
  });
});
