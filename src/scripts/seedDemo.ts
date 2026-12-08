import { prisma } from '@/lib/prisma'
import { getDemoExpenseDates } from './seedDemoDates'

const groupId = 'final-demo'
const monthlyBudget = 15_000

const participants = [
  { id: 'final-demo-alex', name: 'Alex' },
  { id: 'final-demo-blair', name: 'Blair' },
  { id: 'final-demo-casey', name: 'Casey' },
]

async function main() {
  const now = new Date()
  const [firstExpenseDate, secondExpenseDate, thirdExpenseDate] =
    getDemoExpenseDates(now)

  const expenses = [
    {
      id: 'final-demo-expense-1',
      title: 'Dinner',
      amount: 4_525,
      paidById: participants[0].id,
      expenseDate: firstExpenseDate,
    },
    {
      id: 'final-demo-expense-2',
      title: 'Groceries',
      amount: 7_050,
      paidById: participants[1].id,
      expenseDate: secondExpenseDate,
    },
    {
      id: 'final-demo-expense-3',
      title: 'Transportation',
      amount: 5_500,
      paidById: participants[2].id,
      expenseDate: thirdExpenseDate,
    },
  ]

  await prisma.$transaction(async (transaction) => {
    await transaction.group.upsert({
      where: { id: groupId },
      create: {
        id: groupId,
        name: 'Monthly Budget Demo',
        currency: '$',
        currencyCode: 'USD',
        monthlyBudget,
      },
      update: {
        name: 'Monthly Budget Demo',
        currency: '$',
        currencyCode: 'USD',
        monthlyBudget,
      },
    })

    await transaction.expense.deleteMany({ where: { groupId } })
    await transaction.participant.deleteMany({
      where: {
        groupId,
        id: { notIn: participants.map(({ id }) => id) },
      },
    })

    for (const participant of participants) {
      await transaction.participant.upsert({
        where: { id: participant.id },
        create: { ...participant, groupId },
        update: { ...participant, groupId },
      })
    }

    for (const expense of expenses) {
      await transaction.expense.create({
        data: {
          ...expense,
          groupId,
          categoryId: 0,
          isReimbursement: false,
          paidFor: {
            createMany: {
              data: participants.map(({ id }) => ({
                participantId: id,
                shares: 1,
              })),
            },
          },
        },
      })
    }
  })

  console.log(
    `Seeded ${groupId} with ${participants.length} participants, ${expenses.length} current-month expenses, and a $150.00 budget.`,
  )
}

main()
  .catch((error: unknown) => {
    console.error('Demo seed failed.', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
