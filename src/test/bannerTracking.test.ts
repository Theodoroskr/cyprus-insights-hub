import { describe, it, expect, vi, afterEach } from "vitest";
import { bannerVisitor, trackBanner } from "@/lib/bannerTracking";
import { clientAddress, visitorHash } from "../../supabase/functions/banner-track/visitor";

afterEach(() => vi.unstubAllGlobals());
describe("banner visitor counting", () => {
  it("keeps one visitor id for repeated views and clicks in a tab", async () => {
    sessionStorage.setItem("bh_viewer", "existing_visitor_123");
    localStorage.setItem("cookie_consent", "all");
    expect(bannerVisitor()).toBe("existing_visitor_123");
    const fetcher = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetcher);
    await trackBanner("787fefef-0eb2-4574-b134-b5fb0f0fdf98", "click");
    expect(fetcher.mock.calls[0][0]).toContain("/functions/v1/banner-track");
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual({ id: "787fefef-0eb2-4574-b134-b5fb0f0fdf98", kind: "click", visitor: "existing_visitor_123" });
    expect(fetcher.mock.calls[0][1].keepalive).toBe(true);
  });
  it("ignores spoofed proxy headers and refuses a missing real address", () => {
    expect(clientAddress(new Headers({ "x-forwarded-for": "192.0.2.1" }))).toBeNull();
    expect(clientAddress(new Headers({ "sb-forwarded-for": "192.0.2.8", "x-forwarded-for": "192.0.2.1" }))).toBe("192.0.2.8");
    expect(clientAddress(new Headers({ "sb-forwarded-for": "unknown" }))).toBeNull();
    expect(clientAddress(new Headers({ "sb-forwarded-for": "999.0.2.8" }))).toBeNull();
    expect(clientAddress(new Headers({ "sb-forwarded-for": "2001:0db8::1" }))).toBe("2001:db8::1");
  });
  it("distinguishes visits sharing an address and rotates hashes daily", async () => {
    const h = (visitor: string, ip = "192.0.2.8", day = "2027-01-01") => visitorHash("test-secret", ip, "browser", visitor, day);
    const first = await h("visitor-one");
    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(await h("visitor-one")).toBe(first);
    expect(await h("visitor-two")).not.toBe(first);
    expect(await h("visitor-one", "192.0.2.9")).not.toBe(first);
    expect(await h("visitor-one", "192.0.2.8", "2027-01-02")).not.toBe(first);
  });
  it("does not send banner identifiers without advertising consent", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    for (const choice of ["essential", "analytics", ""]) {
      localStorage.setItem("cookie_consent", choice);
      await trackBanner("787fefef-0eb2-4574-b134-b5fb0f0fdf98", "click");
    }
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("honours global privacy control even with advertising consent", async () => {
    localStorage.setItem("cookie_consent", "all");
    vi.stubGlobal("navigator", { globalPrivacyControl: true });
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await trackBanner("787fefef-0eb2-4574-b134-b5fb0f0fdf98", "impression");
    expect(fetcher).not.toHaveBeenCalled();
  });
});