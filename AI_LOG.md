# AI Usage Log — CIS 285 Final Project

**Feature:** F3 — Monthly Budget  
**Branch:** `feature/nlea-final`  
**AI tools:** ChatGPT and GitHub Copilot

Prompts below are summaries, not exact quotations.

## 1. Repository analysis

- **Prompt summary:** Inspect the previous SplitSmart repository and the Spliit starter to understand their architecture, requirements, and technology stacks.
- **Tool:** ChatGPT.
- **Outcome:** Identified the existing system structure and technology differences, and recommended the Monthly Budget feature.

## 2. Codespace troubleshooting

- **Prompt summary:** Troubleshoot HTTP ERROR 502 when opening port 3000.
- **Tool:** ChatGPT.
- **Outcome:** Verified Next.js was running and resolved the issue by re-forwarding port 3000.

## 3. Baseline verification

- **Tool:** ChatGPT.
- **Outcome:** Guided manual verification of a group with three participants, a $90 expense, and correct balances. All 510 existing Jest test runs across 42 test suites passed.

## 4. AI assistant setup

- **Prompt summary:** Explain the current application's technology stack without creating or modifying files.
- **Tool:** GitHub Copilot.
- **Outcome:** Analyzed the technology stack after resolving an unresponsive browser session.

## 5. Architecture diagram

- **Prompt summary:** Inspect the source and create a PlantUML component diagram of the browser, Next.js components, tRPC routers, shared logic, validation, Prisma, and PostgreSQL; trace add-expense using actual files and functions.
- **Tool:** GitHub Copilot.
- **Outcome:** Generated `design/final/architecture.puml`.

## 6. PlantUML troubleshooting and refinement

- **Tool:** ChatGPT and GitHub Copilot.
- **Outcome:** Diagnosed missing Java, installed Java and Graphviz without modifying `.devcontainer/`, and organized the architecture diagram into five layers.

## 7. Data model diagram

- **Prompt summary:** Read `prisma/schema.prisma` and create a PlantUML class diagram of its eight models, three enums, fields, relationships, and multiplicities.
- **Tool:** GitHub Copilot.
- **Outcome:** Generated `design/final/data-model.puml` and corrected the optional `ExpenseDocument` relationship.

## 8. Feature planning

- **Prompt summary:** Create a Monthly Budget plan covering the existing system, request trace, affected files, requirements, database and API design, UI sketch, and sequence diagram.
- **Tool:** GitHub Copilot.
- **Outcome:** Generated `docs/final/feature-plan.md` and `design/final/sequence.puml`.

## 9. Independent AI review

- **Tool:** ChatGPT.
- **Outcome:** Reviewed the feature plan against the assignment rubric and repository source. Recommended clarifying null versus omitted budget values, currency precision, date validation, demo seeding, and test coverage.
- **Follow-up:** GitHub Copilot applied the recommendations and updated the sequence diagram.

## 10. Manual verification

- Previewed all three PlantUML diagrams.
- Corrected unnamed diagram warnings manually.
- Verified zero errors and zero warnings in the VS Code Problems panel.

## 11. Monthly Budget implementation

- **Prompt summary:** Implement F3 — Monthly Budget from the approved feature plan, including the nullable database field and migration, server validation, group settings input, month-to-date Stats display, automated tests, and an idempotent demo seed. Update the feature plan with actual test results and append this implementation record.
- **Tool:** GitHub Copilot.
- **Outcome:** Added the monthly budget persistence and UI, month-to-date calculation that excludes reimbursements and ignores the selected Stats date range, localized English text, validation, focused tests, and the `final-demo` seed. The seed command loads `.env` for standalone execution.
- **Verification:** Migration created and applied; subsequent migration check reported the schema in sync. `npm run seed:demo` succeeded twice and left one demo group with three participants, a $150.00 budget, and three current-month expenses. Jest passed 44 suites and 558 test runs; `npm run check-types` passed. `npm run lint` exited successfully with warnings. Manual browser verification remains pending.

## 12. Monthly Budget empty-input validation fix

- **Prompt summary:** Troubleshoot a browser validation message that blocked clearing a saved monthly budget, while preserving positive-amount behavior and server-side validation.
- **Tool:** GitHub Copilot.
- **Outcome:** Removed the input's native HTML `min` constraint, which was duplicating the Zod rule and interfering with the optional empty value. Empty input continues to map to explicit `null`; unchanged server validation still rejects zero, negative, fractional, and out-of-range values. Added a form-level regression test for clearing to null.
- **Verification:** `npm test` passed 46 suites and 560 tests. `npm run check-types` passed.

## 13. Monthly Budget clear-on-blur troubleshooting

- **Prompt summary:** Investigate why clearing the budget appeared blank but became `0.00` after blur, while keeping server validation and currency precision.
- **Tool:** GitHub Copilot.
- **Outcome:** The native `type="number"` control was reformatting its controlled value from normalized minor units on blur, so the form did not reliably preserve the user's empty text state. Changed the budget control to a controlled text input with decimal input mode and explicit empty-state tracking. Empty blur now stays empty and reasserts `null`; positive values still convert through the existing currency helpers, and values with precision beyond the currency's minor units remain invalid. Server-side Zod checks are unchanged.
- **Verification:** Regression coverage exercises a saved budget being cleared, blurred, and submitted as null, a saved null displaying empty, and a positive three-decimal currency amount. Existing schema tests continue to reject zero and negative values. `npm test` passed 46 suites and 564 tests; `npm run check-types` passed.

## 14. Final demo-date and verification pass

- **Prompt summary:** Keep seeded expenses within the browser's current month-to-date range despite a one-day timezone offset, check migration-lock/protected paths, review lint warnings, rerun the seed twice and all automated checks, and record manual verification.
- **Tool:** GitHub Copilot.
- **Outcome:** The seed now uses dates no later than the previous UTC day, clamped to day one to prevent rolling into the prior month. Added tests for first/second-day and later-month date generation. Restored `prisma/migrations/migration_lock.toml` to its original committed content; no existing migration, `.devcontainer/`, or LICENSE file was modified.
- **Manual verification reported by the user:** After restarting Next.js, the saved $150 budget displayed; month-to-date spending was $115.75 with $34.25 remaining; a $100 budget showed $15.75 over; clearing showed “No monthly budget is set for this group”; -$50 was rejected; and a November 1–30, 2026 Stats range did not change December's budget calculation.
- **Verification:** `npm run seed:demo` passed twice; database verification found three participants, three expenses dated 2026-12-01, 2026-12-03, and 2026-12-07, and a $150.00 budget. `npm test` passed 48 suites and 572 tests; `npm run check-types` passed; `npm run lint` exited successfully with existing warnings. Formatting and `git diff --check` passed.
