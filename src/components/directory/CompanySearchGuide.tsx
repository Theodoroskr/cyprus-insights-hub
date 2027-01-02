import { Link } from "react-router-dom";
import { ExternalLink, Search, ShieldCheck, FileText, HelpCircle } from "lucide-react";

const REGISTRAR_SEARCH_URL = "https://efiling.drcor.mcit.gov.cy/DrcorPublic/SearchForm.aspx";
const REGISTRAR_SITE_URL = "https://www.companies.gov.cy/en/";
const REGISTRAR_GUIDANCE_URL = "https://www.companies.gov.cy/en/21-eservices/esearch-in-business-entity-s-registry";
const CY_LOGIN_URL = "https://cge.cyprus.gov.cy/cyloginregistration/register";

/** "How to search Cyprus companies" guide shown on the directory landing page. */
export function CompanySearchGuide({ totalCompanies }: { totalCompanies: number }) {
  const total = totalCompanies > 0 ? `${(Math.floor(totalCompanies / 1000) * 1000).toLocaleString()}+` : "200,000+";
  const steps = [
    {
      Icon: Search,
      title: "1. Search the directory for free",
      body: (
        <>
          Type a company name, a trading or former name, or a registration number (for example <strong>HE 6771</strong>) in
          the search box above. We list {total} Cyprus companies. Compare the legal name and registration number to distinguish
          similar company or trading names. Review the available organisation status, activity and city on the profile.
        </>
      ),
    },
    {
      Icon: ShieldCheck,
      title: "2. Check licences",
      body: (
        <>
          Profiles show licences from CySEC and the Central Bank of Cyprus, taken from their official registers. To see
          every firm with a current CySEC licence in one place, open the{" "}
          <Link to="/directory/cysec-licensed-firms" className="text-secondary font-medium hover:underline">CySEC-licensed firms list</Link>.
          To narrow the directory to banks, e-money and payment institutions, use the "CBC Supervised" filter.
          Company registration and regulatory authorisation are separate checks; neither is a credit assessment.
        </>
      ),
    },
    {
      Icon: FileText,
      title: "3. Get official documents from the Registrar of Companies",
      body: (
        <>
          For official records, such as directors, shareholders, registered office, charges and filed documents, use the
          Department of Registrar of Companies and Intellectual Property. Searching its{" "}
          <a href={REGISTRAR_SEARCH_URL} target="_blank" rel="noopener noreferrer" className="text-secondary font-medium hover:underline">online register</a>{" "}
          by name or number is free. To open a company's full file ("Study File") you need a{" "}
          <a href={CY_LOGIN_URL} target="_blank" rel="noopener noreferrer" className="text-secondary font-medium hover:underline">Government e-Services (CY Login) account</a>{" "}
          and pay a fee for each company, by card. Check the current fee on the Registrar's site.
        </>
      ),
    },
  ];

  const faqs = [
    {
      q: "What does the HE in a Cyprus registration number mean?",
      a: "Limited companies registered in Cyprus get a number with the prefix HE (ΗΕ in Greek), for example HE 6771. You can search our directory with or without the prefix.",
    },
    {
      q: "What does \"Reminder Letter Sent\" mean on a company's status?",
      a: "It means the Registrar has written to the company, usually about overdue filings. This can be an early step towards striking the company off the register. Only the company's official file at the Registrar shows the details.",
    },
    {
      q: "Is BusinessHub.cy the official register?",
      a: "No. BusinessHub.cy is an independent directory that makes Cyprus companies easier to find and links them to licences and news. For legal purposes, such as due diligence or court filings, rely on the Registrar of Companies' own records.",
    },
    {
      q: "Can I find who owns a Cyprus company?",
      a: (
        <>
          Shareholders and directors are part of a company's official file at the Registrar of Companies. Beneficial owners are recorded in a{" "}
          <Link to="/article/b1f1e2e0-34f6-4b21-a4ec-07393f2e369a/cyprus-ubo-register-access-filing-and-beneficial-owner-checks" className="text-secondary font-medium hover:underline">
            separate Cyprus UBO register
          </Link>{" "}
          run by the Registrar, and access to it is restricted to obliged entities and competent authorities.
        </>
      ),
    },
  ];

  return (
    <section aria-labelledby="company-search-guide" className="mt-14 border-t border-border pt-10">
      <h2 id="company-search-guide" className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-3">
        How to search for a company in Cyprus
      </h2>
      <p className="text-muted-foreground max-w-3xl mb-8 leading-relaxed">
        Start with a Cyprus company search by name or registration number, compare the legal identity and review any
        available licences. Confirm the current record with the Registrar before making a business decision.
      </p>
      <p className="text-sm text-muted-foreground mb-8 max-w-3xl">
        The Registrar’s official guidance confirms that its eSearch accepts a business name or registration number and provides basic entity information free of charge. {" "}
        <a href={REGISTRAR_GUIDANCE_URL} target="_blank" rel="noopener noreferrer" className="text-secondary underline underline-offset-4">Read the official company-search guidance</a>.
      </p>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {steps.map(({ Icon, title, body }) => (
          <div key={title} className="rounded-xl border border-border bg-card p-5">
            <Icon className="h-6 w-6 text-secondary mb-3" />
            <h3 className="font-serif font-bold text-lg text-foreground mb-2">{title}</h3>
            <p className="text-sm text-foreground/85 leading-relaxed">{body}</p>
          </div>
        ))}
      </div>

      <div className="mb-10 max-w-4xl">
        <h2 className="text-xl font-serif font-bold text-foreground mb-3">Company search not finding a match?</h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground leading-relaxed">
          <li>Try a distinctive part of the legal name rather than the full name. A brand or trading name may differ from the registered company name.</li>
          <li>If you have the registration number, search that instead. Compare the number on the result with the document you are checking.</li>
          <li>Use district and sector pages to explore companies when you do not yet have a name. These lists are for discovery, not proof of authorisation.</li>
          <li>No match does not establish that a company is unregistered. Check the Registrar’s online search for its current official record.</li>
        </ul>
      </div>

      <div className="rounded-xl border border-border bg-muted/40 p-5 mb-12 max-w-4xl">
        <h2 className="text-xl font-serif font-bold text-foreground mb-2">What this directory covers, and its limits</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground/85 leading-relaxed">
          <li>Company names, registration numbers, status and dates come from the Registrar of Companies' published open data; activity codes come from the CYSTAT Business Register.</li>
          <li>Licence badges come only from the official CySEC and Central Bank of Cyprus registers, and are checked again on each import.</li>
          <li>Records can lag the official register by days or weeks, so a recent name or status change may not show yet.</li>
          <li>We do not show directors, shareholders or beneficial owners. For those, and for certificates, use the Registrar's official file or the document links on each company page.</li>
        </ul>
        <a href="#directory-search" className="inline-flex items-center gap-1.5 mt-4 text-sm text-secondary font-medium hover:underline">
          <Search className="h-4 w-4" /> Search the directory now
        </a>
      </div>

      <h2 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-4 flex items-center gap-2">
        <HelpCircle className="h-5 w-5 text-secondary" /> Common questions
      </h2>
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 mb-8">
        {faqs.map((f) => (
          <div key={f.q}>
            <h3 className="font-semibold text-foreground mb-1.5">{f.q}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <a href={REGISTRAR_SITE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-secondary font-medium hover:underline">
          Registrar of Companies (official site) <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <a href={REGISTRAR_SEARCH_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-secondary font-medium hover:underline">
          Registrar online search <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="mt-8 border-t border-border pt-6">
        <h2 className="text-lg font-serif font-bold text-foreground mb-3">Related Cyprus business &amp; compliance guides</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link to="/article/b1f1e2e0-34f6-4b21-a4ec-07393f2e369a/cyprus-ubo-register-access-filing-and-beneficial-owner-checks" className="text-secondary font-medium hover:underline">
            Cyprus UBO Register: access &amp; filing rules
          </Link>
          <Link to="/resources/cyprus-vat-registration" className="text-secondary font-medium hover:underline">
            Cyprus VAT registration guide
          </Link>
          <Link to="/resources/register-company-cyprus" className="text-secondary font-medium hover:underline">
            How to register a company in Cyprus
          </Link>
          <Link to="/resources/aml-compliance-checklist-small-business" className="text-secondary font-medium hover:underline">
            AML compliance checklist
          </Link>
        </div>
      </div>
    </section>
  );
}
