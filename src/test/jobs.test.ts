import { describe, expect, it } from "vitest";
import { emptyJob, jobPostingJsonLd, jobProblems, jobState, jobsHref, localizeJob, nextStep, openCredits, waitsForEditor, weeklyBrief, type JobDetail } from "@/lib/jobs";
import { grHostToAppPath } from "@/lib/edition";

const now = new Date("2027-01-02T12:00:00Z");
const good = { ...emptyJob("en"), title: "AML Officer", category: "aml-compliance", location: "nicosia", work_arrangement: "hybrid", employment_type: "full_time", experience_level: "mid",
  description: "x".repeat(60), responsibilities: "Monitor alerts", requirements: "Two years of AML work", apply_url: "https://careers.example.com/aml?id=1" };
const problems = (p: object, contact = "hr@example.com") => jobProblems("cy", { ...good, ...p }, contact, now);

describe("what a vacancy needs before review", () => {
  it("accepts a complete vacancy", () => expect(problems({})).toEqual([]));
  it("needs candidate location for remote roles only", () => {
    expect(problems({ work_arrangement: "remote" })).toEqual(["remote_eligibility"]);
    expect(problems({ work_arrangement: "remote", remote_eligibility: "Any EU country" })).toEqual([]);
  });
  it("refuses application addresses that are not public https pages", () => {
    for (const apply_url of ["http://example.com", "javascript:alert(1)", "https://localhost/x", "https://u:p@example.com/", "https://10.0.0.1/"]) expect(problems({ apply_url })).toEqual(["apply_url"]);
  });
  it("refuses a salary minimum above the maximum", () => expect(problems({ salary_min: "3000", salary_max: "2000" })).toEqual(["salary"]));
  it("refuses a past deadline and a missing private contact", () => {
    expect(problems({ deadline: "2027-01-01" })).toEqual(["deadline"]);
    expect(problems({ deadline: "2027-01-02" })).toEqual([]);
    expect(problems({}, "")).toEqual(["contact"]);
  });
});

it("a live vacancy counts as expired from its end time", () => {
  expect(jobState({ status: "published", expires_at: "2027-01-02T12:00:00Z" }, now)).toBe("expired");
  expect(jobState({ status: "published", expires_at: "2027-01-02T12:00:01Z" }, now)).toBe("published");
  expect(jobState({ status: "closed", expires_at: "2027-02-01T00:00:00Z" }, now)).toBe("closed");
});

it("the weekly brief lists only that country's live vacancies from the last seven days", () => {
  const j = (o: object) => ({ slug: "s", edition: "cy", title: "T", company: "C", place: "Nicosia", status: "published", published_at: "2027-01-01T09:00:00Z", expires_at: "2027-01-31T09:00:00Z", ...o });
  const text = weeklyBrief("cy", [j({ slug: "a", title: "Keep" }), j({ edition: "gr", title: "Greek" }), j({ status: "closed", title: "Closed" }), j({ expires_at: "2027-01-02T00:00:00Z", title: "Expired" }), j({ published_at: "2026-12-20T09:00:00Z", title: "Old" })], now);
  expect(text).toContain("Cyprus Jobs Brief");
  expect(text).toContain("1. Keep\nC · Nicosia\nhttps://bhubnetwork.com/jobs/a");
  for (const no of ["Greek", "Closed", "Expired", "Old"]) expect(text).not.toContain(no);
  expect(weeklyBrief("gr", [j({ edition: "gr", slug: "b" })], now)).toContain("Θέσεις εργασίας στην Ελλάδα");
});

it("gives Google job data only for a live public vacancy, without invented details", () => {
  const d = { title: "T", description: "a <b>", responsibilities: "r", requirements: "q", benefits: null, company: "C", company_website: null, edition: "gr", work_arrangement: "onsite", employment_type: "full_time", status: "published", public: true,
    published_at: "2027-01-01T09:00:00Z", expires_at: "2027-01-31T09:00:00Z", salary_min: null, salary_max: null } as unknown as JobDetail;
  const ld = jobPostingJsonLd(d, "Athens", null)!;
  expect(ld.description).toContain("a &lt;b&gt;");
  expect(ld).not.toHaveProperty("baseSalary");
  for (const bad of [{ status: "closed" }, { status: "expired" }, { public: false }]) expect(jobPostingJsonLd({ ...d, ...bad }, "Athens", null)).toBeUndefined();
});

it("says who acts next, and keeps each country at its own address", () => {
  expect(nextStep("changes_requested", null, "en")).toMatch(/^Employer/);
  expect(nextStep("published", "pending_review", "en")).toMatch(/approved text/);
  expect([jobsHref("cy", undefined, false), jobsHref("gr", "x", false), jobsHref("gr", "x", true)]).toEqual(["/jobs", "/greece/jobs/x", "/jobs/x"]);
  expect([grHostToAppPath("/jobs/x"), grHostToAppPath("/jobs/employer")]).toEqual(["/greece/jobs/x", "/jobs/employer"]);
});

describe("one listing in two languages", () => {
  const tr = { title_tr: "Υπεύθυνος AML", description_tr: "ψ".repeat(60), responsibilities_tr: "Έλεγχος ειδοποιήσεων", requirements_tr: "Διετής εμπειρία σε AML" };
  it("accepts a full translation and refuses half of one", () => {
    expect(problems(tr)).toEqual([]);
    expect(problems({ title_tr: tr.title_tr })).toEqual(["translation"]);
    expect(problems({ ...tr, summary: "Short summary" })).toEqual(["translation"]);
  });
  it("shows the reader's language, or the original when there is only one", () => {
    const job = { language: "en", title: "AML Officer", benefits: null, ...tr, benefits_tr: null };
    expect(localizeJob(job, "el")).toMatchObject({ language: "el", title: tr.title_tr, description: tr.description_tr });
    expect(localizeJob(job, "en").title).toBe("AML Officer");
    expect(localizeJob({ ...job, title_tr: null }, "el").title).toBe("AML Officer");
  });
});

it("editors see drafts they entered, but not an employer's unfinished draft", () => {
  const d = { status: "draft", expires_at: null, revision_status: null };
  expect(waitsForEditor({ ...d, staff_entered: true })).toBe(true);
  expect(waitsForEditor({ ...d, staff_entered: false })).toBe(false);
});

it("counts unused listings per employer and country", () => {
  const c = { id: "a", employer_id: "e", edition: "cy", featured: false, expires_at: null, quantity: 3 };
  expect(openCredits([c], [{ credit_id: "a" }], "e", "cy", now)).toBe(2);
  expect(openCredits([c], [], "e", "gr", now)).toBe(0);
});
