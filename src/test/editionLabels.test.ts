import { describe, expect, it } from "vitest";
import { editionExtras, mostReadJsonLd } from "@/lib/editionLabels";

describe("edition labels", () => {
  it("names CySEC and the Central Bank on the Cyprus edition", () => {
    expect(editionExtras("cy", false).pillarA).toMatch(/CySEC.*Central Bank/);
    expect(editionExtras("cy", true).pillarA).toMatch(/ΕΚΚ.*Κεντρική Τράπεζα/);
  });
  it("leaves no Most Read list when there are no stories", () => {
    expect(mostReadJsonLd([], "x")).toBeUndefined();
  });
});
