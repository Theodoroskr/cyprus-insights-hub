import type { JobCardData, JobEdition } from "../src/lib/jobs";

/** Live vacancies of every launched country, read as a signed-out visitor, so nothing hidden can reach a built file. */
export async function publicJobs(url: string, key: string): Promise<{ edition: JobEdition; jobs: JobCardData[] }[]> {
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const res = await fetch(`${url}/rest/v1/job_editions?select=edition&public_enabled=eq.true`, { headers });
  if (!res.ok) throw new Error(`job_editions: HTTP ${res.status}`);
  const out: { edition: JobEdition; jobs: JobCardData[] }[] = [];
  for (const { edition } of (await res.json()) as { edition: JobEdition }[]) {
    const jobs: JobCardData[] = [];
    for (let offset = 0; ; offset += 100) {
      const r = await fetch(`${url}/rest/v1/rpc/job_search`, { method: "POST", headers, body: JSON.stringify({ _edition: edition, _limit: 100, _offset: offset }) });
      if (!r.ok) throw new Error(`job_search: HTTP ${r.status}`);
      const d = (await r.json()) as { featured: JobCardData[]; jobs: JobCardData[] };
      if (!offset) jobs.push(...d.featured);
      jobs.push(...d.jobs);
      if (d.jobs.length < 100) break;
    }
    out.push({ edition, jobs });
  }
  return out;
}
