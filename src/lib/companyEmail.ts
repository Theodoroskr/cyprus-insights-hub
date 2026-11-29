/** Company-email rule for Academy lessons and SME tools. Mirrors public.is_company_email() in the database, which is what actually grants access. */
export const PERSONAL_EMAIL_DOMAINS = new Set([
  "gmail.com","googlemail.com","yahoo.com","yahoo.co.uk","yahoo.gr","ymail.com","hotmail.com","hotmail.co.uk","hotmail.gr","outlook.com","outlook.com.gr","live.com","msn.com",
  "icloud.com","me.com","mac.com","aol.com","gmx.com","gmx.de","gmx.net","web.de","mail.com","protonmail.com","proton.me","pm.me","zoho.com","yandex.com","yandex.ru","mail.ru",
  "cytanet.com.cy","primehome.com","otenet.gr","windowslive.com","tutanota.com","tuta.io","fastmail.com","hey.com","qq.com","163.com",
  "mailinator.com","guerrillamail.com","10minutemail.com","tempmail.com","temp-mail.org","yopmail.com","trashmail.com","sharklasers.com","getnada.com","dispostable.com","maildrop.cc","throwawaymail.com","emailondeck.com","mohmal.com",
]);
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export function isCompanyEmail(email: string | null | undefined): boolean {
  const e = (email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(e)) return false;
  return !PERSONAL_EMAIL_DOMAINS.has(e.split("@")[1]);
}
