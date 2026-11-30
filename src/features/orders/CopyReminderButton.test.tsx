import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SessionProvider } from '@/app/SessionProvider'
import { CopyReminderButton } from '@/features/orders/CopyReminderButton'
import type { OrderHeader, OrderMoney } from '@/features/orders/api'
import { installFakeDb, type FakeCall } from '@/test/fakeSupabase'
import { ToastProvider } from '@/ui/Toast'

vi.mock('@/lib/clipboard', () => ({ copyToClipboard: vi.fn(async () => true) }))
import { copyToClipboard } from '@/lib/clipboard'

const order = { id: 'o27', number: 27 } as unknown as OrderHeader
const money = { balance: 1_111_600, settled: 800_000, dueOn: '2026-10-01' } as unknown as OrderMoney

function db() {
  return installFakeDb((c: FakeCall) => {
    switch (c.target) {
      case 'orders':
        return { data: { customer_po_number: '251992', contact_id: 'ct1' } }
      case 'contacts':
        return { data: { name: 'Mr. Faisal Qureshi', phone: '0300 555 0118', email: null, job_title: 'Accounts' } }
      case 'invoices':
        return c.verb === 'update' ? { data: null } : { data: [{ id: 'inv1', number: 'INV-2256', invoice_date: '2026-09-20', last_reminded_on: null, reminder_count: 0 }] }
      case 'rpc:stamp_payment_reminder':
        return { data: 1 }
      default:
        return { data: [] }
    }
  })
}

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <SessionProvider value={{ status: 'signed-in', user: { id: 'u', name: 'Ayesha Rana', role: 'sales' } }}>
        <ToastProvider>
          <CopyReminderButton order={order} money={money} />
        </ToastProvider>
      </SessionProvider>
    </QueryClientProvider>,
  )
}

const stamps = (d: { calls: FakeCall[] }) => d.calls.filter(c => c.target === 'rpc:stamp_payment_reminder').length

beforeEach(() => vi.mocked(copyToClipboard).mockClear())
afterEach(() => installFakeDb(() => ({})).uninstall())

describe('Copy reminder on the order page (owner decision 2026-11-30: it records the reminder)', () => {
  it('copies the reminder and marks the order reminded, with Undo; a second copy records nothing more', async () => {
    const user = userEvent.setup()
    const d = db()
    mount()
    await waitFor(() => expect(d.calls.some(c => c.target === 'invoices')).toBe(true))
    await user.click(screen.getByRole('button', { name: 'Copy reminder' }))
    expect(await screen.findByText('Reminder copied. ORD-0027 marked reminded.')).toBeInTheDocument()
    expect(copyToClipboard).toHaveBeenCalledTimes(1)
    expect(stamps(d)).toBe(1)
    await user.click(screen.getByRole('button', { name: 'Copy reminder' }))
    await waitFor(() => expect(copyToClipboard).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('Reminder copied')).toBeInTheDocument()
    expect(stamps(d)).toBe(1)
  })

  it('Undo takes the reminder back, and the next copy records it again', async () => {
    const user = userEvent.setup()
    const d = db()
    mount()
    await waitFor(() => expect(d.calls.some(c => c.target === 'invoices')).toBe(true))
    await user.click(screen.getByRole('button', { name: 'Copy reminder' }))
    await user.click(await screen.findByRole('button', { name: /Undo/ }))
    await waitFor(() => expect(d.calls.some(c => c.target === 'invoices' && c.verb === 'update')).toBe(true))
    await user.click(screen.getByRole('button', { name: 'Copy reminder' }))
    await waitFor(() => expect(stamps(d)).toBe(2))
  })
})
