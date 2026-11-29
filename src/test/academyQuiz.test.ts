import { describe, it, expect } from "vitest";
import { gradeQuiz, QUIZ_SEED } from "@/lib/academyQuiz";
import { ACADEMY_SEED } from "@/lib/academySeed";

describe("certificate quiz", () => {
  it("passes only when all answers are right", () => {
    expect(gradeQuiz([0, 1, 2], [0, 1, 2])).toEqual({ passed: true, wrong: [] });
  });
  it("any wrong answer fails and is listed", () => {
    expect(gradeQuiz([0, 1, 2], [0, 2, 2])).toEqual({ passed: false, wrong: [1] });
    expect(gradeQuiz([0, 1, 2], [0, 1])).toEqual({ passed: false, wrong: [2] });
  });
  it("every programme has exactly 3 valid questions linked to its own lessons", () => {
    for (const p of ACADEMY_SEED) {
      const qs = QUIZ_SEED[p.slug];
      expect(qs?.length, p.slug).toBe(3);
      for (const q of qs) {
        expect(q.opts_en.length).toBe(q.opts_el.length);
        expect(q.correct).toBeLessThan(q.opts_en.length);
        expect(p.lessons.some((l) => l.slug === q.lesson), q.lesson).toBe(true);
      }
    }
  });
});
