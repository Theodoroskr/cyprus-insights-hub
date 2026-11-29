import { describe, expect, it } from "vitest";
import { baselLevel, cpiLevel, euLevel, fatfLevel, overallLevel, sanctionsLevel, slugify } from "@/lib/countryRisk";

describe("country risk bands", () => {
  it("FATF: call for action high, grey list medium, not listed low", () => {
    expect(fatfLevel("countermeasures", true)).toBe("high");
    expect(fatfLevel("enhanced_due_diligence", true)).toBe("high");
    expect(fatfLevel("increased_monitoring", true)).toBe("medium");
    expect(fatfLevel(null, true)).toBe("low");
    expect(fatfLevel(null, false)).toBe("unknown");
  });
  it("EU list and sanctions", () => {
    expect(euLevel(true)).toBe("high");
    expect(euLevel(false)).toBe("low");
    expect(euLevel(null)).toBe("unknown");
    expect(sanctionsLevel("comprehensive")).toBe("high");
    expect(sanctionsLevel("targeted")).toBe("medium");
    expect(sanctionsLevel("none")).toBe("low");
  });
  it("Basel 5.40 is medium, CPI 35 is high", () => {
    expect(baselLevel(5.4)).toBe("medium");
    expect(baselLevel(4.99)).toBe("low");
    expect(baselLevel(6.5)).toBe("high");
    expect(cpiLevel(35)).toBe("high");
    expect(cpiLevel(53)).toBe("medium");
    expect(cpiLevel(60)).toBe("low");
    expect(baselLevel(null)).toBe("unknown");
  });
  it("overall takes the highest known band", () => {
    expect(overallLevel(["low", "unknown", "medium"])).toBe("medium");
    expect(overallLevel(["unknown"])).toBe("unknown");
  });
  it("slugs", () => {
    expect(slugify("Cote d'Ivoire")).toBe("cote-divoire");
    expect(slugify("Bosnia and Herzegovina")).toBe("bosnia-and-herzegovina");
  });
});
