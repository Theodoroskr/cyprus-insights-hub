import { describe, it, expect } from "vitest";
import { storyCountries, flagArt, storyFlagArt } from "@/lib/storyFlags";
import { storyImage } from "@/lib/fallbackImage";

describe("story flags", () => {
  it("one country", () => expect(storyCountries("IMF concludes consultation with Timor-Leste")).toEqual(["TL"]));
  it("two countries", () => expect(storyCountries("Armenia – Cyprus: from business opportunities to joint action").sort()).toEqual(["AM", "CY"]));
  it("three countries gives no flags", () => expect(storyFlagArt("Cyprus, Greece and Israel sign energy deal")).toBeNull());
  it("Greek names", () => expect(storyCountries("Συμφωνία Κύπρου και Ελλάδας").sort()).toEqual(["CY", "GR"]));
  it("summary used only when the headline names none", () => {
    expect(storyCountries("New tax rules", "Germany changes VAT")).toEqual(["DE"]);
    expect(storyCountries("Greece tax rules", "Germany changes VAT")).toEqual(["GR"]);
  });
  it("no country, no flags", () => expect(flagArt(storyCountries("Bank raises rates"))).toBeNull());
  it("a story's own photo is kept", () => expect(storyImage("https://x.com/photo.jpg", "business", "a", null, "Cyprus and Greece")).toBe("https://x.com/photo.jpg"));
  it("no photo gets flags", () => expect(storyImage(null, "business", "a", null, "Cyprus and Greece")).toMatch(/^data:image\/svg/));
});

import { storyCountries as order } from "@/lib/storyFlags";
describe("flag order", () => {
  it("follows the headline order", () => {
    expect(order("Armenia – Cyprus From Business Opportunities to Joint Action")).toEqual(["AM", "CY"]);
    expect(order("Cyprus and Greece sign energy deal")).toEqual(["CY", "GR"]);
  });
});
