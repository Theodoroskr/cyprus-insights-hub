import { describe, expect, it } from "vitest";
import { emptyJob, jobApplicationEmail, jobProblems, validJobApplication } from "@/lib/jobs";

const subject = "Business Development Manager, Greece | Risk & Compliance Solutions";
const url = `mailto:hr@infocreditgroup.com?subject=${encodeURIComponent(subject)}`;

describe("email job applications", () => {
  it("preserves the supplied recipient and encoded subject", () => {
    expect(jobApplicationEmail(url)).toEqual({ email: "hr@infocreditgroup.com", subject, url });
    expect(validJobApplication(url)).toBe(true);
  });
  it("refuses hidden recipients, injected headers, and unsafe schemes", () => {
    for (const bad of [url + "&bcc=other@example.com", "mailto:hr@example.com,other@example.com?subject=Job", "mailto:hr@example.com?subject=Job%0D%0ABcc%3Aother", "mailto:hr@example.com?subject=%FF", "javascript:alert(1)"])
      expect(validJobApplication(bad)).toBe(false);
  });
  it("allows unconfirmed job facts to remain blank", () => {
    const form = { ...emptyJob("en"), title: subject, category: "business-development-sales", description: "A description of the business development role in Greece." , responsibilities: "Build and manage a sales pipeline", requirements: "Experience in consultative B2B sales", apply_url: url };
    expect(jobProblems("gr", form, "hr@infocreditgroup.com")).toEqual([]);
    expect(jobProblems("gr", { ...form, work_arrangement: "invalid" }, "hr@infocreditgroup.com")).toEqual(["work_arrangement"]);
  });
});