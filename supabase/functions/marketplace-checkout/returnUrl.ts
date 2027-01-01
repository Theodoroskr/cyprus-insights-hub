// Where Stripe may send the buyer after paying: this site's own addresses and
// this project's own previews. Other Lovable projects share the same suffixes,
// so a preview must carry this project's id or name.
const SITE_HOSTS = new Set([
  "bhubnetwork.com", "www.bhubnetwork.com", "businesshub.cy", "www.businesshub.cy", "cyprus-biz-connect.lovable.app",
]);
const PROJECT_ID = "03320223-b450-4de9-8558-f72414c4f45d";
const PREVIEW_HOSTS = [
  new RegExp(`^id-preview(-[a-z0-9]+)?--${PROJECT_ID}\\.lovable\\.app$`),
  /^preview(-[a-z0-9]+)?--cyprus-biz-connect\.lovable\.app$/,
  new RegExp(`^${PROJECT_ID}\\.lovableproject(-dev)?\\.com$`),
];

export function isOwnReturnUrl(value: string): boolean {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.port || u.username || u.password) return false;
    return SITE_HOSTS.has(u.hostname) || PREVIEW_HOSTS.some((r) => r.test(u.hostname));
  } catch { return false; }
}
