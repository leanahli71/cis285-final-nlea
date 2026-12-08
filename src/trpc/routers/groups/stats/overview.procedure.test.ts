import {
  getActiveRecurringExpenses,
  getGroup,
  getGroupExpenses,
} from '../../../../lib/api'
import { createTRPCRouter } from '../../../init'
import { getStatsOverviewProcedure } from './overview.procedure'

jest.mock('../../../init', () => {
  const trpc = jest
    .requireActual<typeof import('@trpc/server')>('@trpc/server')
    .initTRPC.create()
  return {
    baseProcedure: trpc.procedure,
    createTRPCRouter: trpc.router,
  }
})

jest.mock('../../../../lib/api', () => ({
  getActiveRecurringExpenses: jest.fn(),
  getGroup: jest.fn(),
  getGroupExpenses: jest.fn(),
}))

describe('getStatsOverviewProcedure monthly budget', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(getGroup).mockResolvedValue({
      monthlyBudget: 15_000,
      participants: [],
    } as never)
    jest.mocked(getActiveRecurringExpenses).mockResolvedValue([])
    jest.mocked(getGroupExpenses).mockResolvedValue([
      {
        amount: 5_000,
        expenseDate: new Date('2026-11-30T00:00:00Z'),
        isReimbursement: false,
        paidBy: { id: 'payer', name: 'Payer' },
        paidFor: [],
        splitMode: 'EVENLY',
        category: null,
      },
      {
        amount: 1_000,
        expenseDate: new Date('2026-12-01T00:00:00Z'),
        isReimbursement: false,
        paidBy: { id: 'payer', name: 'Payer' },
        paidFor: [],
        splitMode: 'EVENLY',
        category: null,
      },
      {
        amount: 2_000,
        expenseDate: new Date('2026-12-08T00:00:00Z'),
        isReimbursement: false,
        paidBy: { id: 'payer', name: 'Payer' },
        paidFor: [],
        splitMode: 'EVENLY',
        category: null,
      },
      {
        amount: 900,
        expenseDate: new Date('2026-12-08T00:00:00Z'),
        isReimbursement: true,
        paidBy: { id: 'payer', name: 'Payer' },
        paidFor: [],
        splitMode: 'EVENLY',
        category: null,
      },
      {
        amount: 3_000,
        expenseDate: new Date('2026-12-09T00:00:00Z'),
        isReimbursement: false,
        paidBy: { id: 'payer', name: 'Payer' },
        paidFor: [],
        splitMode: 'EVENLY',
        category: null,
      },
    ] as never)
  })

  it('calculates month-to-date spend from all expenses, separately from the Stats range', async () => {
    const caller = createTRPCRouter({
      overview: getStatsOverviewProcedure,
    }).createCaller({})
    const result = await caller.overview({
      groupId: 'group-1',
      from: '2026-11-01',
      to: '2026-11-30',
      monthFrom: '2026-12-01',
      monthTo: '2026-12-08',
    })

    expect(result.monthlyBudget).toBe(15_000)
    expect(result.monthToDateSpending).toBe(3_000)
    expect(result.totalGroupSpendings).toBe(5_000)
  })
})
