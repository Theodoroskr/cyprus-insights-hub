import { Button } from "@/components/ui/button";
import { jobApplicationEmail, type Lang } from "@/lib/jobs";

/** Application email is deliberately public; it is not the private editor contact. */
export function JobEmailApplication({ url, lang, onClick }: { url: string; lang: Lang; onClick?: () => void }) {
  const application = jobApplicationEmail(url);
  if (!application) return null;
  return <div className="space-y-2">
    <Button asChild className="h-auto min-h-11 whitespace-normal"><a href={application.url} onClick={onClick}>{lang === "el" ? "Αίτηση μέσω email" : "Apply by email"}</a></Button>
    <a className="block text-sm underline break-all" href={application.url} onClick={onClick}>{application.email}</a>
  </div>;
}