/** Company-email rule for Academy lessons and SME tools. Mirrors public.is_company_email() in the database, which is what actually grants access. */
/** Only throwaway addresses are refused; personal mailboxes (Gmail, Cytanet…) are accepted. */
export const PERSONAL_EMAIL_DOMAINS = new Set([
  "mailinator.com","guerrillamail.com","10minutemail.com","tempmail.com","temp-mail.org","yopmail.com","trashmail.com","sharklasers.com","getnada.com","dispostable.com","maildrop.cc","throwawaymail.com","emailondeck.com","mohmal.com",
]);
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export function isCompanyEmail(email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(e)) return false;
  return !PERSONAL_EMAIL_DOMAINS.has(e.split("@")[1]);
}
