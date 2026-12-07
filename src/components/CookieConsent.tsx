import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";
import { useSiteLang } from "@/lib/siteLang";

export function CookieConsent() {
  const el = useSiteLang() === "el";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = (level: "all" | "essential") => {
    localStorage.setItem("cookie_consent", level);
    setVisible(false);
    // Dispatch event so analytics scripts can react
    window.dispatchEvent(new CustomEvent("cookie_consent_change", { detail: { level } }));
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 left-0 right-0 z-[60] p-4 md:p-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="container mx-auto max-w-4xl">
        <div className="bg-card border border-border rounded-xl shadow-2xl p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center gap-4">
          <Cookie className="h-8 w-8 text-secondary shrink-0 hidden md:block" />
          <div className="flex-1">
            <p className="text-sm text-foreground font-medium mb-1">{el ? "Χρησιμοποιούμε cookies για να βελτιώσουμε την εμπειρία σας" : "We use cookies to enhance your experience"}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {el ? "Χρησιμοποιούμε cookies και παρόμοιες τεχνολογίες για την προσαρμογή περιεχομένου, την ανάλυση της επισκεψιμότητας και τη βελτίωση των υπηρεσιών μας. Διαβάστε την " : "We use cookies and similar technologies to personalise content, analyse traffic, and improve our services. Read our "}
              <Link to="/cookies" className="text-secondary hover:underline">{el ? "Πολιτική cookies" : "Cookie Policy"}</Link>
              {el ? " και την " : " and "}
              <Link to="/privacy" className="text-secondary hover:underline">{el ? "Πολιτική απορρήτου" : "Privacy Policy"}</Link>
              {el ? " για περισσότερες λεπτομέρειες." : " for more details."}
            </p>
          </div>
          <div className="flex gap-2 shrink-0 w-full md:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => accept("essential")}
              className="flex-1 md:flex-none text-xs"
            >
              {el ? "Μόνο τα απαραίτητα" : "Essential Only"}
            </Button>
            <Button
              size="sm"
              onClick={() => accept("all")}
              className="flex-1 md:flex-none text-xs bg-secondary text-secondary-foreground hover:bg-secondary/90"
            >
              {el ? "Αποδοχή όλων" : "Accept All"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
