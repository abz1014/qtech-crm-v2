import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SessionContext } from '@/app/session'
import type { InquiryRow, RfqHeader } from '@/features/rfqs/api'
import { ConvertDialog } from '@/features/orders/ConvertDialog'
import { installFakeDb, type FakeCall, type FakeResult } from '@/test/fakeSupabase'

const RFQ: RfqHeader = {
  id: 'r1',
  number: 12,
  customerRef: null,
  receivedOn: '2026-10-01',
  dueOn: null,
  isPriority: false,
  quotedOn: '2026-10-05',
  closedOn: null,
  closeReason: null,
  closeNote: null,
  notes: null,
  company: { id: 'c1', name: 'Karachi Glassworks', country: 'Pakistan', createdAt: null },
  site: null,
  contactId: null,
  contact: null,
  owner: null,
  state: null,
}

const item = (id: string, position: number, qty = 2) => ({ id, position, description: `Item ${position}`, qty, unit: 'pcs', quoted_unit_price_net: null, gst_rate: 18, quoted_lead_time: null, created_at: 't', brand_id: null, family_id: null })
const rank = (itemId: string, lineId: string, over: Record<string, unknown> = {}) => ({
  rfq_item_id: itemId,
  quote_line_id: lineId,
  supplier_id: 's1',
  item_qty: 2,
  price: 412,
  currency: 'USD',
  pkr_unit_price: 114701,
  fx_state: 'fresh',
  fx_rate_pkr: 278.4,
  fx_rate_on: '2026-10-20',
  fx_age_days: 1,
  comparable: true,
  rank: 1,
  within_band: true,
  pct_above_best: 0,
  sell_unit_net: null,
  sell_source: 'none',
  sell_order_number: null,
  sell_on: null,
  spread_unit: null,
  spread_total: null,
  reliability_band: 2,
  deliveries: 0,
  on_time: 0,
  late: 0,
  median_days_late: null,
  orders_count: 0,
  orders_value_pkr: 0,
  last_order_number: null,
  last_order_on: null,
  last_order_delivered_after_days: null,
  replied: 1,
  asked: 1,
  lead_time: null,
  in_stock: false,
  ...over,
})
const quotation = (revision: number, itemIds: string[]) => ({
  id: `q${revision}`,
  number: 58,
  revision,
  issued_on: '2026-10-05',
  valid_until: '2026-11-05',
  contact_id: null,
  lines: itemIds.map(id => ({ rfq_item_id: id, description: id, qty: 2, unit: 'pcs', unit_price_net: id === 'i1' ? 1500 : 700, gst_rate: 18, lead_time: null })),
  net_total: 0,
  gst_total: 0,
  delivery_text: null,
  payment_terms: null,
  notes: null,
  signatory_id: 'u1',
  pdf_path: null,
})

interface World {
  items?: ReturnType<typeof item>[]
  ranks?: ReturnType<typeof rank>[]
  quotations?: ReturnType<typeof quotation>[]
  flags?: Record<string, string[]>
  inquiries?: InquiryRow[]
}

function setup(w: World = {}, role = 'sales', onClose = () => {}) {
  const items = w.items ?? [item('i1', 1)]
  const db = installFakeDb((c: FakeCall): FakeResult => {
    switch (c.target) {
      case 'rfq_items':
        return { data: items }
      case 'quotations':
        return { data: w.quotations ?? [] }
      case 'rpc:rank_item_quotes':
        return { data: w.ranks ?? [rank('i1', 'l1')] }
      case 'companies':
        return { data: [{ id: 's1', name: 'Alpenmark' }] }
      case 'supplier_quote_lines':
        return { data: Object.entries(w.flags ?? {}).map(([id, legacy_flags]) => ({ id, legacy_flags })) }
      case 'rpc:convert_rfq_to_order':
        return { data: 'order-1' }
      case 'company_profile':
        return { data: { id: 1, default_payment_terms_days: 30 } }
      default:
        return { data: [] }
    }
  })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  render(
    <MemoryRouter>
      <SessionContext.Provider value={{ status: 'signed-in', user: { id: 'u1', name: 'Sana', role } }}>
        <QueryClientProvider client={client}>
          <ConvertDialog rfq={RFQ} inquiries={w.inquiries} onClose={onClose} />
        </QueryClientProvider>
      </SessionContext.Provider>
    </MemoryRouter>,
  )
  return db
}

/** Owner decision 2026-10-29: no supplier is chosen for the person, so every test that creates an order picks one first. */
const choose = async (line: number, supplier = 'Alpenmark') => {
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(`Supplier for line ${line}`) }))
  fireEvent.click(await screen.findByRole('option', { name: new RegExp(supplier) }))
}

const payload = (db: ReturnType<typeof setup>) => {
  const call = db.calls.find(c => c.target === 'rpc:convert_rfq_to_order')
  return call ? (call.ops[0][1][0] as { p_items: Array<Record<string, unknown>> }).p_items : null
}

afterEach(() => {
  installFakeDb(() => ({})).uninstall()
  window.sessionStorage.clear()
})

describe('Mark won chooses no supplier for the person', () => {
  it('starts every item on "Choose a supplier", even with one quote or a clear lowest, and asks before creating the order', async () => {
    const db = setup({ items: [item('i1', 1), item('i2', 2)], ranks: [rank('i1', 'l1'), rank('i2', 'l2')] })
    const picker1 = await screen.findByRole('button', { name: /Supplier for line 1/ })
    const picker2 = await screen.findByRole('button', { name: /Supplier for line 2/ })
    expect(picker1).toHaveTextContent('Choose a supplier')
    expect(picker2).toHaveTextContent('Choose a supplier')
    fireEvent.change(await screen.findByLabelText('Selling price, line 1'), { target: { value: '1,000' } })
    fireEvent.change(await screen.findByLabelText('Selling price, line 2'), { target: { value: '2,000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    expect(await screen.findByText('Choose the supplier for line 1.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
    await waitFor(() => expect(picker1).toHaveFocus())
    await choose(1)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    expect(await screen.findByText('Choose the supplier for line 2.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
    await choose(2)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).toEqual([
      { rfq_item_id: 'i1', quote_line_id: 'l1', unit_price_net: 1000 },
      { rfq_item_id: 'i2', quote_line_id: 'l2', unit_price_net: 2000 },
    ]))
  })

  it('does not tell the person which supplier is best: no "best" wording on the dialog', async () => {
    setup()
    await screen.findByRole('button', { name: /Supplier for line 1/ })
    expect(screen.queryByText(/best-ranked|rank-1|Best price/i)).toBeNull()
  })
})

describe('Mark won, the owner shape: marked sent, no quotation, one supplier reply', () => {
  it('ticks the line, leaves the price empty and asks for it instead of sticking', async () => {
    const db = setup()
    const create = await screen.findByRole('button', { name: 'Create order' })
    const price = await screen.findByLabelText('Selling price, line 1')
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Include line 1' })).toBeChecked())
    expect(price).toHaveValue('')
    expect(screen.getByText('Enter the selling price from the costing sheet')).toBeInTheDocument()
    // no price is invented from the supplier's
    expect(screen.queryByText(/suggested/)).toBeNull()
    expect(create).toBeEnabled()

    await choose(1)
    fireEvent.click(create)
    expect(await screen.findByText('Type a selling price for line 1.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
    await waitFor(() => expect(price).toHaveFocus())

    fireEvent.change(price, { target: { value: '120,000' } })
    fireEvent.click(create)
    await waitFor(() => expect(payload(db)).not.toBeNull())
    expect(payload(db)).toEqual([{ rfq_item_id: 'i1', quote_line_id: 'l1', unit_price_net: 120000 }])
  })

  it('a price of 0 is not a price', async () => {
    const db = setup()
    const price = await screen.findByLabelText('Selling price, line 1')
    await choose(1)
    fireEvent.change(price, { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    expect(await screen.findByText('Type a selling price for line 1.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
  })

  it.each(['0.001', '0.004', '0.00', '0'])('a price of %s rounds to nothing and is refused', async typedPrice => {
    const db = setup()
    const price = await screen.findByLabelText('Selling price, line 1')
    await choose(1)
    fireEvent.change(price, { target: { value: typedPrice } })
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    expect(await screen.findByText('Type a selling price for line 1.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
  })

  it('nothing ticked: says so', async () => {
    const db = setup()
    const box = await screen.findByRole('checkbox', { name: 'Include line 1' })
    await waitFor(() => expect(box).toBeChecked())
    fireEvent.click(box)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    expect(await screen.findByText('Tick at least one line to create the order.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
  })

  it('warns, without blocking, when the typed price is below the supplier cost', async () => {
    const db = setup()
    const price = await screen.findByLabelText('Selling price, line 1')
    await choose(1)
    fireEvent.change(price, { target: { value: '100,000' } })
    expect(await screen.findByText(/Below the supplier's cost of PKR 114,701/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
  })
})

describe('Mark won with an issued quotation', () => {
  it('prices the line from the latest revision and sends it', async () => {
    const db = setup({ quotations: [quotation(0, ['i1'])] })
    const price = await screen.findByLabelText('Selling price, line 1')
    await waitFor(() => expect(price).toHaveValue('1,500'))
    expect(screen.getAllByText(/from QT-26-0058(?! Rev)/).length).toBeGreaterThan(0)
    await choose(1)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).toEqual([{ rfq_item_id: 'i1', quote_line_id: 'l1', unit_price_net: 1500 }]))
  })

  it('partial revision: the item R1 dropped starts unticked and is not ordered', async () => {
    const db = setup({
      items: [item('i1', 1), item('i2', 2)],
      ranks: [rank('i1', 'l1'), rank('i2', 'l2')],
      quotations: [quotation(1, ['i1']), quotation(0, ['i1', 'i2'])],
    })
    await screen.findByLabelText('Selling price, line 2')
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Include line 2' })).not.toBeChecked())
    expect(screen.getByTestId('convert-item-2-not-in')).toHaveTextContent('Not in QT-26-0058 Rev 1')
    // R0's 700 for item 2 is not sent
    await choose(1)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).toEqual([{ rfq_item_id: 'i1', quote_line_id: 'l1', unit_price_net: 1500 }]))
  })

  it('ticking a dropped item without a price asks for one', async () => {
    const db = setup({ items: [item('i1', 1), item('i2', 2)], ranks: [rank('i1', 'l1'), rank('i2', 'l2')], quotations: [quotation(1, ['i1'])] })
    const box = await screen.findByRole('checkbox', { name: 'Include line 2' })
    fireEvent.click(box)
    await choose(1)
    await choose(2)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    expect(await screen.findByText('Type a selling price for line 2.')).toBeInTheDocument()
    expect(payload(db)).toBeNull()
  })

  it('a changed price is the one sent', async () => {
    const db = setup({ quotations: [quotation(0, ['i1'])] })
    const price = await screen.findByLabelText('Selling price, line 1')
    await waitFor(() => expect(price).toHaveValue('1,500'))
    fireEvent.change(price, { target: { value: '1,650' } })
    expect(screen.getByText('Entered manually', { selector: '[data-source]' })).toBeInTheDocument()
    await choose(1)
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)?.[0].unit_price_net).toBe(1650))
  })
})

describe('imported and stale quotes', () => {
  it('warns on an item_guessed quote and on a stale rate, and still lets the price be typed', async () => {
    const db = setup({ ranks: [rank('i1', 'l1', { pkr_unit_price: null, fx_state: 'unusable', comparable: false, rank: null })], flags: { l1: ['item_guessed', 'currency_unverified'] } })
    await screen.findByLabelText('Selling price, line 1')
    await choose(1) // the warnings are about the quote the person chose
    await waitFor(() => expect(screen.getAllByTestId('convert-item-1-warning').length).toBeGreaterThanOrEqual(3))
    const text = screen.getAllByTestId('convert-item-1-warning').map(e => e.textContent).join(' ')
    expect(text).toMatch(/may belong to another item/)
    expect(text).toMatch(/No current USD rate: pick the supplier/)
    fireEvent.change(screen.getByLabelText('Selling price, line 1'), { target: { value: '90,000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
  })
})

describe('roles', () => {
  it('an engineer who reaches ?won=1 sees nothing and the dialog closes', async () => {
    const onClose = vi.fn()
    const db = setup({}, 'engineer', onClose)
    await waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(db.calls).toHaveLength(0)
  })
})

describe('Mark won on a line nobody quoted (a service)', () => {
  it('offers "Service, no supplier" on the line and sends it as a service (END-CHECKLIST 20)', async () => {
    const db = setup({ ranks: [] })
    const price = await screen.findByLabelText('Selling price, line 1')
    const picker = await screen.findByRole('button', { name: /Supplier for line 1/ })
    fireEvent.click(picker)
    fireEvent.click(await screen.findByRole('option', { name: 'Service, no supplier' }))
    fireEvent.change(price, { target: { value: '25,000' } })
    fireEvent.click(await screen.findByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
    expect(payload(db)).toEqual([{ rfq_item_id: 'i1', unit_price_net: 25000, is_service: true }])
  })
})

describe('Mark won with one supplier for the whole order', () => {
  const asked = (supplierId: string, supplierName: string) => ({ id: `inq-${supplierId}`, supplierId, supplierName, supplierCountry: 'Pakistan', supplierCity: 'Lahore' }) as unknown as InquiryRow
  const price = (line: number, value: string) => fireEvent.change(screen.getByLabelText(`Selling price, line ${line}`), { target: { value } })

  it('offers no "Use for all lines" until a supplier is picked', async () => {
    setup({ items: [item('i1', 1), item('i2', 2)], ranks: [rank('i1', 'l1'), rank('i2', 'l2')] })
    await screen.findByRole('button', { name: /Supplier for line 1/ })
    expect(screen.queryByRole('button', { name: /Use for all lines/ })).toBeNull()
    await choose(1)
    expect(await screen.findByRole('button', { name: 'Use for all lines, from line 1' })).toBeInTheDocument()
  })

  it('puts the supplier on every line with none: its own quote where it quoted, else as Another supplier', async () => {
    const db = setup({ items: [item('i1', 1), item('i2', 2), item('i3', 3)], ranks: [rank('i1', 'l1'), rank('i2', 'l2')] })
    await choose(1)
    fireEvent.click(await screen.findByRole('button', { name: 'Use for all lines, from line 1' }))
    expect(screen.queryByRole('button', { name: /Use for all lines/ })).toBeNull()
    price(1, '1,000')
    price(2, '2,000')
    price(3, '3,000')
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
    const lines = payload(db) ?? []
    expect(lines.find(l => l.rfq_item_id === 'i1')).toMatchObject({ quote_line_id: 'l1', unit_price_net: 1000 })
    expect(lines.find(l => l.rfq_item_id === 'i2')).toMatchObject({ quote_line_id: 'l2', unit_price_net: 2000 })
    expect(lines.find(l => l.rfq_item_id === 'i3')).toMatchObject({ supplier_id: 's1', unit_price_net: 3000 })
  })

  it('leaves a line already set as it is', async () => {
    const db = setup({ items: [item('i1', 1), item('i2', 2), item('i3', 3)], ranks: [rank('i1', 'l1'), rank('i2', 'l2'), rank('i3', 'l3')] })
    fireEvent.click(await screen.findByRole('button', { name: /Supplier for line 2/ }))
    fireEvent.click(await screen.findByRole('option', { name: 'Service, no supplier' }))
    await choose(1)
    fireEvent.click(await screen.findByRole('button', { name: 'Use for all lines, from line 1' }))
    price(1, '1,000')
    price(2, '2,000')
    price(3, '3,000')
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
    const lines = payload(db) ?? []
    expect(lines.find(l => l.rfq_item_id === 'i2')).toMatchObject({ is_service: true })
    expect(lines.find(l => l.rfq_item_id === 'i3')).toMatchObject({ quote_line_id: 'l3' })
  })

  it('lists the suppliers asked on this RFQ first in Another supplier, so one click picks it', async () => {
    const db = setup({ items: [item('i1', 1), item('i2', 2)], ranks: [], inquiries: [asked('s9', 'Bosch Lahore'), asked('s9', 'Bosch Lahore')] })
    fireEvent.click(await screen.findByRole('button', { name: /Supplier for line 1/ }))
    fireEvent.click(await screen.findByRole('option', { name: 'Another supplier' }))
    fireEvent.click(await screen.findByRole('combobox', { name: 'Search or add a supplier' }))
    const options = await screen.findAllByRole('option', { name: /Bosch Lahore/ })
    expect(options).toHaveLength(1)
    expect(options[0]).toHaveTextContent('Asked for this RFQ')
    fireEvent.click(options[0])
    fireEvent.click(await screen.findByRole('button', { name: 'Use for all lines, from line 1' }))
    price(1, '1,000')
    price(2, '2,000')
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
    expect((payload(db) ?? []).map(l => l.supplier_id)).toEqual(['s9', 's9'])
  })

  it('takes the supplier price in PKR without GST, with no currency to pick (owner, 30 Nov 2026)', async () => {
    const db = setup({ items: [item('i1', 1)], ranks: [], inquiries: [asked('s9', 'Bosch Lahore')] })
    fireEvent.click(await screen.findByRole('button', { name: /Supplier for line 1/ }))
    fireEvent.click(await screen.findByRole('option', { name: 'Another supplier' }))
    fireEvent.click(await screen.findByRole('combobox', { name: 'Search or add a supplier' }))
    fireEvent.click((await screen.findAllByRole('option', { name: /Bosch Lahore/ }))[0])
    expect(await screen.findByText('Supplier price, PKR, without GST')).toBeInTheDocument()
    expect(screen.queryByText('Currency')).toBeNull()
    expect(screen.queryByRole('combobox', { name: /currency/i })).toBeNull()
    fireEvent.change(screen.getByLabelText('Supplier unit price, PKR, without GST, line 1'), { target: { value: '9,800' } })
    expect(screen.getByTestId('convert-item-1-typed-price')).toHaveTextContent('PKR 9,800')
    expect(screen.getByText(/1 supplier order: Bosch Lahore \(PKR\)/)).toBeInTheDocument()
    price(1, '12,000')
    fireEvent.click(screen.getByRole('button', { name: 'Create order' }))
    await waitFor(() => expect(payload(db)).not.toBeNull())
    expect(payload(db)?.[0]).toMatchObject({ supplier_id: 's9', supplier_unit_price: 9800, currency: 'PKR', unit_price_net: 12000 })
  })
})
