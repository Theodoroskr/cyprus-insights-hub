import { SITE_URL } from "@/lib/seo";
import { taggedSocialUrl } from './socialShare';

export type Network = "linkedin" | "facebook" | "x" | "whatsapp";
export type CertificateInfo = { code: string; display_name: string; company: string | null; issued_at: string; programme_slug: string; title_en: string; title_el: string; lessons: number; minutes: number };

export const certificatePath = (code: string) => `/financial-literacy/academy/certificate/${encodeURIComponent(code)}`;
export const certificateUrl = (code: string) => `${SITE_URL}${certificatePath(code)}`;

/** Social networks get the programme share page (its preview tags are written at build time), which forwards people to the certificate. */
export const certificateSharePath = (programmeSlug: string) => `/financial-literacy/academy/certificate/share/${encodeURIComponent(programmeSlug)}`;
export function sharedLink(cert: Pick<CertificateInfo, "code" | "programme_slug">, network: Network | "copy") {
  if (network === 'facebook' || network === 'linkedin' || network === 'whatsapp') return taggedSocialUrl(`${SITE_URL}${certificateSharePath(cert.programme_slug)}?code=${encodeURIComponent(cert.code)}`, network, 'academy-certificate', cert.programme_slug);
  const utm = `utm_source=${network}&utm_medium=social&utm_campaign=academy-certificate`;
  if (network === "copy") return `${certificateUrl(cert.code)}?${utm}`;
  return `${SITE_URL}${certificateSharePath(cert.programme_slug)}?code=${encodeURIComponent(cert.code)}&${utm}`;
}

export function shareHref(network: Network, cert: Pick<CertificateInfo, "code" | "title_en" | "programme_slug">) {
  const url = encodeURIComponent(sharedLink(cert, network));
  const text = encodeURIComponent(`I completed "${cert.title_en}" at the BusinessHub Academy.`);
  switch (network) {
    case "linkedin": return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    case "facebook": return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    case "x": return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
    case "whatsapp": return `https://wa.me/?text=${text}%20${url}`;
  }
}

/** LinkedIn "Add to profile" → Licenses & certifications. */
export function linkedInAddToProfile(cert: Pick<CertificateInfo, "code" | "title_en" | "issued_at">) {
  const d = new Date(cert.issued_at);
  const q = new URLSearchParams({
    startTask: "CERTIFICATION_NAME", name: `${cert.title_en} — Certificate of completion`, organizationName: "BusinessHub Academy",
    issueYear: String(d.getUTCFullYear()), issueMonth: String(d.getUTCMonth() + 1), certUrl: certificateUrl(cert.code), certId: cert.code,
  });
  return `https://www.linkedin.com/profile/add?${q.toString()}`;
}

/** Draws the certificate (1200×630) for download. */
export function drawCertificate(canvas: HTMLCanvasElement, c: CertificateInfo, lang: "en" | "el") {
  const W = 1200, H = 630; canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d")!;
  const navy = "#0f2340", teal = "#0d9488";
  g.fillStyle = "#fbfaf7"; g.fillRect(0, 0, W, H);
  g.strokeStyle = navy; g.lineWidth = 14; g.strokeRect(20, 20, W - 40, H - 40);
  g.strokeStyle = teal; g.lineWidth = 2; g.strokeRect(44, 44, W - 88, H - 88);
  g.textAlign = "center"; g.fillStyle = teal; g.font = "600 22px sans-serif";
  g.fillText(lang === "el" ? "ΑΚΑΔΗΜΙΑ BUSINESSHUB" : "BUSINESSHUB ACADEMY", W / 2, 110);
  g.fillStyle = navy; g.font = "700 52px Georgia, serif";
  g.fillText(lang === "el" ? "Βεβαίωση ολοκλήρωσης" : "Certificate of completion", W / 2, 185);
  g.fillStyle = "#475569"; g.font = "22px sans-serif";
  g.fillText(lang === "el" ? "Βεβαιώνεται ότι" : "This certifies that", W / 2, 245);
  g.fillStyle = navy; g.font = "700 46px Georgia, serif"; g.fillText(c.display_name, W / 2, 310, W - 160);
  if (c.company) { g.fillStyle = "#475569"; g.font = "22px sans-serif"; g.fillText(c.company, W / 2, 348, W - 160); }
  g.fillStyle = "#475569"; g.font = "22px sans-serif";
  g.fillText(lang === "el" ? "ολοκλήρωσε το πρόγραμμα" : "has completed the programme", W / 2, 400);
  g.fillStyle = teal; g.font = "700 34px Georgia, serif"; g.fillText(lang === "el" ? c.title_el : c.title_en, W / 2, 450, W - 160);
  const date = new Date(c.issued_at).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  g.fillStyle = "#475569"; g.font = "18px sans-serif";
  g.fillText(`${c.lessons} ${lang === "el" ? "μαθήματα" : "lessons"} · ~${c.minutes} min · ${date} · ${c.code}`, W / 2, 520);
  g.font = "15px sans-serif";
  g.fillText(lang === "el" ? `Επαλήθευση: ${certificateUrl(c.code)} · Δεν αποτελεί επαγγελματικό προσόν.` : `Verify: ${certificateUrl(c.code)} · Not a professional qualification.`, W / 2, 560, W - 160);
}
