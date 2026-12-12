import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { editionSuggestion } from "@/lib/editionSuggest";
import { saveSiteLang, savedSiteLang } from "@/lib/siteLang";

const KEY = "edition-suggest-dismissed";

/** First-visit note offering the Greek Cyprus or Greece edition; the visitor decides and the choice is remembered. */
export function EditionSuggest() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [closed, setClosed] = useState(() => { try { return localStorage.getItem(KEY) === "1"; } catch { return true; } });
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return undefined; } })();
  const s = editionSuggestion(tz, pathname, savedSiteLang(), closed);
  if (!s) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setClosed(true); };
  const yes = () => { saveSiteLang("el"); close(); if (s === "gr") navigate("/greece"); };
  const no = () => { saveSiteLang("en"); close(); };
  return (
    <div role="dialog" aria-label="Edition suggestion" data-testid="edition-suggest"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,30rem)] border-2 border-foreground bg-background p-4 shadow-lg">
      <button onClick={close} aria-label="Close" className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
      <p className="font-serif text-lg font-bold pr-6">
        {s === "gr" ? "Διαβάστε την Έκδοση Ελλάδας;" : "Διαβάστε την Έκδοση Κύπρου στα Ελληνικά;"}
      </p>
      <p className="text-sm text-muted-foreground mt-1">
        {s === "gr" ? "Read the Greece edition in Greek?" : "Read the Cyprus edition in Greek?"}
      </p>
      <div className="mt-3 flex gap-2">
        <button onClick={yes} className="border border-foreground bg-foreground text-background px-4 py-1.5 text-sm font-semibold">Ναι, στα Ελληνικά</button>
        <button onClick={no} className="border border-foreground px-4 py-1.5 text-sm">No, English</button>
      </div>
    </div>
  );
}
