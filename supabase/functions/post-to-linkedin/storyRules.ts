/** Executive briefs are additive; only the account switch/page controls news. */
export function newsPostingEnabled(settings: {
  enabled?: boolean;
  organization_urn?: string | null;
  executive_briefs_enabled?: boolean;
} | null | undefined): boolean {
  return !!settings?.enabled && !!settings.organization_urn;
}