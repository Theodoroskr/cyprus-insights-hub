import { describe, expect, it } from "vitest";
import { siteLangFromLocation, uiText } from "@/lib/siteLang";

describe("site language", () => {
  it("?lang=el makes the chrome Greek", () => expect(siteLangFromLocation("/article/x", "?lang=el", "bhubnetwork.com")).toBe("el"));
  it("Cyprus pages default to English", () => expect(siteLangFromLocation("/news", "", "bhubnetwork.com")).toBe("en"));
  it("Greece pages default to Greek unless ?lang=en", () => {
    expect(siteLangFromLocation("/greece", "", "bhubnetwork.com")).toBe("el");
    expect(siteLangFromLocation("/greece", "?lang=en", "bhubnetwork.com")).toBe("en");
  });
  it("translates menu labels, keeps brand names", () => {
    expect(uiText("All news", "el")).toBe("Όλες οι ειδήσεις");
    expect(uiText("FinTechHub.cy", "el")).toBe("FinTechHub.cy");
    expect(uiText("All news", "en")).toBe("All news");
  });
});
