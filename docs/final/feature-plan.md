# Feature plan: Monthly Budget

## 1. Existing system

The component diagram in `design/final/architecture.puml` shows the browser and the Next.js page/component layer, the tRPC HTTP endpoint and router hierarchy, shared application logic and Zod validation, and the Prisma/PostgreSQL persistence layer. It traces existing calls from the UI through tRPC procedures to shared logic and the database, with `src/components/`, `src/app/`, `src/trpc/`, `src/lib/`, and `prisma/` represented by their actual files.

The class diagram in `design/final/data-model.puml` mirrors the eight Prisma models and three enums in `prisma/schema.prisma`. `Group` is the parent for participants, expenses, and activities; expenses reference a payer and optional category, and connect to participants through the `ExpensePaidFor` junction model. Documents can exist without an expense, which is represented by the optional `expenseId` and `0..1` multiplicity at the `Expense` end. The diagram distinguishes declared Prisma relations from scalar IDs that have no relation declaration.

An expense is submitted in `ExpenseForm` in `src/app/groups/[groupId]/expenses/expense-form.tsx`: `form.handleSubmit(submit)` validates with `expenseFormSchema`, and `submit()` converts amounts to currency minor units before calling its `onSubmit`. In `src/app/groups/[groupId]/expenses/create-expense-form.tsx`, `CreateExpenseForm` supplies that callback and calls `trpc.groups.expenses.create.useMutation()`. `src/trpc/client.tsx` sends the request to `/api/trpc`; `src/app/api/trpc/[trpc]/route.ts` dispatches it to `appRouter` in `src/trpc/routers/_app.ts`, then `groupsRouter` and `groupExpensesRouter` in `src/trpc/routers/groups/index.ts` and `src/trpc/routers/groups/expenses/index.ts`. `createGroupExpenseProcedure` in `src/trpc/routers/groups/expenses/create.procedure.ts` applies its Zod input object and `expenseFormSchema` from `src/lib/schemas.ts`, then calls `createExpense()` in `src/lib/api.ts`. That function checks the group and participants, records activity with `logActivity()`, and calls `prisma.expense.create()`. The shared client in `src/lib/prisma.ts` uses Prisma with `PrismaPg` to persist the expense and related records in PostgreSQL.

## 2. Existing code I will change

- `prisma/schema.prisma` — add nullable `Group.monthlyBudget : Int?`, stored in integer minor currency units.
- `prisma/migrations/20261208013001_add_monthly_budget/migration.sql` — adds the nullable integer column without changing existing rows. The migration was created and applied.
- `src/lib/schemas.ts` — extend `groupFormSchema` so the submitted budget is optional/clearable and, when set, must be a valid positive amount. The schema is used by both group create and update procedures.
- `src/components/group-form.tsx` — add a budget input to the shared group form used by group creation and settings; show the saved amount using the group's currency and convert input to minor units for submission.
- `src/lib/api.ts` — persist the validated integer minor-unit budget in `createGroup()` and `updateGroup()`. On update, write the field only when supplied; null clears it, while omission preserves the existing value. On create, omission leaves it null.
- `src/trpc/routers/groups/stats/overview.procedure.ts` — add budget details to the existing overview response and calculate month-to-date group spending independently of the selected Stats range.
- `src/lib/totals.ts` — reuse date filtering and non-reimbursement totals, and provide a small pure budget-status helper so below/equal/above-threshold behavior is testable. `getTotalGroupSpending()` already excludes reimbursements.
- `src/app/groups/[groupId]/stats/page.client.tsx` — render the budget and spending summary in the existing Stats page.
- `messages/en-US.json` — add labels, descriptions, and over-budget text for the settings input and Stats display. Other locale catalogs inherit these strings through the existing English fallback.
- `package.json` — register the `seed:demo` npm script so Codespaces can invoke demo seeding, and preload `dotenv/config` for standalone execution.
- `src/scripts/seedDemo.ts` — idempotent demo seed with the `final-demo` group, three participants, a configured budget, and dynamically dated expenses.
- `src/lib/schemas.test.ts` — cover valid, omitted, and invalid budgets and month-bound validation.
- `src/lib/api.test.ts` — verify that null clears a saved budget and omission preserves it on update.
- `src/lib/totals.test.ts` — cover month boundaries, reimbursement exclusion, and below/equal/above-budget comparisons.
- `src/trpc/routers/groups/stats/overview.procedure.test.ts` — verify month-to-date spending is independent of the selected Stats range.

## 3. Requirements

**FR-01 — Set and update a group budget.**  
Given a group settings form, when a user enters a positive budget in the group's currency and saves, then the group stores that budget in minor units and the saved value appears when settings are reopened. Given an existing budget, when the user enters a different valid amount and saves, then the new amount replaces it. Submitting explicit `null` clears an existing budget; omitting `monthlyBudget` from an update preserves it. For a new group, omission defaults to no budget (`null`).

**FR-02 — Reject invalid budget amounts on the server.**  
Given a submitted group create or update request, when a supplied non-null budget is zero, negative, non-numeric, non-finite, fractional in minor units, or cannot fit the database integer representation, then server-side Zod validation rejects the request and does not persist the invalid value. Explicit null clears a budget; omission preserves an existing value on update and defaults to null on create.

**FR-03 — Show current-month spending against budget.**  
Given a group with a configured budget, when a user opens Stats, then the page shows the budget and current calendar month-to-date spending in the group's currency, including expenses dated from the first of this month through today and excluding reimbursements. This budget summary remains month-to-date even if another Stats date range is selected.

**FR-04 — Highlight overspending.**  
Given a configured budget, when month-to-date spending is greater than the budget, then Stats visibly marks the state as over budget and shows the amount over. Spending equal to or below budget is not marked over budget; with no configured budget, the summary indicates that no budget is set.

**NFR-01 — Preserve existing behavior.** Existing group create/update, expense calculations, Stats range filtering, and current tests must continue working. Existing groups receive no budget by default. Demo seeding must be safe to run repeatedly.

**Out of scope:** Historical month-by-month budget records; per-participant budgets; budget notifications or reminders; and automatic expense blocking, warnings that prevent saving, or other spending restrictions.

## 4. Design

### Database

Add `monthlyBudget Int?` to `Group` in `prisma/schema.prisma`. Values are positive PostgreSQL integer minor units, matching `Expense.amount`; null means no budget. Create the `add_monthly_budget` migration with a nullable column and no backfill. Existing groups therefore remain valid and unbudgeted.

### API

Reuse the existing `groups.create` and `groups.update` mutations rather than adding a separate budget endpoint. Their current inputs are `{ groupFormValues }` and `{ groupId, participantId?, groupFormValues }`; extend the shared group form data to carry an optional nullable positive budget. The browser presents a currency-formatted amount and converts it to integer minor units using the group's currency precision. Reuse Spliit's existing currency helpers in `src/lib/utils.ts` (`amountAsMinorUnits()`, `formatAmountAsDecimal()`, and `formatCurrency()`) and `Currency.decimal_digits` from `src/lib/currency.ts`; do not assume two decimal places. Server-side `groupFormSchema` validation rejects non-integers, non-positive values, and values above the database `Int` maximum. On update, only include `monthlyBudget` in Prisma's update data when the input is not `undefined`: null clears the budget, while omission preserves it. On create, omitted/null budget remains null. The create mutation continues returning `{ groupId }`, and update continues returning no value.

Extend `groups.stats.overview` (input: its existing `groupId`, optional `participantId`, `from`, and `to`, plus optional `monthFrom` and `monthTo`) to return `monthlyBudget: number | null` and `monthToDateSpending: number`. Both new date parameters are optional to preserve existing callers. Validate that they are supplied together, are real `YYYY-MM-DD` dates, that `monthFrom` is the first day of its month, and that `monthTo` is not before it and is in the same month. If both are omitted, derive the current month-to-date bounds using the existing Stats convention. Keep existing input behavior and output fields unchanged for callers that do not send the new fields. The Stats UI uses the shared budget-status helper to compare the two integer minor-unit values.

### Spending calculation

Use the local-calendar convention already implemented by `getRangeForPeriod('thisMonth')` in `src/app/groups/[groupId]/stats/stats-range.ts`: inclusive `YYYY-MM-DD` bounds from the month's first day through today. Supply these bounds separately from the Stats range selector's `from`/`to`. In `getStatsOverviewProcedure`, calculate budget spending by filtering `allExpenses` with `monthFrom`/`monthTo`, not by filtering the already-selected-range `expenses`; this keeps the budget independent of chart selection. Compare against `Expense.expenseDate`, which is a date-only value; use the ISO date portion as `filterExpensesByDateRange()` in `src/lib/totals.ts` does. Sum only expenses in those bounds using `getTotalGroupSpending()`, which already excludes `isReimbursement`. A pure helper in `src/lib/totals.ts` determines status: over budget is strictly `monthToDateSpending > monthlyBudget`; equality is not over, and the difference is the amount over or remaining. Store and compare minor units, formatting only for display.

### UI

Add a currency-aware, optional positive amount field to `GroupForm` in `src/components/group-form.tsx`; since the same form is used for create and edit, new groups may also start with a budget. Use existing precision and formatting helpers so currencies such as JPY and currencies with three decimal places display and convert correctly. Render a compact budget card in `TotalsPageClient` (`src/app/groups/[groupId]/stats/page.client.tsx`) with month-to-date spending, budget, and remaining/over amount. Use a distinct accessible warning treatment and text when over budget; do not rely on color alone. Add localized text beginning with `messages/en-US.json`.

```text
Group settings
  Monthly budget     [$  ________]   (optional)
  [Save]

Stats — December 2026
  Monthly budget     $420.00
  Spent this month   $387.50
  Remaining           $32.50
  (If spent > budget: “Over budget by $X” with warning styling)
```

### Codespace demo seed

Add an idempotent `seed:demo` script in `package.json`, implemented in the new `src/scripts/seedDemo.ts`. It must create or update the `final-demo` group with exactly three participants, a configured positive monthly budget, and sample expenses whose `expenseDate` values are generated dynamically within the current calendar month. Use stable IDs/upserts so repeated runs do not duplicate the group, participants, or expenses. The existing `.devcontainer/post-create.sh` runs `npm ci`, then checks `npm run` for a `seed:demo` command and executes `npm run seed:demo` when present. Do not modify `.devcontainer/`; defining the npm script is how the existing startup hook invokes the seed.

### Tests

Extend `src/lib/schemas.test.ts` to cover valid positive budgets, valid null/omitted values, and server-schema rejection of zero, negative, fractional, non-finite, and out-of-range values. Extend `src/lib/api.test.ts` to verify that null clears an existing budget and omission preserves it on update. Extend `src/lib/totals.test.ts` to cover first/last-day month boundaries, expenses outside the month, reimbursement exclusion, and budget-status results below, equal to, and above the budget. Verify the seed script can be run twice while retaining one `final-demo` group, three participants, its budget, and the expected current-month expenses.

### Sequence diagram

`design/final/sequence.puml` shows the settings save and Stats read paths through the UI, existing tRPC routing, Zod validation, shared logic, Prisma, and PostgreSQL. The save path reuses the group create/update procedures; the read path extends the existing Stats overview procedure.

### Test results

| Requirement | Verification method                                                                                    | Actual status                                                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-01       | Jest schema/API/form regression tests; manual save, update, reload, and clear checks                   | **PASS**: manual budget persisted across restart, updated from $150 to $100, and clearing displayed “No monthly budget is set for this group.”                                                 |
| FR-02       | Jest schema tests; manual negative-input check                                                         | **PASS**: manual -$50 was rejected with “The budget must be greater than zero.”                                                                                                                |
| FR-03       | Jest month-boundary/reimbursement and selected-range-independence tests; manual Stats date-range check | **PASS**: $115.75 month-to-date spend and $34.25 remaining were correct; selecting Nov 1–30, 2026 did not alter the December budget calculation.                                               |
| FR-04       | Jest below/equal/above budget tests; manual overspending display check                                 | **PASS**: a $100 budget showed an over-budget warning of $15.75.                                                                                                                               |
| NFR-01      | Full Jest suite, TypeScript check, lint, and two consecutive demo seed runs                            | **PASS**: 48 suites / 572 tests; type-check passed; lint exited successfully with existing warnings; seed retained one group with three participants, three expenses, and a configured budget. |

Manual results above were reported by the user. Demo seeding was independently verified against PostgreSQL after two consecutive runs. `npm run lint` completed successfully; remaining warnings are existing React/hooks warnings and are not introduced by the feature changes.

## Independent AI Review

ChatGPT independently reviewed the original plan against the repository and assignment rubric and approved its overall design. This revision applies the requested refinements: explicit null-versus-omitted update behavior, currency-specific precision and formatting, validated backward-compatible month bounds and an `allExpenses`-based calculation, the Codespace-invoked idempotent demo seed, and focused boundary/reimbursement/budget-threshold tests.
