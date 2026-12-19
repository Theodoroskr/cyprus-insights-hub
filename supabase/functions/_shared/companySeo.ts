/** Public search facts only; shared by reader, publish-time HTML and crawler renderer. */
export interface CompanySeo {
  company_name: string;
  registration_no?: string | null;
  city?: string | null;
  organisation_status?: string | null;
  activity_description?: string | null;
}

const clean = (value?: string | null) => (value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export function companySeoText(c: CompanySeo): { title: string; description: string } {
  const name = clean(c.company_name);
  const reg = clean(c.registration_no);
  const city = clean(c.city);
  const status = clean(c.organisation_status);
  // Never shorten the legal name or infer a registration-number prefix.
  const title = `${name}${reg && name.length <= 42 ? ` (${reg})` : ""} — Cyprus Company Profile | BusinessHub.cy`;
  const facts = [reg && `Registration: ${reg}.`, status && `Status: ${status}.`, city && `${city}, Cyprus.`].filter(Boolean).join(" ");
  const description = `${name}. ${facts ? `${facts} ` : "Cyprus business directory profile. "}Check company details and available licences and news.`;
  // Long legal names take priority over a generic call to action.
  return { title, description: description.length <= 200 ? description : description.slice(0, 197).replace(/\s+\S*$/, "") + "…" };
}

export function companyStructuredData(c: CompanySeo, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: c.company_name,
    legalName: c.company_name,
    url,
    ...(c.registration_no && { identifier: { "@type": "PropertyValue", propertyID: "Cyprus company registration number", value: c.registration_no } }),
    ...(c.city && { address: { "@type": "PostalAddress", addressLocality: c.city, addressCountry: "CY" } }),
    ...(c.activity_description && { description: c.activity_description }),
  };
}