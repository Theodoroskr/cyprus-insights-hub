// Public address of a campaign image: /banner-image/<path>. The file sits in a
// private bucket and is returned only while a live, in-date banner uses it.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { bannerPathOf, isLive } from "./rules.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const gone = (status = 404) => new Response("Not found", { status, headers: { ...corsHeaders, "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "HEAD") return gone(405);
  const path = bannerPathOf(new URL(req.url).pathname);
  if (!path) return gone();
  const { data: rows, error } = await sb.from("banner_placements").select("image_url, is_active, starts_at, ends_at")
    .eq("is_active", true).like("image_url", `%/banner-image/${path.replace(/[\\%_]/g, "\\$&")}`);
  if (error) { console.error("banner lookup failed", error); return gone(503); }
  if (!(rows ?? []).some((b) => isLive(b, new Date()))) return gone();
  const { data: file, error: fe } = await sb.storage.from("banner-campaigns").download(path);
  if (fe || !file) return gone();
  return new Response(req.method === "HEAD" ? null : file.stream(), {
    headers: {
      ...corsHeaders, "Content-Type": file.type, "Content-Length": String(file.size), "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=300", // a retired banner disappears within five minutes
    },
  });
});
