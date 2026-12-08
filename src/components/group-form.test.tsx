import { GroupForm } from '@/components/group-form'
import '@testing-library/jest-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

jest.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations: () => {
    const translate = (key: string) => key
    translate.has = () => false
    return translate
  },
}))

jest.mock('./currency-selector', () => ({
  CurrencySelector: () => null,
}))

jest.mock('./delete-group-button', () => ({
  DeleteGroupButton: () => null,
}))

describe('GroupForm monthly budget input', () => {
  const savedGroup = (overrides = {}) =>
    ({
      id: 'group-1',
      name: 'Test group',
      information: null,
      currency: '$',
      currencyCode: 'USD',
      monthlyBudget: 15_000,
      participants: [{ id: 'participant-1', name: 'Alex' }],
      ...overrides,
    }) as never

  it('keeps a cleared saved budget empty after blur and submits null', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined)

    render(<GroupForm group={savedGroup()} onSubmit={onSubmit} />)

    const budgetInput = screen.getByLabelText('MonthlyBudgetField.label')
    expect(budgetInput).toHaveValue('150.00')
    fireEvent.change(budgetInput, { target: { value: '' } })
    fireEvent.blur(budgetInput)
    expect(budgetInput).toHaveValue('')

    fireEvent.click(screen.getByRole('button', { name: /Settings.save/ }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ monthlyBudget: null }),
        undefined,
      )
    })
  })

  it('displays a saved null budget as an empty input', () => {
    render(
      <GroupForm
        group={savedGroup({ monthlyBudget: null })}
        onSubmit={jest.fn().mockResolvedValue(undefined)}
      />,
    )

    expect(screen.getByLabelText('MonthlyBudgetField.label')).toHaveValue('')
  })

  it('formats and submits positive amounts in the selected currency precision', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined)

    render(
      <GroupForm
        group={savedGroup({
          currencyCode: 'KWD',
          monthlyBudget: 150_000,
        })}
        onSubmit={onSubmit}
      />,
    )

    const budgetInput = screen.getByLabelText('MonthlyBudgetField.label')
    expect(budgetInput).toHaveValue('150.000')
    fireEvent.change(budgetInput, { target: { value: '123.456' } })
    fireEvent.blur(budgetInput)
    expect(budgetInput).toHaveValue('123.456')
    fireEvent.click(screen.getByRole('button', { name: /Settings.save/ }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ monthlyBudget: 123_456 }),
        undefined,
      )
    })
  })
})
