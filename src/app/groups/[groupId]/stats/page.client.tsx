'use client'

import { useCurrentGroup } from '@/app/groups/[groupId]/current-group-context'
import { CategoryBreakdown } from '@/app/groups/[groupId]/stats/category-breakdown'
import { MonthlySpending } from '@/app/groups/[groupId]/stats/monthly-spending'
import { ParticipantSpendingStats } from '@/app/groups/[groupId]/stats/participant-spending'
import { RecurringSpendingStats } from '@/app/groups/[groupId]/stats/recurring-spending'
import { SpendingOverTime } from '@/app/groups/[groupId]/stats/spending-over-time'
import {
  resolveStatsRange,
  StatsPeriod,
  StatsRange,
} from '@/app/groups/[groupId]/stats/stats-range'
import { StatsRangeSelector } from '@/app/groups/[groupId]/stats/stats-range-selector'
import { SummaryStats } from '@/app/groups/[groupId]/stats/summary-stats'
import { Totals } from '@/app/groups/[groupId]/stats/totals'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useActiveUser } from '@/lib/hooks'
import { getMonthlyBudgetStatus } from '@/lib/totals'
import { formatCurrency, getCurrencyFromGroup } from '@/lib/utils'
import { trpc } from '@/trpc/client'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { getRangeForPeriod } from './stats-range'

export function TotalsPageClient() {
  const t = useTranslations('Stats')
  const locale = useLocale()
  const { groupId, group } = useCurrentGroup()
  const activeUser = useActiveUser(groupId)
  const participantId =
    activeUser && activeUser !== 'None' ? activeUser : undefined

  const [period, setPeriod] = useState<StatsPeriod>('all')
  const [customRange, setCustomRange] = useState<StatsRange>({})
  const range = resolveStatsRange(period, customRange)
  const monthRange = getRangeForPeriod('thisMonth')

  const { data } = trpc.groups.stats.overview.useQuery({
    groupId,
    participantId,
    from: range.from,
    to: range.to,
    monthFrom: monthRange.from,
    monthTo: monthRange.to,
  })

  const currency = group ? getCurrencyFromGroup(group) : undefined
  const budgetStatus =
    data?.monthlyBudget != null
      ? getMonthlyBudgetStatus(data.monthToDateSpending, data.monthlyBudget)
      : null

  return (
    <>
      {data && currency && (
        <Card
          className={`mb-4 ${budgetStatus?.overBudget ? 'border-destructive' : ''}`}
        >
          <CardHeader>
            <CardTitle>{t('Budget.title')}</CardTitle>
            <CardDescription>{t('Budget.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            {data.monthlyBudget === null || budgetStatus === null ? (
              <p>{t('Budget.notSet')}</p>
            ) : (
              <>
                <dl className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      {t('Budget.spent')}
                    </dt>
                    <dd className="font-medium">
                      {formatCurrency(
                        currency,
                        data.monthToDateSpending,
                        locale,
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">
                      {t('Budget.limit')}
                    </dt>
                    <dd className="font-medium">
                      {formatCurrency(currency, data.monthlyBudget, locale)}
                    </dd>
                  </div>
                </dl>
                <p
                  className={`mt-3 font-medium ${budgetStatus.overBudget ? 'text-destructive' : ''}`}
                  role="status"
                  aria-live="polite"
                >
                  {budgetStatus.overBudget
                    ? t('Budget.overBy', {
                        amount: formatCurrency(
                          currency,
                          budgetStatus.difference,
                          locale,
                        ),
                      })
                    : t('Budget.remaining', {
                        amount: formatCurrency(
                          currency,
                          budgetStatus.difference,
                          locale,
                        ),
                      })}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      )}
      <StatsRangeSelector
        period={period}
        customRange={customRange}
        onPeriodChange={setPeriod}
        onCustomRangeChange={setCustomRange}
      />
      <SummaryStats summary={data?.summary} currency={currency} />
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>{t('Totals.title')}</CardTitle>
          <CardDescription>{t('Totals.description')}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col space-y-4">
          <Totals
            totalGroupSpendings={data?.totalGroupSpendings}
            totalParticipantSpendings={data?.totalParticipantSpendings}
            totalParticipantShare={data?.totalParticipantShare}
            currency={currency}
          />
        </CardContent>
      </Card>
      <SpendingOverTime
        groupId={groupId}
        months={data?.months}
        currency={currency}
        from={range.from}
        to={range.to}
      />
      <MonthlySpending
        monthlyCategorySpending={data?.monthlyCategorySpending}
        currency={currency}
      />
      <ParticipantSpendingStats
        participants={data?.participants}
        currency={currency}
      />
      <CategoryBreakdown
        groupId={groupId}
        categories={data?.categories}
        currency={currency}
        from={range.from}
        to={range.to}
      />
      <RecurringSpendingStats recurring={data?.recurring} currency={currency} />
    </>
  )
}
