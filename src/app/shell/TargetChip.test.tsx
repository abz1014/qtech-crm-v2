import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { TargetSlot } from '@/app/shell/TargetSlot'
import { installFakeDb, type FakeCall } from '@/test/fakeSupabase'
import { businessToday } from '@/lib/dates'

/* The top bar's own-target chip (owner 30 Nov 2026): shown to admin and sales with a target, nothing otherwise, and no read for an engineer. */
const year = Number(businessToday().slice(0, 4))
const quarter = Math.floor((Number(businessToday().slice(5, 7)) - 1) / 3) + 1
const quarterEnd = `${year}-${['03-31', '06-30', '09-30', '12-31'][quarter - 1]}`
const row = (target: number | null) => ({
  year,
  quarter,
  quarter_end: quarterEnd,
  target_net: target,
  achieved_net: 3_450_000,
  gap: target === null ? null : target - 3_450_000,
  on_pace_net: target === null ? null : 3_782_608.7,
  behind_pace: target === null ? null : 332_608.7,
  excluded_count: 0,
})

let calls: FakeCall[] = []
let fake: ReturnType<typeof installFakeDb> | null = null
afterEach(() => fake?.uninstall())

function install(target: number | null) {
  calls = []
  fake = installFakeDb(c => {
    calls.push(c)
    return c.target === 'rpc:my_target_progress' ? { data: [row(target)] } : { data: [] }
  })
}

function renderSlot(role: string, opts: { touch?: boolean; ready?: boolean } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <header>
          <TargetSlot role={role} ready={opts.ready ?? true} touch={opts.touch} />
        </header>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const targetCalls = () => calls.filter(c => c.target === 'rpc:my_target_progress')

describe('the top bar target chip', () => {
  it('with a target: "Target 57%" in the bar, and the popover shows the tile figures and a link to Home', async () => {
    install(6_000_000)
    renderSlot('sales')
    const chip = await screen.findByTestId('topbar-target')
    expect(chip).toHaveTextContent('Target 57%')
    await userEvent.click(chip)
    const pop = await screen.findByRole('dialog', { name: `Your Q${quarter} target` })
    expect(pop).toHaveTextContent(`You have 57% of your Q${quarter} target`)
    expect(pop).toHaveTextContent('PKR 3,450,000')
    expect(pop).toHaveTextContent('PKR 6,000,000')
    expect(pop).toHaveTextContent(/days left/)
    expect(screen.getByRole('link', { name: 'See the working on Home' })).toHaveAttribute('href', '/todo')
  })

  it('on a phone: the ring with the percent inside, named in words', async () => {
    install(6_000_000)
    renderSlot('admin', { touch: true })
    const chip = await screen.findByRole('button', { name: `Your Q${quarter} target, 57% done` })
    expect(chip).toHaveTextContent('57%')
  })

  it('no target this quarter: nothing is drawn', async () => {
    install(null)
    const { container } = renderSlot('sales')
    await waitFor(() => expect(targetCalls()).toHaveLength(1))
    // let the answer land
    await new Promise(r => setTimeout(r, 20))
    expect(screen.queryByTestId('topbar-target')).toBeNull()
    expect(container.querySelector('header')).toBeEmptyDOMElement()
  })

  it('an engineer: nothing is drawn and the target is never asked for (its answer is in PKR)', async () => {
    install(6_000_000)
    const { container } = renderSlot('engineer')
    await new Promise(r => setTimeout(r, 20))
    expect(container.querySelector('header')).toBeEmptyDOMElement()
    expect(targetCalls()).toHaveLength(0)
  })

  it('waits for the page: nothing is loaded or asked for before the shell says the page has its data', async () => {
    install(6_000_000)
    renderSlot('sales', { ready: false })
    await new Promise(r => setTimeout(r, 20))
    expect(screen.queryByTestId('topbar-target')).toBeNull()
    expect(targetCalls()).toHaveLength(0)
  })
})
