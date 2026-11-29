# Quick quiz before the certificate

## What learners will see
When every lesson in a programme is ticked, "Get your certificate" opens a short quiz instead of issuing the certificate straight away:
- 3 multiple-choice questions about that programme, each with 3–4 answers, in English or Greek to match the page.
- Pass mark: all 3 correct. A wrong answer shows which question was missed and a link back to the lesson that covers it. They can try again straight away, with no limit on attempts.
- After passing, the certificate is issued and opens as it does today. Learners who already have a certificate are not asked again.

Each of the six programmes gets 3 questions that I write from its lessons (18 in total). AML questions should be checked by your compliance reviewer, as with the AML lessons.

## Technical details
- Migration: `academy_quiz_questions` (programme_id, position, question_en/el, options_en/el jsonb, correct_index, lesson_id) with GRANTs and RLS. Learners can read questions through a `get_programme_quiz(_programme_id)` function that leaves out the correct answers. Only admins can change the table.
- `submit_academy_quiz(_programme_id, _answers int[])` (security definer, company access required) checks the answers on the server, records a pass in `academy_quiz_passes` (owner-only read), and returns the indexes of wrong answers.
- `issue_academy_certificate` also requires a quiz pass when the programme has questions. Existing certificates stay valid.
- Seed the 18 questions in the same migration. Add a `QuizDialog` in `src/components/academy/`, opened from `ProgrammePage`.
- Tests: grading rule (all correct passes, any wrong fails and lists it), and every seeded programme has exactly 3 questions with a valid correct index.
- Update the certificate rule in `src/AGENTS.md`.
