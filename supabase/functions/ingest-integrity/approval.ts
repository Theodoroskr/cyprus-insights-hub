// Each detected update is decided once: the first approve or dismiss takes it out of "pending", and every later one finds nothing.
// deno-lint-ignore no-explicit-any
type Any = any;

export type Decision = { ok: true; drafts: number } | { ok: false; status: number; error: string };

/** Moves a pending update to its decided status; null when someone already decided it (or it does not exist). */
async function claim(sb: Any, id: string, status: "drafted" | "dismissed"): Promise<Any | null> {
  const { data, error } = await sb.from("integrity_source_updates").update({ status }).eq("id", id).eq("status", "pending").select("*").maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

const DECIDED: Decision = { ok: false, status: 409, error: "This update was already turned into drafts or dismissed" };

export async function dismissUpdate(sb: Any, id: string): Promise<Decision> {
  return (await claim(sb, id, "dismissed")) ? { ok: true, drafts: 0 } : DECIDED;
}

export async function approveUpdate(sb: Any, id: string, buildRows: (update: Any) => Record<string, unknown>[]): Promise<Decision> {
  const update = await claim(sb, id, "drafted");
  if (!update) return DECIDED;
  // One insert for all audiences, so either every draft exists or none does; on failure the update can be approved again.
  try {
    const { data, error } = await sb.from("cna_articles").insert(buildRows(update)).select("id");
    if (error) throw new Error(error.message);
    const ids = (data as { id: string }[]).map((a) => a.id);
    const { error: linkError } = await sb.from("integrity_source_updates").update({ article_ids: ids }).eq("id", id);
    if (linkError) console.error("integrity article_ids:", linkError.message);
    return { ok: true, drafts: ids.length };
  } catch (e) {
    console.error("integrity drafts:", (e as Error).message);
    await sb.from("integrity_source_updates").update({ status: "pending" }).eq("id", id);
    return { ok: false, status: 500, error: "The drafts could not be created. Try again." };
  }
}
