import { describe, expect, it } from "vitest";
import { stripPlayerArtifacts, cleanArticleMarkdown } from "@/lib/cleanArticleMarkdown";
import { stripPlayerArtifacts as edgeStrip } from "../../supabase/functions/scrape-sources/cleanArticleMarkdown";
import { intelligenceParameters, parseIntelligence, dateStatedIn } from "../../supabase/functions/scrape-sources/seoEnrichment";
import { searchTitle } from "@/lib/storySeo";
import { buildStoryHtml } from "@/lib/storyPreview";

describe("player cleanup", () => {
  const story = "MS. KOZACK: Good morning, everyone. Welcome to this IMF Press Briefing. It is great to see all of you here in person and those of you joining us online.";
  const player = "TextColorWhiteBlackRedGreenBlueYellowMagentaCyanOpacityOpaqueSemi-Transparent\n\nFont Size50%75%100%125%150%175%200%300%400%\n\nEnd of dialog window.\n\nClose Modal Dialog\n\nThis is a modal window. This modal can be closed by pressing the Escape key or activating the close button.\n\nListen with\n\nSpeechify\n\n0:00\n\n27:54";
  it("removes English caption/modal/audio blocks but preserves the transcript", () => {
    const raw = `${player}\n\n${story}`;
    expect(stripPlayerArtifacts(raw)).toBe(story);
    expect(cleanArticleMarkdown(raw)).toBe(story);
    expect(edgeStrip(raw)).toBe(story);
  });
  it("preserves the story before and after a complete video player", () => {
    expect(stripPlayerArtifacts(`${story}\n\nVideo Player is loading.\n\nPlay Video\n\n${player}\n\n${story}`)).toBe(`${story}\n\n${story}`);
  });
  it("removes translated Greek player controls without altering Greek reporting", () => {
    const greek = "ΚΑ KOZACK: Καλημέρα σε όλους. Καλώς ήρθατε στην ενημέρωση τύπου του ΔΝΤ.";
    expect(stripPlayerArtifacts(`TextColorWhiteBlackRed\n\nΜέγεθος Γραμματοσειράς 50%100%\n\nΤέλος παραθύρου διαλόγου.\n\nΚλείσιμο Παραθύρου Διαλόγου\n\nΑυτό είναι ένα αναδυόμενο παράθυρο. Αυτό το παράθυρο μπορεί να κλείσει πατώντας Escape.\n\nΑκούστε με το\n\nSpeechify\n\n0:00\n\n27:54\n\n${greek}`)).toBe(greek);
  });
  it("does not remove reporting about video, audio or captions", () => {
    expect(stripPlayerArtifacts("The briefing discussed video captions and the Speechify service.\n\nA speaker said: Close Modal Dialog is a label, not a policy.")).toBe("The briefing discussed video captions and the Speechify service.\n\nA speaker said: Close Modal Dialog is a label, not a policy.");
  });
});

describe("new and archived search titles", () => {
  const card = { what_happened: "A briefing took place.", why_it_matters: "It covers economic policy.", what_to_do: "Read the source.", summary: "IMF holds a briefing.", tags: ["IMF", "imf"], seo_title: "IMF briefing: fintech and AI statistics" };
  it("requires a nonempty SEO headline in the AI contract and parser", () => {
    expect(intelligenceParameters.required).toContain("seo_title");
    expect(() => parseIntelligence({ ...card, seo_title: undefined })).toThrow("Missing seo_title");
    expect(() => parseIntelligence({ ...card, seo_title: " " })).toThrow("Missing seo_title");
    expect(parseIntelligence(card).seo_title).toBe(card.seo_title);
  });
  it("deduplicates new AI tags without inventing topics", () => expect(parseIntelligence(card).tags).toEqual(["IMF"]));
  it("strips generic archive prefixes, preserves editor titles and never returns blank", () => {
    expect(searchTitle({ title: "Press Release: Cyprus bank reports annual results" })).toBe("Cyprus bank reports annual results");
    expect(searchTitle({ title: "Transcript: IMF discusses economic policy", seo_title: "  " })).toBe("IMF discusses economic policy");
    expect(searchTitle({ title: "Transcript:" })).toBe("Transcript:");
    expect(searchTitle({ title: "Transcript: Old title", seo_title: "IMF briefing: fintech and AI statistics" })).toBe(card.seo_title);
  });
  it("keeps the OECD forum address when its editorial headline is used", () => {
    const forum = { id: "631b29f0-d316-4114-bc2c-298ee9495383", title: "OECD to host the 4P Annual Forum", seo_title: "OECD 4P Annual Forum 2026: debt, climate and development finance", summary: "The first 4P Annual Forum is scheduled for 2 December 2026 in Paris.", image_url: null, vertical: "general" };
    expect(searchTitle(forum)).toBe(forum.seo_title);
    const html = buildStoryHtml("<html><head><title>Old</title></head></html>", forum);
    expect(html).toContain("<title>OECD 4P Annual Forum 2026: debt, climate and development finance | BusinessHub.cy</title>");
    expect(html).toContain('rel="canonical" href="https://bhubnetwork.com/article/631b29f0-d316-4114-bc2c-298ee9495383/oecd-to-host-the-4p-annual-forum"');
  });
  it("uses the same archive fallback in publish-time HTML and a topic-first address", () => {
    const html = buildStoryHtml("<html><head><title>Old</title></head></html>", { id: "50faf1a8-e32d-443d-b39c-9fb6095a1d3e", title: "Press Release: Cyprus bank reports annual results", summary: "The bank published results.", image_url: null, vertical: "general" });
    expect(html).toContain("<title>Cyprus bank reports annual results | BusinessHub.cy</title>");
    expect(html).toContain("/article/50faf1a8-e32d-443d-b39c-9fb6095a1d3e/cyprus-bank-reports-annual-results");
    expect(html).not.toContain("/press-release-cyprus-bank-reports-annual-results");
  });
});

describe("who is affected and key date", () => {
  const card = { what_happened: "ESMA opened a consultation.", why_it_matters: "Rules may change.", what_to_do: "Respond.", summary: "ESMA consults.", tags: ["ESMA"], seo_title: "ESMA consults on crypto rules" };
  const body = "ESMA today launched a consultation for crypto-asset service providers. Responses are due by 14 March 2027.";
  it("keeps a deadline only when the story text states that exact date", () => {
    const stated = parseIntelligence({ ...card, who_is_affected: "Crypto-asset service providers", key_date: "2027-03-14", key_date_label: "Consultation closes" }, body, "2026-12-17");
    expect(stated).toMatchObject({ affected_parties: "Crypto-asset service providers", key_date: "2027-03-14", key_date_label: "Consultation closes" });
    const invented = parseIntelligence({ ...card, who_is_affected: "", key_date: "2027-06-30", key_date_label: "Rules apply from" }, body, "2026-12-17");
    expect(invented).toMatchObject({ affected_parties: null, key_date: null, key_date_label: null });
  });
  it("drops a stated date that has already passed", () => {
    expect(parseIntelligence({ ...card, who_is_affected: "", key_date: "2027-03-14", key_date_label: "Consultation closes" }, body, "2027-03-15").key_date).toBeNull();
  });
  it("drops a date without a label, an impossible date and 'not stated' answers", () => {
    expect(parseIntelligence({ ...card, who_is_affected: "Not stated", key_date: "2027-03-14", key_date_label: "" }, body, "2026-12-17")).toMatchObject({ affected_parties: null, key_date: null });
    expect(dateStatedIn("due 31 February 2027", "2027-02-31")).toBe(false);
    expect(dateStatedIn("due March 14, 2027", "2027-03-14")).toBe(true);
    expect(dateStatedIn("due 14/03/2027", "2027-03-14")).toBe(true);
    expect(dateStatedIn("due 4 March 2027", "2027-03-14")).toBe(false);
  });
});
