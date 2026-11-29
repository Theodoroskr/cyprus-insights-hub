import { useRef } from "react";
import { Copy, Download, Linkedin, Facebook, MessageCircle, Twitter, Award } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { drawCertificate, linkedInAddToProfile, shareHref, sharedLink, type CertificateInfo, type Network } from "@/lib/certificate";

const NETS: { id: Network; label: string; icon: typeof Linkedin }[] = [
  { id: "linkedin", label: "LinkedIn", icon: Linkedin }, { id: "facebook", label: "Facebook", icon: Facebook },
  { id: "x", label: "X", icon: Twitter }, { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
];

export function CertificateShare({ cert, lang }: { cert: CertificateInfo; lang: "en" | "el" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const el = lang === "el";
  const download = () => {
    const c = ref.current ?? document.createElement("canvas");
    drawCertificate(c, cert, lang);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `businesshub-academy-${cert.code}.png`; a.click();
  };
  const copy = async () => { await navigator.clipboard.writeText(sharedLink(cert, "copy")); toast.success(el ? "Ο σύνδεσμος αντιγράφηκε" : "Link copied"); };
  return (
    <div className="space-y-3" data-testid="certificate-share">
      <p className="font-semibold">{el ? "Μοιραστείτε το επίτευγμά σας" : "Share your achievement"}</p>
      <div className="flex flex-wrap gap-2">
        {NETS.map((n) => <Button key={n.id} asChild variant="outline" size="sm"><a href={shareHref(n.id, cert)} target="_blank" rel="noopener noreferrer"><n.icon className="h-4 w-4 mr-1.5" aria-hidden />{n.label}</a></Button>)}
        <Button variant="outline" size="sm" onClick={copy}><Copy className="h-4 w-4 mr-1.5" aria-hidden />{el ? "Αντιγραφή συνδέσμου" : "Copy link"}</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm"><a href={linkedInAddToProfile(cert)} target="_blank" rel="noopener noreferrer"><Award className="h-4 w-4 mr-1.5" aria-hidden />{el ? "Προσθήκη στο προφίλ LinkedIn" : "Add to LinkedIn profile"}</a></Button>
        <Button variant="secondary" size="sm" onClick={download}><Download className="h-4 w-4 mr-1.5" aria-hidden />{el ? "Λήψη εικόνας" : "Download as image"}</Button>
      </div>
      <canvas ref={ref} className="hidden" aria-hidden />
    </div>
  );
}
