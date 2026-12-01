import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { installFakeDb, opArgs } from '@/test/fakeSupabase'
import { ToastProvider } from '@/ui/Toast'
import { ExpectedMargin } from '@/features/money/costs/ExpectedMargin'
import { marginParts } from '@/features/money/lib/expectedMargin'
import type { OrderMargin } from '@/features/money/costs/api'

let fake: ReturnType<typeof installFakeDb> | null = null
afterEach(() => fake?.uninstall())

const row = (over: Record<string, unknown> = {}) => ({
  net_sale: 2800, supplier_cost: 700, supplier_lines_left_out: 0, freight_estimate: 400, freight_booked: null, freight: 400, freight_source: 'estimate', courier: 0, expected_margin: 1700, ...over,
})

function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <ExpectedMargin orderId="o1" orderNumber={58} />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

const m = (over: Partial<OrderMargin> = {}): OrderMargin => ({
  netSale: 2800, supplierCost: 700, supplierLinesLeftOut: 0, freightEstimate: 400, freightBooked: null, freight: 400, freightSource: 'estimate', courier: 0, expectedMargin: 1700, ...over,
})

describe('Expected margin (admin)', () => {
  it('says what it takes off: the supplier, freight (booked or the estimate, never both) and the courier', () => {
    expect(marginParts(m())).toBe('Supplier 700 · Freight 400, estimate')
    expect(marginParts(m({ freightBooked: 600, freight: 600, freightSource: 'booked', courier: 250 }))).toBe('Supplier 700 · Freight 600, booked · Courier 250')
    expect(marginParts(m({ freightEstimate: null, freight: 0, freightSource: 'none' }))).toBe('Supplier 700 · Freight not entered')
  })

  it('shows the expected margin from v_order_margin', async () => {
    fake = installFakeDb(c => (c.target === 'v_order_margin' ? { data: row() } : { data: null }))
    mount()
    expect(await screen.findByTestId('expected-margin-value')).toHaveTextContent('PKR 1,700')
    expect(screen.getByText('Supplier 700 · Freight 400, estimate')).toBeInTheDocument()
  })

  it('says the estimate is replaced once freight is booked', async () => {
    fake = installFakeDb(c => (c.target === 'v_order_margin' ? { data: row({ freight_booked: 600, freight: 600, freight_source: 'booked', expected_margin: 1500 }) } : { data: null }))
    mount()
    expect(await screen.findByText(/replaced by the booked freight/)).toBeInTheDocument()
    expect(screen.getByTestId('expected-margin-value')).toHaveTextContent('PKR 1,500')
  })

  it('saves the freight estimate on the order costs', async () => {
    fake = installFakeDb(c => (c.target === 'v_order_margin' ? { data: row({ freight_estimate: null, freight: 0, freight_source: 'none', expected_margin: 2100 }) } : { data: null }))
    const user = userEvent.setup()
    mount()
    await user.click(await screen.findByRole('button', { name: 'Set the freight estimate' }))
    await user.type(screen.getByLabelText('Freight, estimate, PKR'), '450')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(fake?.calls.some(c => c.target === 'order_costs' && c.verb === 'upsert')).toBe(true))
    const call = fake!.calls.find(c => c.target === 'order_costs' && c.verb === 'upsert')!
    expect(opArgs(call, 'upsert')?.[0]).toEqual({ order_id: 'o1', freight_estimate_pkr: 450 })
  })
})
