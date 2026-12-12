# Daily editorial note
- One automated note per edition per Cyprus day (`editorial_notes`, unique edition+date), published straight away and always shown labelled "Automated"; written only from that edition's recent (`WINDOW_HOURS`) published, unflagged stories (`noteRules.ts`), whose ids are stored. Why: owner chose automatic publishing; every claim must trace to a story.
- Runs from the daily HTTP schedule; a re-run the same day skips unless `force`. Why: no duplicate AI spend.
