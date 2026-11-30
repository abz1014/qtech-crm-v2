import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { SessionProvider } from '@/app/SessionProvider'
import { ToastProvider } from '@/ui/Toast'
import { setSupabaseForTests, type Db } from '@/lib/supabase'
import { qk } from '@/features/queryKeys'
import type { JobFacts, JobRow } from '@/features/jobs/api'
import JobsScreen from '@/features/jobs/JobsScreen'
import OrderMore from '@/features/orders/jobSlots/OrderMore'

/*
 * The Job page (P5-C), drawn from a seeded query cache: the ruler, the next-step band with its one green button, the stages as an
 * accordion, the right column, and what an engineer does not get (no money panel, nothing about invoices or payment).
 */
const job = (over: Partial<JobRow>): JobRow => ({
  key: '139', kind: 'enquiry', rfqId: 'r1', orderId: 'o1', companyId: 'c1', companyName: 'Harbour Textiles Limited', siteName: null, ownerId: 'u1', ownerName: 'Faizan',
  items: 'Flowmeter +2 more', stage: 'supplier_ordered', stageDetail: 'supplier late, advance received', isHistory: false, lastActivityOn: '2026-10-19', repeatOf: null, cancelledOrders: 0, engineerIds: [], ...over,
})
const facts = (j: JobRow): JobFacts => ({
  job: j, customerRef: '80955', receivedOn: '2026-08-12', dueOn: null, notes: null, closedOn: null, closeReason: null,
  contact: { name: 'Tariq Mehmood', phone: '0300 555 0142', email: null, jobTitle: null }, site: null, orderNumber: j.kind === 'direct' ? 45 : null,
})

function seed(client: QueryClient, j: JobRow, money: boolean) {
  client.setQueryData(qk.jobs.part(j.key, 'facts'), facts(j))
  if (j.rfqId) {
    client.setQueryData(qk.rfqs.part(j.rfqId, 'items'), [{ id: 'i1', number: 1, description: 'Flowmeter', brandId: null, brandName: null, familyId: null, qty: 2, unit: 'nos' }])
    client.setQueryData([...qk.rfqs.part(j.rfqId, 'inquiries'), money ? 'prices' : 'no-prices'], [])
    client.setQueryData(qk.rfqs.part(j.rfqId, 'attachments'), [])
    if (money) client.setQueryData([...qk.rfqs.part(j.rfqId, 'quotations'), 'prices'], [])
  }
  if (j.orderId) {
    const o = j.orderId
    client.setQueryData(qk.orders.part(o, 'header'), { id: o, number: 1, companyId: 'c1', companyName: 'x', rfqId: j.rfqId, customerPo: 'PO-77', orderedOn: '2026-09-02', paymentTermsDays: 30, needsCommissioning: false, plannedOn: null, doneOn: null, cancelledOn: null, cancelReason: null, imported: false, notes: null, site: null, contact: null, owner: null, state: null })
    client.setQueryData(qk.orders.part(o, 'items'), [])
    client.setQueryData(qk.orders.part(o, 'legs'), { legs: [], names: new Map(), quoteLines: [] })
    client.setQueryData(qk.orders.part(o, 'engineers'), [])
    client.setQueryData(qk.orders.part(o, 'files'), [])
    if (money) {
      client.setQueryData(qk.orders.part(o, 'money'), { grossTarget: 1392400, settled: 417720, balance: 974680, paymentState: 'part', dueOn: null, netSale: 1180000, actualCost: 0, expectedCost: null, costsState: 'provisional', margin: null, marginState: 'provisional' })
      client.setQueryData([...qk.jobs.part(j.key, 'invoices'), o], [])
    }
  }
}

function mount(j: JobRow, role: 'admin' | 'sales' | 'engineer', extra?: (c: QueryClient) => void) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnMount: false } } })
  seed(client, j, role !== 'engineer')
  extra?.(client)
  return render(
    <QueryClientProvider client={client}>
      <SessionProvider value={{ status: 'signed-in', user: { id: 'u1', name: 'Faizan', role } }}>
        <ToastProvider><MemoryRouter initialEntries={[`/jobs/${j.key}`]}>
          <Routes>
            <Route path="/jobs/*" element={<JobsScreen />} />
          </Routes>
        </MemoryRouter></ToastProvider>
      </SessionProvider>
    </QueryClientProvider>,
  )
}

// The More menus' code is loaded up front: the job page asks for it as soon as it draws, and a chunk that resolves after a test has
// ended logs into a closed worker (an unhandled teardown error on a slow machine).
beforeAll(async () => {
  await Promise.all([import('@/features/orders/jobSlots/OrderMoreInner'), import('@/features/rfqs/jobSlots/RfqMoreInner')])
})

const stagesOf = (c: HTMLElement) => within(c.querySelector('[data-stages]') as HTMLElement)

describe('Job page', () => {
  it('RFQ-0139: the header, the stage and the next step in one block, one green button, and every step closed', async () => {
    const { container } = mount(job({}), 'admin')
    expect(await screen.findByRole('heading', { level: 1, name: /Harbour Textiles Limited/ })).toHaveTextContent('RFQ-0139')
    // Forest: one hero (the Next step region: "Next step · RFQ-0139", who acts next, the step in one sentence) and one track card
    // ("Stage 4 of 7 · Supplier order" over the seven stops, the current one marked as the step)
    expect(container.querySelectorAll('[data-stage-block]')).toHaveLength(1)
    const hero = screen.getByRole('region', { name: 'Next step' })
    expect(screen.getAllByRole('region', { name: 'Next step' })).toHaveLength(1)
    expect(hero).toHaveTextContent('Next step · RFQ-0139')
    expect(hero).toHaveTextContent('Late')
    expect(within(hero).getByRole('heading', { level: 2 })).toHaveTextContent('The goods are late: follow up with the supplier')
    expect(within(hero).getByRole('button', { name: 'Follow up with the supplier' })).toHaveClass('bg-lime-300')
    expect(container.querySelector('[data-stage-phone]')).toHaveTextContent(/^Stage 4 of 7 · Supplier order$/)
    const track = screen.getByRole('list', { name: 'Stages of this job' })
    expect(within(track).getAllByRole('listitem')).toHaveLength(7)
    expect(within(track).getByRole('listitem', { current: 'step' })).toHaveTextContent(/^Supplier order, now/)
    // the way back is the lane the job is in (Supplier order is Deliver), and the owner line sits under the title
    expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Back to Deliver' })).toHaveAttribute('href', '/jobs?lane=deliver')
    expect(container.querySelector('[data-job-owner]')).toHaveTextContent(/^Owner /)
    expect([...container.querySelectorAll('button.bg-primary, button.bg-lime-300')]).toHaveLength(1)
    // the steps are one hairline list, in their natural order, all closed; the one the job is at is marked by its state word, not opened
    const rows = [...container.querySelectorAll('[data-stages] > [data-fold-row]')]
    expect(rows.map(e => e.id)).toEqual(['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'])
    for (const b of stagesOf(container).getAllByRole('button')) expect(b).toHaveAttribute('aria-expanded', 'false')
    expect(stagesOf(container).getByRole('button', { name: /^Supplier order Now/ })).toBeInTheDocument()
    expect(stagesOf(container).getByRole('button', { name: /^RFQ Done/ })).toBeInTheDocument()
    expect(stagesOf(container).getByRole('button', { name: /^Delivery Not yet Not yet$/ })).toBeInTheDocument()
    // no "Done" or "Now" chips are drawn
    expect(container.querySelectorAll('[data-stages] .rounded-round')).toHaveLength(0)
    // the one list: the steps, then Contact, Money (PKR), Add to this job, Notes and files
    expect(container.querySelector('[data-work]')?.contains(container.querySelector('aside'))).toBe(true)
  })

  it('admin sees the Money row, closed: it opens to "Costs not entered yet" while costs are 0 and profit is not known', async () => {
    const user = userEvent.setup()
    mount(job({}), 'admin')
    const row = await screen.findByRole('button', { name: /^Money \(PKR\)/ })
    expect(row).toHaveTextContent('Still to collect 974,680')
    expect(screen.queryByRole('region', { name: 'Money for this job' })).toBeNull()
    await user.click(row)
    const money = screen.getByRole('region', { name: 'Money for this job' })
    expect(money).toHaveTextContent('Costs not entered yet')
    expect(money).toHaveTextContent('Not known yet')
    expect(money).toHaveTextContent('974,680')
  })

  it('an enquiry-stage job (no order) never sits on Loading: the Money card says there is no money yet', async () => {
    mount(job({ stage: 'quotation', stageDetail: 'waiting for supplier prices', orderId: null }), 'admin')
    await userEvent.setup().click(await screen.findByRole('button', { name: /^Money \(PKR\)/ }))
    const money = screen.getByRole('region', { name: 'Money for this job' })
    expect(money).toHaveTextContent('No money yet: no quotation has been sent.')
    expect(money).not.toHaveTextContent('Loading')
    // an RFQ with no order is in Sell, as the Jobs list puts it (laneOfJob)
    expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Back to Sell' })).toHaveAttribute('href', '/jobs?lane=sell')
  })

  it('sales and engineers see no Money card on an enquiry-stage job', async () => {
    mount(job({ stage: 'quotation', orderId: null }), 'sales')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('region', { name: 'Money for this job' })).toBeNull()
    cleanup()
    mount(job({ stage: 'quotation', orderId: null }), 'engineer')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('region', { name: 'Money for this job' })).toBeNull()
  })

  it('an engineer gets no Money panel, no amount and nothing about invoices or payment', async () => {
    const { container } = mount(job({}), 'engineer')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('region', { name: 'Money for this job' })).toBeNull()
    expect(container.textContent).not.toMatch(/PKR|1,392,400|974,680|advance received/)
    // the hero says where it stands, not a next step; the track names the Invoice stop Billing and keeps Payment
    const hero = screen.getByRole('region', { name: 'Next step' })
    expect(hero).toHaveTextContent(/^Where it stands/)
    expect(within(hero).queryByRole('button')).toBeNull()
    expect(within(screen.getByRole('list', { name: 'Stages of this job' })).getAllByRole('listitem').map(li => li.textContent?.replace(/,.*$/, ''))).toEqual(['RFQ', 'Quotation', 'Order', 'Supplier order', 'Delivery', 'Billing', 'Payment'])
    expect(within(screen.getByRole('navigation', { name: 'Breadcrumb' })).getByRole('link', { name: 'Back to Jobs' })).toHaveAttribute('href', '/jobs')
    // Billing and Payment read "With the office", whatever the job's money
    expect(stagesOf(container).getByRole('button', { name: /Billing/ })).toHaveTextContent('With the office')
    expect(stagesOf(container).getByRole('button', { name: /^Payment/ })).toHaveTextContent('With the office')
    // the engineer's screen never says Invoice (verify-roles: ENGINEER_MONEY_WORDS)
    expect(container.textContent).not.toMatch(/Invoic/i)
  })

  it('an engineer never sees payment status, an amount, a price or the customer PO, at any stage, closed or with every step open', async () => {
    const user = userEvent.setup()
    const forbidden = /\bpaid\b|not paid|part paid|collect|Received|PKR|\bRs\b|price|PO-77|Customer PO|Costs|Profit|Balance|GST/i
    for (const j of [
      job({ stage: 'invoiced', stageDetail: 'advance received' }),
      job({ stage: 'invoiced', stageDetail: 'part paid' }),
      job({ stage: 'paid', stageDetail: null }),
      job({ stage: 'delivered', stageDetail: 'not invoiced yet, advance received' }),
      job({ stage: 'cancelled', stageDetail: 'order cancelled, money still open' }),
      job({ stage: 'quoted', stageDetail: 'waiting for the customer', orderId: null }),
    ]) {
      const { container } = mount(j, 'engineer')
      await screen.findByRole('heading', { level: 1 })
      expect(container.textContent).not.toMatch(forbidden)
      expect(container.innerHTML).not.toContain('PO-77')
      for (const b of stagesOf(container).getAllByRole('button')) await user.click(b)
      // and the rows inside an opened step (Commissioning, Challans and the like), each opened once
      for (const b of [...container.querySelectorAll<HTMLElement>('[data-stages] [data-fold-row] [data-fold-row] > button[aria-expanded="false"]')]) await user.click(b)
      expect(container.textContent).not.toMatch(forbidden)
      cleanup()
    }
  })

  it('the key facts line shows Customer PO, Supplier and Delivery for admin and sales, once', async () => {
    for (const role of ['admin', 'sales'] as const) {
      const { container } = mount(job({}), role)
      const dl = await screen.findByLabelText('Key facts')
      expect(within(dl).getByText('Customer PO')).toBeInTheDocument()
      expect(within(dl).getByText('PO-77')).toBeInTheDocument()
      expect(within(dl).getByText('Supplier')).toBeInTheDocument()
      expect(within(dl).getByText('Not chosen yet')).toBeInTheDocument()
      expect(within(dl).getByText('Delivery')).toBeInTheDocument()
      expect(within(dl).getByText('Not ordered from the supplier yet')).toBeInTheDocument()
      // the PO is shown once: in the key facts, and not again in the Order step's row or body
      expect(container.textContent?.split('PO-77').length).toBe(2)
      expect(stagesOf(container).getByRole('button', { name: /Supplier order/ })).toHaveAttribute('aria-expanded', 'false')
      cleanup()
    }
  })

  it('an engineer sees Supplier and Delivery but never the Customer PO, in the page text or its markup', async () => {
    const { container } = mount(job({}), 'engineer')
    const dl = await screen.findByLabelText('Key facts')
    expect(within(dl).getByText('Supplier')).toBeInTheDocument()
    expect(within(dl).getByText('Delivery')).toBeInTheDocument()
    expect(container.innerHTML).not.toContain('PO-77')
    expect(container.textContent).not.toMatch(/Customer PO/)
  })

  it('an enquiry with no order has no key facts', async () => {
    mount(job({ stage: 'quotation', orderId: null }), 'admin')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByLabelText('Key facts')).toBeNull()
  })

  it('clicking a stop opens its stage', async () => {
    const user = userEvent.setup()
    const { container } = mount(job({}), 'admin')
    await screen.findByRole('heading', { level: 1 })
    await user.click(stagesOf(container).getByRole('button', { name: /RFQ/ }))
    expect(stagesOf(container).getByRole('button', { name: /RFQ/ })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'RFQ stage' })).toHaveTextContent('Flowmeter')
  })

  it('ORD-0045 (an order with no enquiry) starts at Order and links to the job it repeats', async () => {
    const { container } = mount(job({ key: 'O-45', kind: 'direct', rfqId: null, orderId: 'o45', stage: 'ordered', stageDetail: 'to source', repeatOf: '139' }), 'sales')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('link', { name: 'Repeat of RFQ-0139' })).toHaveAttribute('href', '/jobs/139')
    expect(container.querySelector('[data-stage-phone]')).toHaveTextContent(/^Stage 4 of 7 · Supplier order$/)
    expect(within(screen.getByRole('region', { name: 'Next step' })).getByRole('heading', { level: 2 })).toHaveTextContent('Choose a supplier for the items')
  })

  it('a lost job ends with its reason and has no button', async () => {
    const { container } = mount(job({ stage: 'lost', stageDetail: 'price too high', orderId: null, isHistory: true }), 'admin')
    await screen.findByRole('heading', { level: 1 })
    expect(container.querySelector('[data-stage-ending]')).toHaveTextContent('Lost: price too high')
    expect(container.querySelectorAll('button.bg-primary')).toHaveLength(0)
  })

  it('no such job: Page not found', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
    client.setQueryData(qk.jobs.part('9999', 'facts'), null)
    render(
      <QueryClientProvider client={client}>
        <SessionProvider value={{ status: 'signed-in', user: { id: 'u1', name: 'F', role: 'admin' } }}>
          <ToastProvider><MemoryRouter initialEntries={['/jobs/9999']}>
            <Routes>
              <Route path="/jobs/*" element={<JobsScreen />} />
            </Routes>
          </MemoryRouter></ToastProvider>
        </SessionProvider>
      </QueryClientProvider>,
    )
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('while it loads and when it cannot load, the page still has its one h1, and the skeleton never outgrows a phone', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <SessionProvider value={{ status: 'signed-in', user: { id: 'u1', name: 'F', role: 'admin' } }}>
          <ToastProvider><MemoryRouter initialEntries={['/jobs/139']}>
            <Routes>
              <Route path="/jobs/*" element={<JobsScreen />} />
            </Routes>
          </MemoryRouter></ToastProvider>
        </SessionProvider>
      </QueryClientProvider>,
    )
    const loading = await screen.findByRole('status', { name: 'Loading job' })
    expect(screen.getByRole('heading', { level: 1, name: 'RFQ-0139' })).toBeInTheDocument()
    // a bare grid sizes its track to the widest bar (24rem): every grid in the skeleton has a minmax(0,1fr) track
    for (const g of [loading, ...loading.querySelectorAll('div.grid')]) expect(g.className).toContain('grid-cols-[minmax(0,1fr)]')
    expect(await screen.findByText('Could not open this job')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 }).map(h => h.textContent)).toEqual(['RFQ-0139'])
  })

  it('an imported job that still has a step says who acts next in its chips (the usual Needs action chip, never "Nothing to do" over a button)', async () => {
    const { container } = mount(job({ key: 'O-2', kind: 'direct', rfqId: null, stage: 'ordered', stageDetail: 'not placed yet', imported: true }), 'admin')
    const hero = await waitFor(() => container.querySelector('[data-stage-block]') as HTMLElement)
    expect(hero).toHaveTextContent('Next step · ORD-0002 · Imported')
    expect(hero.querySelector('[data-next-text]')).toHaveTextContent(/^Place the supplier order$/)
    const chip = hero.querySelector('[data-tone]') as HTMLElement
    expect(chip).toHaveTextContent('Needs action')
    expect(chip).toHaveAttribute('data-tone', 'now')
    expect(container.textContent).not.toContain('Nothing to do')
  })
})

const phoneMedia = () => {
  const real = window.matchMedia
  window.matchMedia = ((q: string) => ({ matches: q.includes('max-width: 767px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
  return () => { window.matchMedia = real }
}
const sectionIds = (c: HTMLElement) => [...c.querySelectorAll('[data-stages] > [data-fold-row]')].map(e => e.id)

describe('Job page: the stage list', () => {
  it('the steps keep their natural order on a phone and on a computer: the current one is not moved first and not opened', async () => {
    const off = phoneMedia()
    try {
      const { container } = mount(job({}), 'admin')
      await screen.findByRole('heading', { level: 1 })
      expect(sectionIds(container)).toEqual(['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'])
      expect(stagesOf(container).getAllByRole('button')[0]).toHaveTextContent(/RFQ/)
      expect(stagesOf(container).getByRole('button', { name: /^Supplier order/ })).toHaveAttribute('aria-expanded', 'false')
      // on a phone the bar holds the action only: the stage sentence is in the block, not in the bar
      const bar = screen.getByRole('toolbar', { name: 'Job actions' })
      expect(bar).not.toHaveTextContent(/Stage \d of 7/)
      expect(within(bar).getAllByRole('button').length).toBeGreaterThan(0)
    } finally {
      off()
    }
    cleanup()
    const { container } = mount(job({}), 'admin')
    await screen.findByRole('heading', { level: 1 })
    expect(sectionIds(container)).toEqual(['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'])
  })

  it('a finished job: all seven steps done, nothing moves and nothing is open', async () => {
    const off = phoneMedia()
    try {
      const { container } = mount(job({ stage: 'paid', stageDetail: null }), 'admin')
      await screen.findByRole('heading', { level: 1 })
      expect(sectionIds(container)).toEqual(['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'])
      expect(container.querySelector('[data-stage-phone]')).toHaveTextContent('All 7 stages done')
    } finally {
      off()
    }
  })

  it('a job that began as an order shows one grey row instead of two rows, and keeps the stage-0 and stage-1 ids', async () => {
    const { container } = mount(job({ key: 'O-45', kind: 'direct', rfqId: null, orderId: 'o45', stage: 'ordered', stageDetail: 'to source' }), 'sales')
    await screen.findByRole('heading', { level: 1 })
    const stages = stagesOf(container)
    expect(stages.getAllByText('No RFQ or quotation: this job started as an order')).toHaveLength(1)
    expect(stages.queryByRole('button', { name: /^RFQ/ })).toBeNull()
    expect(stages.queryByRole('button', { name: /^Quotation/ })).toBeNull()
    expect(container.querySelector('#stage-0')).not.toBeNull()
    expect(container.querySelector('#stage-1')).not.toBeNull()
    expect(container.querySelectorAll('[data-stages] > [data-fold-row]')).toHaveLength(6)
    expect(container.textContent).not.toMatch(/with no enquiry before it/)
  })

  it('a direct job keeps the grey row first and its steps in order on a phone', async () => {
    const off = phoneMedia()
    try {
      const { container } = mount(job({ key: 'O-45', kind: 'direct', rfqId: null, orderId: 'o45', stage: 'ordered', stageDetail: 'to source' }), 'sales')
      await screen.findByRole('heading', { level: 1 })
      expect(sectionIds(container)).toEqual(['stage-0', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'])
    } finally {
      off()
    }
  })

  it('a closed step says one short thing under its title, and its state as a chip (Forest 30-job-page: Done, Not yet), read once', async () => {
    const { container } = mount(job({ stage: 'paid', stageDetail: null }), 'admin', c => c.setQueryData([...qk.jobs.part('139', 'invoices'), 'o1'], [{ id: 'v1', number: 'INV-1', invoiceDate: '2026-10-01', gross: 1392400 }]))
    await screen.findByRole('heading', { level: 1 })
    const stages = stagesOf(container)
    expect(stages.getByRole('button', { name: /^RFQ Done 12 Aug · 1 item$/ })).toBeInTheDocument()
    expect(stages.getByRole('button', { name: /^Order Done Ordered 2 Sep$/ })).toBeInTheDocument()
    // every step of a paid job is done: seven drawn Done chips, and no hidden second "Done" (the chip is the word a screen reader hears)
    expect(stages.getAllByText('Done', { selector: ':not(.sr-only)' })).toHaveLength(7)
    expect(stages.queryAllByText('Done', { selector: '.sr-only' })).toHaveLength(0)
    expect(container.textContent).not.toMatch(/their ref|Goods to the customer/)
  })

  it('an invoice raised before the job reaches Invoice: the row says Invoiced, not "Not yet" over the listed invoice (live review 24 Nov)', async () => {
    const invoice = [{ id: 'v1', number: 'PC-4F589H', invoiceDate: '2026-10-06', gross: 2035500 }]
    const { container } = mount(job({ stage: 'ordered', stageDetail: 'to source, advance received' }), 'admin', c => c.setQueryData([...qk.jobs.part('139', 'invoices'), 'o1'], invoice))
    await screen.findByRole('heading', { level: 1 })
    const row = stagesOf(container).getByRole('button', { name: /^Invoice / })
    expect(row).toHaveAccessibleName(/^Invoice Invoiced 1 invoice/)
    expect(row).not.toHaveTextContent('Not yet')
  })

  it('part invoiced early: the row says Part invoiced (the order state says part)', async () => {
    const invoice = [{ id: 'v1', number: 'INV-1', invoiceDate: '2026-10-06', gross: 500000 }]
    const { container } = mount(job({ stage: 'ordered', stageDetail: 'to source' }), 'admin', c => {
      c.setQueryData([...qk.jobs.part('139', 'invoices'), 'o1'], invoice)
      const header = c.getQueryData<Record<string, unknown>>(qk.orders.part('o1', 'header'))
      c.setQueryData(qk.orders.part('o1', 'header'), { ...header, state: { lifecycle: 'active', goods: 'to_source', commissioning: 'n_a', invoicing: 'part', dataTrust: 'ok', net: null, gst: null, gross: null, invoiced: null } })
    })
    await screen.findByRole('heading', { level: 1 })
    expect(stagesOf(container).getByRole('button', { name: /^Invoice / })).toHaveAccessibleName(/^Invoice Part invoiced 1 invoice/)
  })

  it('the step that is yours names its action on its chip (owner, 16 Nov 2026: "Needs action for what?")', async () => {
    const { container } = mount(job({ stage: 'enquiry', stageDetail: null, orderId: null }), 'admin')
    await screen.findByRole('heading', { level: 1 })
    const stages = stagesOf(container)
    // drawn: the action; heard: Needs action (the row is not a second "Send quotation" button)
    expect(stages.getByRole('button', { name: /^RFQ Now Needs action / })).toBeInTheDocument()
    expect(stages.getByText('Send quotation')).toHaveAttribute('aria-hidden', 'true')
    expect(stages.queryByRole('button', { name: /Send quotation/ })).toBeNull()
  })

  it('quote first: once the quotation is sent its row says the quotation, not the suppliers (owner, 24 Nov 2026)', async () => {
    const j = job({ stage: 'quoted', stageDetail: 'waiting for the customer', orderId: null })
    const quote = { id: 'q1', number: 2, revision: 0, issuedOn: '2026-11-24', validUntil: '2026-12-24', contactId: null, lines: [], netTotal: 0, gstTotal: 0, deliveryText: null, paymentTerms: null, notes: null, signatoryId: 'u1', pdfPath: null }
    const { container } = mount(j, 'sales', c => {
      c.setQueryData(qk.jobs.part(j.key, 'facts'), { ...facts(j), quotedOn: '2026-11-24' })
      c.setQueryData([...qk.rfqs.part('r1', 'quotations'), 'prices'], [quote])
    })
    await screen.findByRole('heading', { level: 1 })
    const row = container.querySelector('#stage-1') as HTMLElement
    expect(row).toHaveTextContent(/QT-\d{2}-0002 · Sent 24 Nov/)
    expect(row.textContent).not.toMatch(/supplier|answered/i)
    cleanup()
    // an engineer reads no quotation number (quotations are not read for them), only the day it was sent
    const eng = mount(j, 'engineer', c => c.setQueryData(qk.jobs.part(j.key, 'facts'), { ...facts(j), quotedOn: '2026-11-24' }))
    await screen.findByRole('heading', { level: 1 })
    const engRow = eng.container.querySelector('#stage-1') as HTMLElement
    expect(engRow).toHaveTextContent('Sent 24 Nov')
    expect(engRow.textContent).not.toMatch(/QT-|supplier/i)
  })

  it('quote first: with no supplier reply entered the Quotation row says how many were asked, not "0 of 2 answered" (owner, 30 Nov 2026)', async () => {
    const j = job({ stage: 'prices_in', stageDetail: null, orderId: null })
    const silent = { id: 'q-a', supplierId: 's-a', supplierName: 'Alpha', supplierCountry: 'China', sentOn: '2026-11-30', lastChasedOn: null, lastRelayedAt: null, noOfferOn: null, noOfferReason: null, itemDeclines: {}, chaseCount: 0, notes: null, contactName: null, contactPhone: null, lastCurrency: null, responseState: 'awaiting', contactState: null, itemsQuoted: 0, lines: [] }
    const both = [silent, { ...silent, id: 'q-b', supplierId: 's-b', supplierName: 'Beta' }]
    const { container } = mount(j, 'sales', c => c.setQueryData([...qk.rfqs.part('r1', 'inquiries'), 'prices'], both))
    await screen.findByRole('heading', { level: 1 })
    const row = container.querySelector('#stage-1') as HTMLElement
    expect(row).toHaveTextContent('2 suppliers asked')
    expect(row.textContent).not.toMatch(/answered/)
    cleanup()
    // once a reply is in, the count of answers shows as before
    const replied = mount(j, 'sales', c => c.setQueryData([...qk.rfqs.part('r1', 'inquiries'), 'prices'], [{ ...both[0], itemsQuoted: 1 }, both[1]]))
    await screen.findByRole('heading', { level: 1 })
    expect(replied.container.querySelector('#stage-1')).toHaveTextContent('1 of 2 answered')
  })

  it('quote first: a job past Quotation with no quotation recorded and nobody asked says so, not "No supplier asked yet"', async () => {
    const { container } = mount(job({ stage: 'ordered', stageDetail: 'to source' }), 'sales')
    await screen.findByRole('heading', { level: 1 })
    const row = container.querySelector('#stage-1') as HTMLElement
    expect(row).toHaveTextContent('No quotation in the CRM')
    expect(row.textContent).not.toMatch(/No supplier asked/)
  })

  it('quote first: the RFQ stop\'s "quotation not sent yet" is a plain fact, drawn neutral, not in the warning colour', async () => {
    mount(job({ stage: 'enquiry', stageDetail: 'quotation not sent yet', orderId: null }), 'sales')
    await screen.findByRole('heading', { level: 1 })
    const note = within(screen.getByRole('list', { name: 'Stages of this job' })).getByText('quotation not sent yet')
    expect(note).not.toHaveClass('text-tone-warning-fg')
    expect(note).toHaveClass('text-fg-2')
  })
})

describe('Job page: owner and contact', () => {
  it('Reassign owner is not in the header; admin finds it in More, once, on an order job and on an enquiry-only job', async () => {
    const user = userEvent.setup()
    for (const j of [job({}), job({ stage: 'quoted', stageDetail: 'waiting for the customer', orderId: null })]) {
      mount(j, 'admin', c => c.setQueryData(qk.rfqs.part('r1', 'header'), { id: 'r1', number: 139, customerRef: null, receivedOn: '2026-08-12', dueOn: null, isPriority: false, quotedOn: null, closedOn: null, closeReason: null, closeNote: null, notes: null, company: { id: 'c1', name: 'Harbour Textiles Limited', country: null, createdAt: null }, site: null, contactId: null, contact: null, owner: null, state: null }))
      await screen.findByRole('heading', { level: 1 })
      expect(screen.queryByRole('button', { name: 'Reassign owner' })).toBeNull()
      const more = await screen.findByRole('button', { name: 'More' })
      await waitFor(() => expect(more).toBeEnabled())
      await user.click(more)
      expect(await screen.findAllByRole('menuitem', { name: 'Reassign owner' })).toHaveLength(1)
      cleanup()
    }
  })

  it('sales is offered no Reassign owner', async () => {
    const user = userEvent.setup()
    mount(job({}), 'sales')
    await screen.findByRole('heading', { level: 1 })
    const more = await screen.findByRole('button', { name: 'More' })
    await waitFor(() => expect(more).toBeEnabled())
    await user.click(more)
    await screen.findAllByRole('menuitem')
    expect(screen.queryByRole('menuitem', { name: 'Reassign owner' })).toBeNull()
  })

  it('an engineer has the contact (name, Call, WhatsApp) once, as a row of the list, and no On site card repeats it', async () => {
    const { container } = mount(job({}), 'engineer')
    await screen.findByRole('heading', { level: 1 })
    const panels = screen.getAllByRole('region', { name: 'Contact' })
    expect(panels).toHaveLength(1)
    expect(container.querySelector('[data-work]')?.contains(panels[0])).toBe(true)
    expect(within(panels[0]).getByText('Tariq Mehmood')).toBeInTheDocument()
    expect(within(panels[0]).getByRole('link', { name: /^Call Tariq Mehmood/ })).toBeInTheDocument()
    expect(within(panels[0]).getByRole('link', { name: /^WhatsApp/ })).toBeInTheDocument()
    const onSite = screen.queryByRole('region', { name: 'On site' })
    if (onSite) expect(onSite).not.toHaveTextContent('Tariq Mehmood')
  })

  it('an engineer has Add to this job as one row (not the admin card) and Add photo or note once, inside it', async () => {
    const user = userEvent.setup()
    const { container } = mount(job({}), 'engineer')
    const row = await screen.findByRole('button', { name: /^Add to this job/ })
    expect(container.querySelector('[data-testid="add-to-job"]')).toBeNull()
    expect(screen.queryAllByRole('button', { name: 'Add photo or note' })).toHaveLength(0)
    await user.click(row)
    expect(screen.getAllByRole('button', { name: 'Add photo or note' })).toHaveLength(1)
    expect(screen.queryByRole('textbox', { name: 'Paste here' })).toBeNull()
  })

  it('an engineer reaches the list, with Contact in it, before the delivery challans', async () => {
    const { container } = mount(job({}), 'engineer')
    const contact = await screen.findByRole('region', { name: 'Contact' })
    const challans = await screen.findByRole('region', { name: 'Delivery challans' })
    const follows = (a: HTMLElement, b: HTMLElement) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    expect(follows(contact, challans)).toBe(true)
    expect(container.querySelector('[data-work]')?.contains(challans)).toBe(false)
  })

  it('admin and sales keep the contact in the side column', async () => {
    const { container } = mount(job({}), 'sales')
    await screen.findByRole('heading', { level: 1 })
    const panels = screen.getAllByRole('region', { name: 'Contact' })
    expect(panels).toHaveLength(1)
    expect(container.querySelector('aside')?.contains(panels[0])).toBe(true)
  })
})

describe('Job page: the enquiry-side actions stay on the page (P5-D1)', () => {
  function Where() {
    const l = useLocation()
    return <output data-testid="where">{`${l.pathname}${l.search}`}</output>
  }
  function mountAt(j: JobRow, role: 'admin' | 'sales' | 'engineer') {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnMount: false } } })
    seed(client, j, role !== 'engineer')
    return render(
      <QueryClientProvider client={client}>
        <SessionProvider value={{ status: 'signed-in', user: { id: 'u1', name: 'Faizan', role } }}>
          <ToastProvider><MemoryRouter initialEntries={[`/jobs/${j.key}`]}>
            <Where />
            <Routes>
              <Route path="/jobs/*" element={<JobsScreen />} />
            </Routes>
          </MemoryRouter></ToastProvider>
        </SessionProvider>
      </QueryClientProvider>,
    )
  }

  it('Send quotation opens the Quotation stage and the Issue quotation address, and does not leave the page', async () => {
    const user = userEvent.setup()
    const { container } = mountAt(job({ stage: 'prices_in', stageDetail: 'all 3 items priced', orderId: null }), 'sales')
    await screen.findByRole('heading', { level: 1 })
    await user.click(screen.getByRole('button', { name: 'Send quotation' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/jobs/139?issue=1')
    expect(stagesOf(container).getByRole('button', { name: /Quotation/ })).toHaveAttribute('aria-expanded', 'true')
  })

  it('Mark won asks for the order on this page (?won=1), from the next-step band', async () => {
    const user = userEvent.setup()
    mountAt(job({ stage: 'quoted', stageDetail: 'waiting for the customer', orderId: null }), 'admin')
    await screen.findByRole('heading', { level: 1 })
    await user.click(screen.getByRole('button', { name: 'Mark won' }))
    expect(screen.getByTestId('where')).toHaveTextContent('/jobs/139?won=1')
  })

  it('an engineer has no Send quotation or Mark won', async () => {
    mountAt(job({ stage: 'quoted', stageDetail: 'waiting for the customer', orderId: null }), 'engineer')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: 'Send quotation' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Mark won' })).toBeNull()
  })
})

describe('Job page: the More menu', () => {
  const phoneOn = () => {
    const real = window.matchMedia
    window.matchMedia = ((q: string) => ({ matches: q.includes('max-width: 767px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
    return () => { window.matchMedia = real }
  }

  it('the trigger is drawn at once, disabled and busy, while the menu or its order is still loading', async () => {
    const j = job({})
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnMount: false } } })
    seed(client, j, true)
    // the order's header is on its way and has not arrived
    client.removeQueries({ queryKey: qk.orders.part('o1', 'header') })
    void client.prefetchQuery({ queryKey: qk.orders.part('o1', 'header'), queryFn: () => new Promise(() => {}) })
    render(
      <QueryClientProvider client={client}>
        <SessionProvider value={{ status: 'signed-in', user: { id: 'u1', name: 'Faizan', role: 'admin' } }}>
          <ToastProvider><MemoryRouter>
            <OrderMore job={{ job: j, role: 'admin', money: true }} />
          </MemoryRouter></ToastProvider>
        </SessionProvider>
      </QueryClientProvider>,
    )
    // synchronously, with nothing awaited
    const more = screen.getByRole('button', { name: 'More' })
    expect(more).toHaveAttribute('aria-haspopup', 'menu')
    expect(more).toBeDisabled()
    expect(more).toHaveAttribute('aria-busy', 'true')
    // it stays that way until the header is there; then the real menu takes its place
    await new Promise(r => setTimeout(r, 50))
    expect(screen.getByRole('button', { name: 'More' })).toBeDisabled()
    act(() => {
      client.setQueryData(qk.orders.part('o1', 'header'), { id: 'o1', number: 1, companyId: 'c1', companyName: 'x', rfqId: 'r1', customerPo: null, orderedOn: '2026-09-02', paymentTermsDays: 30, needsCommissioning: false, plannedOn: null, doneOn: null, cancelledOn: null, cancelReason: null, imported: false, notes: null, site: null, contact: null, owner: null, state: null })
    })
    await waitFor(() => expect(screen.getByRole('button', { name: 'More' })).toBeEnabled())
  })

  it('on a phone a cancelled job with no next-step button still has More (admin), and an engineer has none', async () => {
    const off = phoneOn()
    try {
      const { unmount } = mount(job({ stage: 'cancelled', stageDetail: null }), 'admin')
      await screen.findByRole('heading', { level: 1, name: /Harbour Textiles Limited/ })
      const bar = screen.getByRole('toolbar', { name: 'Job actions' })
      expect(within(bar).getByRole('button', { name: 'More' })).toBeInTheDocument()
      await waitFor(() => expect(within(bar).getByRole('button', { name: 'More' })).toBeEnabled())
      unmount()
      cleanup()
      mount(job({ stage: 'cancelled', stageDetail: null }), 'engineer')
      await screen.findByRole('heading', { level: 1, name: /Harbour Textiles Limited/ })
      expect(screen.queryByRole('toolbar', { name: 'Job actions' })).toBeNull()
    } finally {
      off()
    }
  })
})

describe('Job page: archive banner', () => {
  const st = (c: QueryClient, entity: 'rfq' | 'order', id: string, archived: boolean) =>
    c.setQueryData(qk.archive.state(entity, id), { archived, cutoff: archived ? '2026-11-17' : null })
  const NOTE = /It still counts in all totals\./

  it('old RFQ and old order: shows "In Archive"; sales has no Unarchive button', async () => {
    mount(job({}), 'sales', c => { st(c, 'rfq', 'r1', true); st(c, 'order', 'o1', true) })
    expect(await screen.findByText(NOTE)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Unarchive' })).toBeNull()
  })

  it('old RFQ with a new order: the job is visible in lists, so there is no banner', async () => {
    mount(job({}), 'sales', c => { st(c, 'rfq', 'r1', true); st(c, 'order', 'o1', false) })
    await screen.findByRole('heading', { level: 1, name: /Harbour Textiles Limited/ })
    expect(screen.queryByText(NOTE)).toBeNull()
  })

  it('an RFQ with no live order shows when the RFQ is archived; a direct job when its order is', async () => {
    mount(job({ orderId: null }), 'sales', c => st(c, 'rfq', 'r1', true))
    expect(await screen.findByText(NOTE)).toBeInTheDocument()
    cleanup()
    mount(job({ key: 'O-45', kind: 'direct', rfqId: null, orderId: 'o1' }), 'sales', c => st(c, 'order', 'o1', true))
    expect(await screen.findByText(NOTE)).toBeInTheDocument()
  })

  it('admin: Unarchive brings back both the RFQ and the order', async () => {
    const user = userEvent.setup()
    const rpc = vi.fn().mockResolvedValue({ data: null, error: null })
    setSupabaseForTests({ rpc } as unknown as Db)
    try {
      mount(job({}), 'admin', c => { st(c, 'rfq', 'r1', true); st(c, 'order', 'o1', true) })
      await user.click(await screen.findByRole('button', { name: 'Unarchive' }))
      const buttons = await screen.findAllByRole('button', { name: 'Unarchive' })
      await user.click(buttons[buttons.length - 1])
      await waitFor(() => expect(rpc).toHaveBeenCalledWith('archive_unhide', { p_entity: 'order', p_id: 'o1' }))
      expect(rpc).toHaveBeenCalledWith('archive_unhide', { p_entity: 'rfq', p_id: 'r1' })
    } finally {
      setSupabaseForTests(null)
    }
  })
})
