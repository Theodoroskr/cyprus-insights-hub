import { supabase } from "@/integrations/supabase/client";
import { bannerVisitor } from "@/lib/bannerTracking";
import { hasAnalyticsConsent } from "@/lib/analytics";
import type { JobEdition } from "@/lib/jobs";

// Counted only for readers who accepted reading statistics; Apply still works for everyone.
const optedOut = () => !hasAnalyticsConsent() || !!(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;

/** Counts a view or an outbound Apply click. Apply returns the employer's address, or null once the vacancy is no longer live. */
export async function trackJob(edition: JobEdition, slug: string, kind: "view" | "apply_click"): Promise<string | null> {
  if (kind === "view" && optedOut()) return null;
  const { data, error } = await supabase.functions.invoke("job-track", { body: { edition, slug, kind, ...(optedOut() ? {} : { visitor: bannerVisitor() }) } });
  if (error) { if ((error as { context?: Response }).context?.status === 410) return null; throw error; }
  return data?.url ?? null;
}
