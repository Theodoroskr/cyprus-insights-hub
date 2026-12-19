import { describe, expect, it } from "vitest";
import { companySeoText, companyStructuredData } from "../../supabase/functions/_shared/companySeo";
import { buildPageHtml, companyHead } from "@/lib/pageHeads";

describe("company search facts", () => {
  it("keeps a long legal name intact and moves registration to the description", () => {
    const company_name = "Chrysostomides Advocates & Legal Consultants";
    const seo = companySeoText({ company_name, registration_no: "12345" });
    expect(seo.title).toBe(`${company_name} — Cyprus Company Profile | BusinessHub.cy`);
    expect(seo.description).toContain("Registration: 12345.");
  });
  it("does not invent status, city, registration prefixes or official verification", () => {
    const seo = companySeoText({ company_name: "TEST LTD", registration_no: "351726" });
    expect(seo.title).toContain("(351726)");
    expect(seo.title).not.toContain("HE");
    expect(seo.description).not.toMatch(/Active|Official|verified|Status:|undefined|null/);
  });
  it("uses the same complete title and description in static HTML without duplicate branding", () => {
    const c = { company_name: "MEXEM LTD", slug: "mexem-ltd-limassol", registration_no: "351726", city: "Limassol", organisation_status: "Active" };
    const seo = companySeoText(c);
    const html = buildPageHtml("<html><head><title>Site</title></head></html>", companyHead(c));
    expect(html).toContain(`<title>${seo.title}</title>`);
    expect(html).toContain(`content="${seo.description}"`);
    expect(html).toContain('href="https://bhubnetwork.com/directory/company/mexem-ltd-limassol"');
    expect(html).toContain('"legalName":"MEXEM LTD"');
    expect(html).toContain('"propertyID":"Cyprus company registration number"');
  });
  it("uses a registration identifier, not a tax ID, and never exports premium facts", () => {
    const c = { company_name: "TEST LTD", registration_no: "12345", city: "Nicosia", address: "Private street", registration_date: "2000-01-01" };
    const ld = companyStructuredData(c, "https://bhubnetwork.com/directory/company/test");
    expect(ld.legalName).toBe("TEST LTD");
    expect(ld.identifier?.value).toBe("12345");
    expect(ld.address).toEqual({ "@type": "PostalAddress", addressLocality: "Nicosia", addressCountry: "CY" });
    expect(ld).not.toHaveProperty("taxID");
    expect(JSON.stringify(ld)).not.toMatch(/Private street|2000-01-01/);
  });
});