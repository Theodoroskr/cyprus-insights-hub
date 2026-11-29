# Academy certificates you can share on social media

The Academy has no certificates or lesson progress yet, so this adds both: finish a programme, get a certificate, share it.

## What visitors will see
1. Signed-in company users get a "Mark lesson complete" button at the end of each full lesson, and a progress bar on the programme page ("5 of 8 lessons done").
2. When every lesson in a programme is done, a "Get your certificate" button appears. The certificate shows their name, company, programme title, the date, a certificate number and the BusinessHub Academy brand, in English or Greek.
3. Each certificate has its own public page that anyone can open, so a shared link proves it is real. It shows only name, programme, date and number — never the email address.
4. Share buttons: LinkedIn (including "Add to profile" under Licenses & certifications), Facebook, X, WhatsApp and copy link, plus "Download as image".
5. A shared link shows a preview card with the certificate picture and programme name.
6. A "My certificates" list on the Academy page for signed-in users.

The wording makes clear it is a certificate of completion, not a professional qualification.

## Technical details
- New tables: `academy_lesson_progress` (user, lesson, completed_at; owner-only RLS) and `academy_certificates` (id, short public code, user, programme, display name, company, issued_at). Certificates are issued only by a database function that checks every published lesson of the programme is completed; users cannot insert or edit them directly.
- Public read through a security-definer function `get_certificate(code)` returning only display fields.
- Route `/financial-literacy/academy/certificate/:code`; share URLs carry `utm_source=<network>&utm_medium=social&utm_campaign=academy-certificate`.
- Certificate image drawn in the browser (canvas, 1200×630) for download; preview cards for crawlers come from a small edge function rendering the image + head tags, wired into the existing pre-render path.
- Tests: certificate issued only after all lessons done; share URLs built correctly.

## Optional ideas
- Short end-of-programme quiz required before the certificate.
- Email the certificate when issued.
