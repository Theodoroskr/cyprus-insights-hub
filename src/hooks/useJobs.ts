import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { JobEdition, Lang } from "@/lib/jobs";

export function useJobEditions() {
  return useQuery({ queryKey: ["job-editions"], staleTime: 60_000, queryFn: async () => {
    const { data, error } = await supabase.from("job_editions").select("edition,public_enabled,latest_block_enabled");
    if (error) throw error;
    return Object.fromEntries((data ?? []).map((e) => [e.edition, e])) as unknown as Record<JobEdition, { public_enabled: boolean; latest_block_enabled: boolean }>;
  } });
}

export interface JobAccess { admin: boolean; employers: { id: string; name: string; is_test: boolean; invited: boolean }[] }
/** Early view of a country that is not launched yet: admins and employers an admin set up. Mirrors job_visible(). */
export const seesUnlaunched = (a: JobAccess) => a.admin || a.employers.some((e) => e.invited);
/** Companies this account can act for; signing in with an invited address switches that access on. */
export function useJobAccess() {
  const { user, loading } = useAuth();
  const q = useQuery({ queryKey: ["job-access", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.rpc("job_my_access");
    if (error) throw error;
    return data as unknown as JobAccess;
  } });
  return { user, access: q.data ?? { admin: false, employers: [] }, loading: loading || (!!user && q.isLoading) };
}

/** A country's Jobs pages open to everyone once launched; before that to admins and invited employers. */
export function useJobsOpen(edition: JobEdition) {
  const editions = useJobEditions(), { access, loading } = useJobAccess();
  const launched = !!editions.data?.[edition]?.public_enabled;
  return { launched, open: launched || seesUnlaunched(access), loading: editions.isLoading || (!launched && loading), access };
}

export function useJobLists() {
  const q = useQuery({ queryKey: ["job-lists"], staleTime: 300_000, queryFn: async () => {
    const [c, l] = await Promise.all([supabase.from("job_categories").select("*").order("sort_order"), supabase.from("job_locations").select("*").order("sort_order")]);
    if (c.error || l.error) throw c.error ?? l.error;
    return { categories: c.data ?? [], locations: l.data ?? [] };
  } });
  const categories = q.data?.categories ?? [], locations = q.data?.locations ?? [];
  const pick = (r: { label_en: string; label_el: string } | undefined, lang: Lang) => (r ? (lang === "el" ? r.label_el : r.label_en) : "");
  return { categories, locations, ready: !!q.data,
    categoryName: (slug: string | null, lang: Lang) => pick(categories.find((c) => c.slug === slug), lang),
    placeName: (j: { edition: string; location: string | null; location_other?: string | null }, lang: Lang) =>
      j.location === "other" ? j.location_other ?? "" : pick(locations.find((x) => x.edition === j.edition && x.slug === j.location), lang) };
}

export const logoUrl = (path: string | null | undefined) => (path ? supabase.storage.from("banner-images").getPublicUrl(path).data.publicUrl : null);
