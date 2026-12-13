import { describe, expect, it } from "vitest";
import { directorySector, sectorNacePattern, sectorPage, sectorSearchPattern } from "@/lib/directorySectors";

describe("directory sector rules", () => {
  it("keeps financial-services results within the existing NACE 64 division", () => {
    expect(sectorNacePattern(directorySector("financial-services")!)).toBe("64%");
  });
  it("keeps legal/accounting results within the existing NACE 69 division", () => {
    expect(sectorNacePattern(directorySector("legal-accounting")!)).toBe("69%");
  });
  it("rejects unknown sectors rather than showing an unfiltered company list", () => {
    expect(directorySector("made-up-sector")).toBeUndefined();
    expect(directorySector(undefined)).toBeUndefined();
  });
  it("keeps company-name punctuation while escaping search wildcards", () => {
    expect(sectorSearchPattern(" (ECS) EVERGREEN CAPITAL STRATEGIES LTD ")).toBe("%(ECS) EVERGREEN CAPITAL STRATEGIES LTD%");
    expect(sectorSearchPattern("50%_PARTNERS")).toBe("%50\\%\\_PARTNERS%");
  });
  it("uses positive whole-number result pages only", () => {
    for (const value of [null, "-1", "0", "2.4", "abc", "Infinity"]) expect(sectorPage(value)).toBe(1);
    expect(sectorPage("2")).toBe(2);
  });
});
