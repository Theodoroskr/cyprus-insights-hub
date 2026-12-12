// Flags scraped story text that would look broken to readers: runs of "???" (lost
// characters from a bad encoding) or leftover web-form fields (Name*, Email*, country lists).
const QUESTION_RUN = /\?{3,}|(?:\?\s){3,}\?|\uFFFD{2,}/;
const FORM_LABEL = /^[ \t]*(?:#{1,6}[ \t]*)?(?:first name|last name|name|surname|e-?mail(?: address)?|telephone|phone(?: number)?|mobile|country|company|message|subject|password)[ \t]*\\?\*?[ \t]*:?[ \t]*$/gim;
const FORM_WIDGET = /\b(?:select (?:your )?country|i agree to the (?:terms|privacy)|i'm not a robot|recaptcha|required fields? (?:are|is) marked|submit form)\b|AfghanistanAlbania|ArubaAfghanistan/i;

/** Why a story's text needs an editor's look before it appears, or null when it is fine. */
export function articleQualityProblem(...texts: (string | null | undefined)[]): string | null {
  const text = texts.filter(Boolean).join("\n");
  if (QUESTION_RUN.test(text)) return "Repeated question marks (garbled characters)";
  const labels = text.match(FORM_LABEL)?.length ?? 0;
  if (labels >= 2 || FORM_WIDGET.test(text)) return "Contains web-form field text";
  return null;
}
