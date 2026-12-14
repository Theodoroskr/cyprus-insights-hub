import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSiteLang } from "@/lib/siteLang";
import { CONSENT_KEY, DEFAULT_LEVEL, OPEN_CONSENT_EVENT, TIERS, parseConsent, type ConsentLevel } from "@/lib/consent";

export function CookieConsent() {
  const el = useSiteLang() === "el";
  const [visible, setVisible] = useState(false);
  const [level, setLevel] = useState<ConsentLevel>(DEFAULT_LEVEL);

  useEffect(() => {
    const open = () => {
      setLevel(parseConsent(localStorage.getItem(CONSENT_KEY)) ?? DEFAULT_LEVEL);
      setVisible(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!parseConsent(localStorage.getItem(CONSENT_KEY))) timer = setTimeout(() => setVisible(true), 1500);
    return () => { window.removeEventListener(OPEN_CONSENT_EVENT, open); if (timer) clearTimeout(timer); };
  }, []);

  const save = () => {
    localStorage.setItem(CONSENT_KEY, level);
    setVisible(false);
    window.dispatchEvent(new CustomEvent("cookie_consent_change", { detail: { level } }));
  };

  if (!visible) return null;
  const current = TIERS.find((t) => t.level === level)!;

  return (
    <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-black/40 p-3 md:p-6 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-6">
      <div role="dialog" aria-modal="true" aria-labelledby="consent-title" data-testid="cookie-consent"
        className="w-full max-w-lg bg-[#fbf8f1] text-[#1a1a1a] border-2 border-[#1a1a1a] shadow-2xl p-5 md:p-7 text-center font-serif">
        <div className="border-b-4 border-double border-[#1a1a1a] pb-3 mb-4">
          <h2 id="consent-title" className="font-display text-xl md:text-2xl font-bold leading-tight">
            {el ? "Τα δεδομένα σας σας ανήκουν" : "Your data belongs to you"}
          </h2>
          <p className="text-sm mt-2 text-[#444]">
            {el ? "Επιλέξτε επίπεδο πρόσβασης για το πώς χρησιμοποιούμε τα δεδομένα σας. Μπορείτε να το αλλάξετε όποτε θέλετε." : "Choose a data access level for how we use your data. You can change it at any time."}
          </p>
        </div>
        <div role="radiogroup" aria-label={el ? "Επίπεδο πρόσβασης" : "Data access level"} className="flex flex-wrap justify-center gap-2">
          {TIERS.map((t) => {
            const on = t.level === level;
            return (
              <button key={t.level} type="button" role="radio" aria-checked={on} onClick={() => setLevel(t.level)}
                className={`inline-flex items-center gap-2 min-w-[7.5rem] justify-center px-4 py-2 rounded-full border-2 text-sm font-semibold transition-colors ${on ? "border-[#1a1a1a] bg-[#1a1a1a] text-[#fbf8f1]" : "border-[#1a1a1a]/40 bg-transparent hover:border-[#1a1a1a]"}`}>
                <span aria-hidden className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: t.dot }} />
                {(el ? t.el : t.en)[0]}
              </button>
            );
          })}
        </div>
        <p className="text-sm leading-relaxed my-4 min-h-[4.5rem]" aria-live="polite">{(el ? current.el : current.en)[1]}</p>
        <button type="button" onClick={save}
          className="w-full md:w-auto px-8 py-2.5 bg-[#1a1a1a] text-[#fbf8f1] font-semibold text-sm hover:bg-black">
          {el ? "Αποθήκευση επιλογών" : "Save my preferences"}
        </button>
        <p className="text-xs mt-4 text-[#555]">
          <Link to="/cookies" className="underline">{el ? "Πολιτική cookies" : "Cookie Policy"}</Link>
          {" · "}
          <Link to="/privacy" className="underline">{el ? "Πολιτική απορρήτου" : "Privacy Policy"}</Link>
        </p>
      </div>
    </div>
  );
}
