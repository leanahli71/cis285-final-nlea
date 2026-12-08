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
