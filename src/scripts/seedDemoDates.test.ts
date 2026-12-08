import { getDemoExpenseDates } from './seedDemoDates'

const dateCases: [string, Date, number[]][] = [
  ['first day of a month', new Date('2026-12-01T12:00:00Z'), [1, 1, 1]],
  ['second day of a month', new Date('2026-12-02T12:00:00Z'), [1, 1, 1]],
  ['later in a month', new Date('2026-12-08T12:00:00Z'), [1, 3, 7]],
  [
    'first day after a short month',
    new Date('2026-03-01T12:00:00Z'),
    [1, 1, 1],
  ],
]

describe('getDemoExpenseDates', () => {
  it.each(dateCases)(
    'keeps expense dates within current month-to-date on %s',
    (_, now, days) => {
      const expenseDateStrings = getDemoExpenseDates(now).map((date) =>
        date.toISOString().slice(0, 10),
      )
      const expectedDateStrings = days.map(
        (day) =>
          `${now.toISOString().slice(0, 7)}-${String(day).padStart(2, '0')}`,
      )

      expect(expenseDateStrings).toEqual(expectedDateStrings)
    },
  )
})
