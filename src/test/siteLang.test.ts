import { describe, expect, it } from "vitest";
import { createElement, type ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { act, renderHook } from "@testing-library/react";
import { pinSiteLang, saveSiteLang, siteLangFromLocation, uiText, useSiteLang } from "@/lib/siteLang";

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

import { defaultLangFromReferrer } from "@/lib/siteLang";
describe("language preference", () => {
  it("a saved choice applies when the address has no ?lang=", () => {
    expect(siteLangFromLocation("/news", "", "bhubnetwork.com", "el")).toBe("el");
    expect(siteLangFromLocation("/greece", "", "bhubnetwork.com", "en")).toBe("en");
    expect(siteLangFromLocation("/news", "?lang=en", "bhubnetwork.com", "el")).toBe("en");
  });
  it("visitors from Facebook get Greek on their first visit", () => {
    expect(defaultLangFromReferrer("https://m.facebook.com/", "", null)).toBe("el");
    expect(defaultLangFromReferrer("https://l.facebook.com/l.php", "?lang=en", null)).toBeNull();
    expect(defaultLangFromReferrer("https://m.facebook.com/", "", "en")).toBeNull();
    expect(defaultLangFromReferrer("https://google.com/", "", null)).toBeNull();
  });
});

describe("language switching", () => {
  it("an explicit choice replaces a page's pinned language", () => {
    localStorage.removeItem("site-lang");
    const wrapper = ({ children }: { children: ReactNode }) => createElement(MemoryRouter, { initialEntries: ["/jobs/preview/example"] }, children);
    const { result, unmount } = renderHook(() => useSiteLang(), { wrapper });
    try {
      act(() => pinSiteLang("/jobs/preview/example", "el"));
      expect(result.current).toBe("el");
      act(() => saveSiteLang("en"));
      expect(result.current).toBe("en");
    } finally {
      unmount();
      act(() => saveSiteLang("en"));
      localStorage.removeItem("site-lang");
    }
  });
});
