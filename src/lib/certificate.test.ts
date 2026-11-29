import { describe, expect, it } from "vitest";
import { linkedInAddToProfile, shareHref, sharedLink } from "./certificate";

const cert = { code: "BHA-ABCDEF12", programme_slug: "aml-compliance-basics", title_en: "AML Compliance Basics", issued_at: "2026-11-29T10:00:00Z" };

describe("certificate sharing", () => {
  it("tags every shared link with the network for tracking", () => {
    expect(sharedLink(cert, "linkedin")).toContain("utm_source=linkedin&utm_medium=social&utm_campaign=academy-certificate");
    expect(sharedLink(cert, "copy")).toContain("/financial-literacy/academy/certificate/BHA-ABCDEF12?utm_source=copy");
  });
  it("social buttons share the preview link that carries the certificate number", () => {
    const fb = decodeURIComponent(shareHref("facebook", cert));
    expect(fb).toContain("/financial-literacy/academy/certificate/share/aml-compliance-basics?code=BHA-ABCDEF12");
    expect(decodeURIComponent(shareHref("x", cert))).toContain('I completed "AML Compliance Basics"');
  });
  it("LinkedIn add-to-profile fills the certification fields", () => {
    const u = new URL(linkedInAddToProfile(cert));
    expect(u.searchParams.get("organizationName")).toBe("BusinessHub Academy");
    expect(u.searchParams.get("issueYear")).toBe("2026");
    expect(u.searchParams.get("issueMonth")).toBe("11");
    expect(u.searchParams.get("certId")).toBe("BHA-ABCDEF12");
  });
});
