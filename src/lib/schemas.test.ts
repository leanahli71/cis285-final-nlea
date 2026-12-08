import {
  expenseFormSchema,
  groupFormSchema,
  monthToDateRangeSchema,
} from './schemas'

function byAmountExpense(amount: string, shares: string[]) {
  return {
    expenseDate: new Date('2026-09-01'),
    title: 'Dinner',
    amount,
    paidBy: 'a',
    splitMode: 'BY_AMOUNT',
    saveDefaultSplittingOptions: false,
    isReimbursement: false,
    paidFor: shares.map((shares, i) => ({ participant: `p${i}`, shares })),
  }
}

function issueMessages(input: unknown): string[] {
  const result = expenseFormSchema.safeParse(input)
  return result.success ? [] : result.error.issues.map((i) => i.message)
}

describe('expenseFormSchema, split by amount', () => {
  it('accepts amounts that add up to the expense amount', () => {
    expect(
      issueMessages(
        byAmountExpense('524.34', [
          '110.11',
          '209.74',
          '104.87',
          '89.14',
          '10.48',
        ]),
      ),
    ).toEqual([])
  })

  it('rejects amounts one cent off', () => {
    expect(
      issueMessages(
        byAmountExpense('524.34', [
          '110.11',
          '209.74',
          '104.87',
          '89.14',
          '10.49',
        ]),
      ),
    ).toEqual(['amountSum'])
  })

  it('sums amounts typed with a decimal comma', () => {
    expect(
      issueMessages(byAmountExpense('100', ['50', '30', '20,00'])),
    ).toEqual([])
  })

  it('reports an emptied amount instead of throwing on it', () => {
    expect(issueMessages(byAmountExpense('100', ['60', '']))).toEqual([
      'noZeroShares',
      'amountSum',
    ])
  })
})

describe('groupFormSchema, monthly budget', () => {
  const groupFormValues = {
    name: 'Group',
    currency: '$',
    currencyCode: 'USD',
    participants: [{ name: 'Alex' }],
  }

  it('accepts a positive integer budget or an explicit null', () => {
    expect(
      groupFormSchema.safeParse({
        ...groupFormValues,
        monthlyBudget: 12_345,
      }).success,
    ).toBe(true)
    expect(
      groupFormSchema.safeParse({
        ...groupFormValues,
        monthlyBudget: null,
      }).success,
    ).toBe(true)
    expect(groupFormSchema.safeParse(groupFormValues).success).toBe(true)
  })

  it.each([
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    '100',
    2_147_483_648,
  ])('rejects invalid monthly budget %p', (monthlyBudget) => {
    expect(
      groupFormSchema.safeParse({
        ...groupFormValues,
        monthlyBudget,
      }).success,
    ).toBe(false)
  })
})

describe('monthToDateRangeSchema', () => {
  it('accepts the first and last dates of a calendar month', () => {
    expect(
      monthToDateRangeSchema.safeParse({
        monthFrom: '2026-02-01',
        monthTo: '2026-02-28',
      }).success,
    ).toBe(true)
  })

  it.each([
    { monthFrom: '2026-02-01' },
    { monthTo: '2026-02-28' },
    { monthFrom: '2026-02-02', monthTo: '2026-02-28' },
    { monthFrom: '2026-02-01', monthTo: '2026-03-01' },
    { monthFrom: '2026-02-01', monthTo: '2026-02-31' },
    { monthFrom: '2026-02-20', monthTo: '2026-02-10' },
  ])('rejects invalid month-to-date bounds %p', (bounds) => {
    expect(monthToDateRangeSchema.safeParse(bounds).success).toBe(false)
  })
})
