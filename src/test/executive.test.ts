import { sectionHead, buildPageHtml } from "@/lib/pageHeads";
import { describe, it, expect } from "vitest";
import { executiveRoles, executiveRole, executivePath, executiveCandidateFilter, executiveMarket } from "@/lib/executive";
const roles = (title: string, summary = "") => executiveRoles({ title, summary }).map(r => r.slug);
describe("executive reading rules", () => {
  it("matches finance decisions", () => expect(roles("CFOs expect to raise prices as inflation sticks")).toContain("cfo"));
  it("matches compliance decisions", () => expect(roles("AMLA issues sanctions guidance")).toContain("mlro"));
  it("matches technology decisions", () => expect(roles("Companies build smaller custom AI")).toContain("cio-cto"));
  it("matches marketing decisions", () => expect(roles("AI spurs advertising growth")).toContain("cmo"));
  it("matches founders and strategy", () => expect(roles("Startup raises new funding round")).toContain("ceo"));
  it("uses the summary too", () => expect(roles("New outlook", "Consumer spending drives retail growth")).toContain("cmo"));
  it("does not treat airline as AI", () => expect(roles("Airline expands its summer schedule")).not.toContain("cio-cto"));
  it("does not invent roles", () => expect(roles("Village opens a new walking trail")).toEqual([]));
  it("rejects unknown roles", () => expect(executiveRole("invalid")).toBeUndefined());
  it("links to the same role queried", () => { const r = executiveRole("cmo")!; expect(executivePath(r.slug)).toBe("/executive/cmo"); expect(executiveCandidateFilter(r)).toContain("title.ilike.%marketing%"); expect(executiveCandidateFilter(r)).not.toContain("%sanction%"); });
});

describe("executive markets", () => {
  it("keeps ECB stories international even in the Cyprus edition", () => expect(executiveMarket({ title: "ECB holds rates", edition: ["cy"] })).toBe("intl"));
  it("identifies Cyprus stories", () => expect(executiveMarket({ title: "Cyprus inflation slows", edition: ["cy"] })).toBe("cy"));
  it("uses Greece ownership first", () => expect(executiveMarket({ title: "Bank funds Cyprus expansion", edition: ["cy", "gr"] })).toBe("gr"));
});

it("gives every executive role a crawlable self-canonical preview", () => {
  const html = buildPageHtml('<html><head><title>Site</title></head><body><div id="root"></div></body></html>', sectionHead("/executive/cmo")!);
  expect(html).toContain('href="https://bhubnetwork.com/executive/cmo"');
  expect(html).toContain('CMO News &amp; Intelligence');
  expect(sectionHead("/executive/unknown")).toBeNull();
});
