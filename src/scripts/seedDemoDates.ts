export function getDemoExpenseDates(now: Date): Date[] {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const lastSafeDay = Math.max(1, now.getUTCDate() - 1)
  const middleSafeDay = Math.max(1, Math.floor(lastSafeDay / 2))

  return [1, middleSafeDay, lastSafeDay].map(
    (day) => new Date(Date.UTC(year, month, day)),
  )
}
