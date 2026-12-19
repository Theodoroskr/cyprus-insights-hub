// Named imports only: the whole flag set is ~180 kB that every page would download before it can show anything.
import { GR, TR, GB, US, IL, LB, EG, JO, AE, SA, QA, IN, CN, JP, RU, UA, AM, GE, DE, FR, IT, ES, PT, NL, BE, AT, CH, IE, PL, RO, BG, MT, HU, CZ, SE, NO, DK, FI, HR, RS, AL, TL, CA, AU, BR, MX, ZA, NG, KR, SG, IR, IQ, SY, LY, KZ } from "country-flag-icons/string/3x2";
import { CYPRUS_FLAG_SVG } from "@/lib/cyprusFlag";

/** Country names (English + Greek), demonyms and capitals → ISO code. Only headline/summary are read, never the body. */
const NAMES: Record<string, string[]> = {
  CY: ["Cyprus", "Cypriot", "Nicosia", "Limassol", "Κύπρος", "Κύπρου", "Κύπρο", "Κυπριακ", "Λευκωσία"],
  GR: ["Greece", "Greek", "Athens", "Ελλάδα", "Ελλάδας", "Ελληνικ", "Αθήνα"],
  TR: ["Turkey", "Türkiye", "Turkish", "Ankara", "Τουρκία", "Τουρκίας"],
  GB: ["United Kingdom", "UK", "Britain", "British", "London", "Ηνωμένο Βασίλειο", "Βρετανία"],
  US: ["United States", "USA", "US", "American", "Washington", "ΗΠΑ"],
  IL: ["Israel", "Israeli", "Ισραήλ"], LB: ["Lebanon", "Lebanese", "Λίβανος", "Λιβάνου"],
  EG: ["Egypt", "Egyptian", "Αίγυπτος", "Αιγύπτου"], JO: ["Jordan", "Ιορδανία"],
  AE: ["UAE", "United Arab Emirates", "Dubai", "Abu Dhabi", "Εμιράτα"], SA: ["Saudi Arabia", "Saudi", "Σαουδική Αραβία"],
  QA: ["Qatar", "Κατάρ"], IN: ["India", "Indian", "Ινδία"], CN: ["China", "Chinese", "Beijing", "Κίνα"],
  JP: ["Japan", "Japanese", "Ιαπωνία"], RU: ["Russia", "Russian", "Moscow", "Ρωσία", "Ρωσίας"],
  UA: ["Ukraine", "Ukrainian", "Kyiv", "Ουκρανία", "Ουκρανίας"], AM: ["Armenia", "Armenian", "Αρμενία"],
  GE: ["Georgia", "Γεωργία"], DE: ["Germany", "German", "Berlin", "Γερμανία", "Γερμανίας"],
  FR: ["France", "French", "Paris", "Γαλλία", "Γαλλίας"], IT: ["Italy", "Italian", "Rome", "Ιταλία", "Ιταλίας"],
  ES: ["Spain", "Spanish", "Madrid", "Ισπανία"], PT: ["Portugal", "Πορτογαλία"], NL: ["Netherlands", "Dutch", "Ολλανδία"],
  BE: ["Belgium", "Βέλγιο"], AT: ["Austria", "Αυστρία"], CH: ["Switzerland", "Swiss", "Ελβετία"],
  IE: ["Ireland", "Irish", "Ιρλανδία"], PL: ["Poland", "Polish", "Πολωνία"], RO: ["Romania", "Romanian", "Ρουμανία"],
  BG: ["Bulgaria", "Bulgarian", "Βουλγαρία"], MT: ["Malta", "Maltese", "Μάλτα"], HU: ["Hungary", "Ουγγαρία"],
  CZ: ["Czech", "Τσεχία"], SE: ["Sweden", "Swedish", "Σουηδία"], NO: ["Norway", "Νορβηγία"], DK: ["Denmark", "Δανία"],
  FI: ["Finland", "Φινλανδία"], HR: ["Croatia", "Κροατία"], RS: ["Serbia", "Σερβία"], AL: ["Albania", "Αλβανία"],
  TL: ["Timor-Leste", "East Timor"], CA: ["Canada", "Καναδάς"], AU: ["Australia", "Αυστραλία"], BR: ["Brazil", "Βραζιλία"],
  MX: ["Mexico", "Μεξικό"], ZA: ["South Africa"], NG: ["Nigeria"], KR: ["South Korea", "Korea"], SG: ["Singapore", "Σιγκαπούρη"],
  IR: ["Iran", "Ιράν"], IQ: ["Iraq", "Ιράκ"], SY: ["Syria", "Συρία"], LY: ["Libya", "Λιβύη"], KZ: ["Kazakhstan"],
};
/** One flag per country in NAMES (Cyprus uses its own artwork below); a country added there needs its flag imported above. */
const FLAGS: Record<string, string> = { GR, TR, GB, US, IL, LB, EG, JO, AE, SA, QA, IN, CN, JP, RU, UA, AM, GE, DE, FR, IT, ES, PT, NL, BE, AT, CH, IE, PL, RO, BG, MT, HU, CZ, SE, NO, DK, FI, HR, RS, AL, TL, CA, AU, BR, MX, ZA, NG, KR, SG, IR, IQ, SY, LY, KZ };
export const FLAG_COUNTRIES = Object.keys(NAMES);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const RULES = Object.entries(NAMES).map(([code, names]) => ({
  code,
  // Short all-caps codes (UK, US, USA, UAE) must match case-sensitively; Greek stems may continue (Κυπριακή).
  re: new RegExp(`(?<![\\p{L}])(?:${names.map((n) => (/[α-ωά-ώ]$/i.test(n) && n.length > 5 ? esc(n) + "\\p{L}*" : esc(n))).join("|")})(?![\\p{L}])`, "u"),
  upper: names.filter((n) => /^[A-Z]{2,3}$/.test(n)),
}));

function found(text: string): string[] {
  const hits: { code: string; at: number }[] = [];
  for (const r of RULES) {
    const lower = text.replace(/\b[A-Z]{2,3}\b/g, (m) => (r.upper.includes(m) ? m : "·"));
    const m = r.re.exec(lower);
    if (m) hits.push({ code: r.code, at: m.index });
  }
  // Flags follow the order the countries are named in.
  return hits.sort((a, b) => a.at - b.at).map((h) => h.code);
}

/** Countries a story is about: headline first, else summary. More than two means "no flags". */
export function storyCountries(title?: string | null, summary?: string | null): string[] {
  const t = found(title ?? "");
  return t.length ? t : found(summary ?? "");
}

// The icon set draws Cyprus with a crude island and no olive branches, so use the official artwork.
const flagSvg = (code: string) => (code === "CY" ? CYPRUS_FLAG_SVG : FLAGS[code]);
const uri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
const cache = new Map<string, string>();

/** 16:9 flag picture for one or two countries, or null when there are none or more than two. */
export function flagArt(codes: string[]): string | null {
  if (codes.length < 1 || codes.length > 2 || !codes.every(flagSvg)) return null;
  const key = codes.join("-");
  if (cache.has(key)) return cache.get(key)!;
  const W = 1600, H = 900;
  // Nested <svg> with "slice" so each flag fills its half (a data-URI <image> keeps the flag's own "meet" fit).
  const img = (c: string, x: number, w: number, h: number, y: number) => {
    const src = flagSvg(c);
    const vb = /viewBox="([^"]+)"/.exec(src)?.[1] ?? "0 0 513 342";
    const inner = src.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    // Flags on a plain field (Cyprus, Japan…) are shown whole on that colour so the emblem is never cut off.
    const field = /^<path fill="(#F{3}(?:F{3})?)" d="M0 0h\d+v\d+H0z"\/>/.exec(inner)?.[1];
    const bg = field ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${field}"/>` : "";
    return `${bg}<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid ${field ? "meet" : "slice"}">${inner}</svg>`;
  };
  const body = codes.length === 1
    ? img(codes[0], 0, W, H, 0)
    : `${img(codes[0], 0, W / 2, H, 0)}${img(codes[1], W / 2, W / 2, H, 0)}<rect x="${W / 2 - 3}" y="0" width="6" height="${H}" fill="#1b2230"/>`;
  const out = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${body}</svg>`);
  cache.set(key, out);
  return out;
}

/** Flag picture for a story, from its headline/summary. */
export const storyFlagArt = (title?: string | null, summary?: string | null) => flagArt(storyCountries(title, summary));
export const isFlagArt = (src: string) => src.startsWith("data:image/svg+xml");
