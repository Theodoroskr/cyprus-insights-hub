import { describe, it, expect } from "vitest";
import { articleQualityProblem } from "../../supabase/functions/_shared/articleQuality";

describe("articleQualityProblem", () => {
  it("flags repeated question marks", () => {
    expect(articleQualityProblem("Title", "The ????? minister said")).toMatch(/question marks/);
  });
  it("flags form-field text", () => {
    expect(articleQualityProblem("Body\n\nName\\*\n\nSurname\\*\n\nEmail\\*\n")).toMatch(/form/);
    expect(articleQualityProblem("Pick ArubaAfghanistanAngola")).toMatch(/form/);
  });
  it("passes a normal story with a single question", () => {
    expect(articleQualityProblem("Will rates fall?", "The bank asked: what next? Analysts expect a cut. Contact name: John.")).toBeNull();
  });
});
