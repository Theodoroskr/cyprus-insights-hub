import { articlePath } from "./articleUrl";
import { pickReadNext, type ReadNextCandidate } from "./readNext";

export type JourneyTopic = "funding" | "compliance" | "corridor";
export type JourneyStory = ReadNextCandidate & { summary?: string | null; title_el?: string | null; summary_el?: string | null; vertical?: string; edition?: string[] | null };
const normal = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Navigation hints only: never changes a story's edition or editorial classification. */
export function articleTopics(s: JourneyStory): JourneyTopic[] {
  const text = normal([s.title, s.title_el, s.summary, s.summary_el, ...(s.tags ?? [])].join(" "));
  const topics: JourneyTopic[] = [];
  if (/\b(funding|grants?|subsid(?:y|ies)|financing|rrf)\b|χρηματοδοτ|επιχορηγ|επιδοτη/.test(text)) topics.push("funding");
  if (s.vertical === "compliance" || /\b(amla|esma|eiopa|mifir|dora|compliance|anti-money laundering)\b|συμμορφωσ/.test(text)) topics.push("compliance");
  if (/\b(cyprus|cypriot|nicosia)\b|κυπρ|λευκωσ/.test(text) && /\b(greece|greek|athens)\b|ελλαδ|αθην/.test(text)) topics.push("corridor");
  return topics;
}

/** Bound the published candidate query before matching shared topics locally. */
export function relatedTopicFilter(topics: JourneyTopic[]): string {
  const words = new Set<string>();
  if (topics.includes("funding")) ["funding", "grant", "subsid", "financing", "RRF", "χρηματοδ", "επιχορηγ"].forEach(w => words.add(w));
  if (topics.includes("corridor")) ["Cyprus", "Cypriot", "Nicosia", "Κύπ", "Κυπ", "Λευκωσ"].forEach(w => words.add(w));
  const filters = [...words].flatMap(w => ["title", "summary", "title_el", "summary_el"].map(field => `${field}.ilike.%${w}%`));
  if (topics.includes("compliance")) filters.push("vertical.eq.compliance", ...["AMLA", "ESMA", "EIOPA", "MiFIR", "DORA"].map(w => `title.ilike.%${w}%`));
  return filters.join(",");
}
export function pickJourneyStories<T extends JourneyStory>(current: JourneyStory, candidates: T[], limit = 8): T[] {
  const topics = articleTopics(current);
  return pickReadNext(current, topics.length ? candidates.filter(c => articleTopics(c).some(t => topics.includes(t))) : candidates, limit);
}
export function journeyStoryHref(s: Pick<JourneyStory, "id" | "title">, lang: "en" | "el") {
  return `${articlePath(s.id, s.title)}?lang=${lang}`;
}
export function journeyActions(topics: JourneyTopic[], lang: "en" | "el") {
  const el = lang === "el";
  const actions: { path: string; label: string; description: string }[] = [];
  if (topics.includes("funding")) actions.push({ path: "/funding", label: el ? "Εξερευνήστε χρηματοδοτήσεις" : "Explore funding opportunities", description: el ? "Συγκρίνετε προγράμματα και ελέγξτε τους όρους στην επίσημη πρόσκληση." : "Compare programmes and verify eligibility in the official call documents." });
  if (topics.includes("compliance")) actions.push({ path: "/compliance/regulatory-updates", label: el ? "Δείτε ρυθμιστικές ενημερώσεις" : "Explore regulatory updates", description: el ? "Δείτε τις δημοσιευμένες ενημερώσεις και τις αρχικές πηγές τους." : "Follow published regulatory updates and their original sources." });
  if (topics.includes("corridor")) actions.push({ path: "/greece/greece-cyprus", label: el ? "Δείτε ειδήσεις Ελλάδας–Κύπρου" : "Explore Greece–Cyprus news", description: el ? "Συνεχίστε με ειδήσεις για τις επιχειρηματικές σχέσεις των δύο χωρών." : "Continue with coverage of business links between the two countries." });
  if (topics.includes("funding") || topics.includes("corridor")) actions.push({ path: "/directory", label: el ? "Αναζητήστε κυπριακές εταιρείες" : "Search Cyprus companies", description: el ? "Εξερευνήστε εταιρικά προφίλ πριν από την επόμενη συζήτηση." : "Explore company profiles before your next business conversation." });
  return actions;
}
