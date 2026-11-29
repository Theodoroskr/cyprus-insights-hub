import { describe, it, expect } from "vitest";
import { missingForPublish, PUBLISH_REQUIRED } from "@/lib/barometer";

const full = Object.fromEntries(PUBLISH_REQUIRED.map((k) => [k, k === "responses" ? 120 : "x"]));
const q = { question_en: "Q", question_el: "Ε", answers: [{}], is_public_chart: true };

describe("barometer publish rules", () => {
  it("blocks a draft with blank results", () => {
    expect(missingForPublish({ title_en: "x" }, [])).toContain("responses");
  });
  it("requires verified results", () => {
    expect(missingForPublish(full, [q])).toEqual(["results_verified"]);
  });
  it("requires exactly one public chart", () => {
    expect(missingForPublish({ ...full, results_verified: true }, [q, q])).toEqual(["one public chart"]);
  });
  it("allows a complete verified survey", () => {
    expect(missingForPublish({ ...full, results_verified: true }, [q])).toEqual([]);
  });
});
