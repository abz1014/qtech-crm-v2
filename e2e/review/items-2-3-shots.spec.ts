import { mkdirSync, writeFileSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { createCompany, createRfq, karachiDay, must, openAs, rest, uniqueName, type Role } from '../support/stack'
import { openStage } from '../support/job'
import { api } from '../verify-roles/lib'
import { seedWorld, type World } from '../verify-roles/fixtures'

/*
 * Review screenshots, kept for re-shooting after layout fixes: supplier flow D (PR #30) and search_all without supplier PO numbers
 * for an engineer (PR #4), full page at 1440x900, 375x812 (phone emulation) and 320 (phone: a, and b to e).
 * Written to test-results/review-shots/items23/ (the shard uploads test-results), with overflow.json: the horizontal overflow of
 * every shot. No assertions beyond reaching the screens.
 */
const DIR = 'test-results/review-shots/items23'
const BASE = 'http://127.0.0.1:4173'
const overflow: Record<string, { scrollWidth: number; innerWidth: number; wide: string[] }> = {}

test.setTimeout(600_000)

interface Width { tag: string; width: number; height: number; phone: boolean }
const DESKTOP: Width = { tag: 'desktop', width: 1440, height: 900, phone: false }
const PHONE: Width = { tag: 'phone375', width: 375, height: 812, phone: true }
const PHONE320: Width = { tag: 'phone320', width: 320, height: 700, phone: true }
const TABLET: Width = { tag: 'tablet768', width: 768, height: 1024, phone: false }

async function ctx(browser: Browser, w: Width): Promise<BrowserContext> {
  return browser.newContext({
    baseURL: BASE,
    viewport: { width: w.width, height: w.height },
    isMobile: w.phone,
    hasTouch: w.phone,
    deviceScaleFactor: w.phone ? 2 : 1,
    locale: 'en-GB',
    timezoneId: 'Asia/Karachi',
    serviceWorkers: 'block',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
}

async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(DIR, { recursive: true })
  await page.waitForTimeout(400)
  overflow[name] = await page.evaluate(() => {
    const iw = window.innerWidth
    const wide: string[] = []
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && (r.right > iw + 1 || r.left < -1) && wide.length < 15) {
        const cs = getComputedStyle(el)
        if (cs.position === 'fixed' && r.left >= 0) continue
        wide.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).slice(0, 60)} [${Math.round(r.left)}..${Math.round(r.right)}] "${(el.textContent ?? '').trim().slice(0, 40)}"`)
      }
    }
    return { scrollWidth: document.documentElement.scrollWidth, innerWidth: iw, wide }
  })
  // The app scrolls inside #main, so fullPage alone stops at the viewport: grow the viewport by what #main hides, shoot, restore.
  const vp = page.viewportSize()!
  const extra = await page.evaluate(() => {
    const m = document.getElementById('main')
    return m ? Math.max(0, m.scrollHeight - m.clientHeight) : 0
  })
  const scrollTop = await page.evaluate(() => document.getElementById('main')?.scrollTop ?? 0)
  if (extra > 0) await page.setViewportSize({ width: vp.width, height: Math.min(vp.height + extra, 12000) })
  await page.evaluate(() => { const m = document.getElementById('main'); if (m) m.scrollTop = 0 })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${DIR}/${name}.png`, fullPage: true })
  if (extra > 0) await page.setViewportSize(vp)
  await page.evaluate(t => { const m = document.getElementById('main'); if (m) m.scrollTop = t }, scrollTop)
  await page.waitForTimeout(200)
  writeFileSync(`${DIR}/overflow-${name}.json`, JSON.stringify(overflow[name], null, 2))
}

async function crop(page: Page, selector: ReturnType<Page['locator']>, name: string): Promise<void> {
  mkdirSync(DIR, { recursive: true })
  await selector.scrollIntoViewIfNeeded()
  await selector.screenshot({ path: `${DIR}/${name}.png` })
}

/** A customer, an RFQ with three items, a brand on item 3 carried by a supplier nobody asked (so it is suggested). */
async function seedRfq(label: string) {
  const customer = await createCompany(uniqueName(`${label} Customer`))
  const rfq = await createRfq(customer.id, { due_on: karachiDay(6) })
  const tag = Math.random().toString(36).slice(2, 6)
  const items: { id: string; description: string }[] = []
  for (const [i, description] of [`Flow meter FM${tag} DN50 electromagnetic, PTFE liner`, `Pressure transmitter PT${tag} 0-10 bar`, `Level switch LS${tag} vibrating fork`].entries()) {
    const row = (await must(rest<{ id: string }[]>('admin', 'rfq_items', { method: 'POST', body: { rfq_id: rfq.id, position: i, description, qty: i + 1 } })))[0]
    items.push({ id: row.id, description })
  }
  const brand = (await must(rest<{ id: string }[]>('admin', 'brands', { method: 'POST', body: { name: `Zetabrand${tag}`, kind: 'brand' } })))[0]
  await must(rest('admin', `rfq_items?id=eq.${items[2].id}`, { method: 'PATCH', body: { brand_id: brand.id } }))
  const carrier = await createCompany(uniqueName('Carrier Instruments Trading'))
  await must(rest('admin', 'company_brands', { method: 'POST', body: { company_id: carrier.id, brand_id: brand.id } }))
  const supplier = await createCompany(uniqueName('Items Supplier Engineering'))
  return { rfq, items, carrier, supplier }
}

/**
 * Forest lane B2 (suppliers, items and prices): an RFQ with four suppliers asked, one priced in PKR (lead time, in stock), one in USD,
 * one who cannot quote and one still waiting, so Suppliers asked and Items and supplier prices show every kind of row.
 */
async function seedPriced() {
  const r = await seedRfq('ShotsF')
  const asked = async (name: string, extra: Record<string, unknown> = {}) => {
    const co = await createCompany(uniqueName(name), extra.country ? { country: extra.country } : {})
    const [inq] = await must(rest<{ id: string }[]>('admin', 'supplier_inquiries', { method: 'POST', body: { rfq_id: r.rfq.id, supplier_id: co.id, sent_on: karachiDay(-3), ...(extra.inquiry as object) } }))
    return { co, inq }
  }
  const line = (inquiryId: string, itemId: string, body: Record<string, unknown>) =>
    must(rest('admin', 'supplier_quote_lines', { method: 'POST', body: { inquiry_id: inquiryId, rfq_item_id: itemId, ...body }, prefer: 'return=minimal' }))
  const indus = await asked('Indus Instruments Trading')
  await line(indus.inq.id, r.items[0].id, { unit_price: 112000, currency: 'PKR', lead_time: '14 days', in_stock: true })
  await line(indus.inq.id, r.items[1].id, { unit_price: 38500, currency: 'PKR', lead_time: '14 days', in_stock: true })
  const zhob = await asked('Zhob Control Parts Private Limited, Quetta Industrial Estate', { country: 'China' })
  await line(zhob.inq.id, r.items[0].id, { unit_price: 390, currency: 'USD', lead_time: '28 days', in_stock: false })
  await asked('Swat Sensor Supply', { inquiry: { no_offer_on: karachiDay(-1), no_offer_reason: 'no_brand' } })
  const hunza = await asked('Hunza Valve and Pump')
  return { ...r, indus, zhob, hunza }
}

let priced: Awaited<ReturnType<typeof seedPriced>>
let notAsked: Awaited<ReturnType<typeof seedRfq>>
let partly: Awaited<ReturnType<typeof seedRfq>>
let world: World
let poNumber: number

test.beforeAll(async () => {
  notAsked = await seedRfq('ShotsA')
  partly = await seedRfq('ShotsC')
  await must(rest('admin', 'supplier_inquiries', {
    method: 'POST',
    body: { rfq_id: partly.rfq.id, supplier_id: partly.supplier.id, sent_on: karachiDay(-1), asked_item_ids: [partly.items[0].id, partly.items[1].id] },
  }))
  priced = await seedPriced()
  world = await seedWorld('SH')
  poNumber = 910000 + Math.floor(Math.random() * 89999)
  const leg = await api('admin', '/rest/v1/supplier_orders', { method: 'POST', body: { order_id: world.order.id, supplier_id: world.supplier.id, currency: 'PKR' }, prefer: 'return=representation' })
  expect(leg.status, `fixture supplier order ${leg.text}`).toBeLessThan(300)
  const po = await api('admin', '/rest/v1/purchase_orders', {
    method: 'POST',
    body: { supplier_order_id: (leg.body as Array<{ id: string }>)[0].id, number: poNumber, revision: 0, currency: 'PKR', total: 0, lines: [{ qty: 1, unit_price: 1 }] },
    prefer: 'return=minimal',
  })
  expect(po.status, `fixture purchase order ${po.text}`).toBeLessThan(300)
})

/** (a): Suppliers to ask, the carrier ticked, item 3 unticked so the ticks show both states. */
async function shotA(browser: Browser, w: Width) {
  const c = await ctx(browser, w)
  const page = await c.newPage()
  await openAs(page, 'sales', `/rfqs/${notAsked.rfq.id}`)
  await openStage(page, 'Quotation')
  const card = page.locator('[data-slot="suppliers-to-ask"]')
  await expect(card).toBeVisible()
  const list = card.getByRole('list', { name: 'Items to ask about' })
  await expect(list).toBeVisible()
  const carrierRow = card.locator('label', { hasText: notAsked.carrier.name })
  if (await carrierRow.count()) await carrierRow.first().click()
  await list.locator('label', { hasText: notAsked.items[2].description }).click()
  await expect(list).toContainText('2 of 3')
  await card.scrollIntoViewIfNeeded()
  await shot(page, `item2-a-suppliers-to-ask-${w.tag}`)
  await crop(page, card, `item2-a-suppliers-to-ask-${w.tag}-card`)
  await c.close()
}

/** (b) to (e) on the RFQ where one supplier was asked about items 1 and 2 only. */
async function shotBtoE(browser: Browser, w: Width, only: 'all' | 'c') {
  const c = await ctx(browser, w)
  const page = await c.newPage()
  await openAs(page, 'sales', `/rfqs/${partly.rfq.id}`)
  await openStage(page, 'Quotation')
  const asked = page.locator('[data-slot="suppliers-asked"]')
  await expect(asked).toContainText('Asked about items 1 and 2 only')
  await asked.scrollIntoViewIfNeeded()
  await shot(page, `item2-c-suppliers-asked-partly-${w.tag}`)
  await crop(page, asked, `item2-c-suppliers-asked-partly-${w.tag}-panel`)
  if (only === 'c') return c.close()

  const item3 = page.getByRole('article', { name: 'Item 3' })
  // Phone: the item is folded to its header until tapped. Shoot the folded state first, then open it.
  const head = item3.locator('h3 button[aria-expanded]')
  if ((await head.count()) && (await head.getAttribute('aria-expanded')) === 'false') {
    await item3.scrollIntoViewIfNeeded()
    await shot(page, `item2-d-item-nobody-asked-${w.tag}-folded`)
    await head.click()
  }
  await expect(item3).toContainText('No supplier has been asked about this item.')
  await item3.scrollIntoViewIfNeeded()
  await shot(page, `item2-d-item-nobody-asked-${w.tag}`)
  await crop(page, page.locator('[data-slot="items"]'), `item2-d-item-nobody-asked-${w.tag}-items`)

  await asked.getByRole('button', { name: 'Ask more suppliers' }).click()
  const dialog = page.getByRole('dialog', { name: /Ask more suppliers/ })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('list', { name: 'Items to ask about' })).toBeVisible()
  await shot(page, `item2-b-ask-more-dialog-${w.tag}`)
  await page.screenshot({ path: `${DIR}/item2-b-ask-more-dialog-${w.tag}-viewport.png` })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  await asked.getByRole('button', { name: 'Enter a supplier reply' }).click()
  await page.getByRole('menuitem', { name: `Enter reply, ${partly.supplier.name}`, exact: true }).click()
  const reply = page.getByRole('dialog').first()
  await expect(reply).toBeVisible()
  await page.waitForTimeout(600)
  await shot(page, `item2-e-reply-dialog-partly-asked-${w.tag}`)
  await page.screenshot({ path: `${DIR}/item2-e-reply-dialog-partly-asked-${w.tag}-viewport.png` })
  await c.close()
}

/** Forest B2: the Quotation stage with prices in, the whole page and each panel, then the reply dialog of the priced supplier. */
async function shotForest(browser: Browser, w: Width, role: Role) {
  const c = await ctx(browser, w)
  const page = await c.newPage()
  await openAs(page, role, `/rfqs/${priced.rfq.id}`)
  await openStage(page, 'Quotation')
  const asked = page.locator('[data-slot="suppliers-asked"]')
  const items = page.locator('[data-slot="items"]')
  await expect(asked).toContainText(priced.hunza.co.name)
  await expect(items.locator('[data-price-row]').first()).toBeVisible()
  await items.scrollIntoViewIfNeeded()
  await shot(page, `forest-b2-${role}-${w.tag}`)
  await crop(page, asked, `forest-b2-${role}-${w.tag}-asked`)
  await crop(page, items, `forest-b2-${role}-${w.tag}-items`)
  if (role !== 'engineer') {
    // A price line opened (chevron): the own-currency figure, the rate and the row menu.
    const row = items.locator('[data-price-row]', { hasText: priced.zhob.co.name }).first()
    if (await row.count()) {
      await row.getByRole('button', { name: /Show details for/ }).click()
      await crop(page, items, `forest-b2-${role}-${w.tag}-items-open`)
    }
    // The reply menu under Suppliers asked names every supplier: Edit reply for one whose prices are in.
    await asked.getByRole('button', { name: 'Enter a supplier reply' }).click({ timeout: 15_000 })
    await page.getByRole('menuitem', { name: `Edit reply, ${priced.indus.co.name}`, exact: true }).click()
    const reply = page.getByRole('dialog', { name: priced.indus.co.name })
    await expect(reply).toBeVisible()
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${DIR}/forest-b2-${role}-${w.tag}-reply-viewport.png` })
    await page.keyboard.press('Escape')
    await asked.getByRole('button', { name: 'Enter a supplier reply' }).click()
    await page.getByRole('menuitem', { name: `Enter reply, ${priced.hunza.co.name}`, exact: true }).click()
    const first = page.getByRole('dialog', { name: priced.hunza.co.name })
    await expect(first).toBeVisible()
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${DIR}/forest-b2-${role}-${w.tag}-reply-first-viewport.png` })
  }
  await c.close()
}

async function openPalette(page: Page) {
  await expect(async () => {
    const dialog = page.getByRole('dialog', { name: 'Search or jump to' })
    if (!(await dialog.isVisible())) {
      const btn = page.getByRole('button', { name: /^Search( or jump to)?$/ }).filter({ visible: true }).first()
      if (await btn.count()) await btn.click()
      else await page.keyboard.press('Control+k')
    }
    await expect(dialog).toBeVisible({ timeout: 1500 })
  }).toPass({ timeout: 15_000 })
}

/** (f)/(g): the palette searched for the supplier PO number, as an engineer (nothing) and as an admin (the PO). */
async function shotSearch(browser: Browser, w: Width, role: Role, letter: 'f' | 'g') {
  const c = await ctx(browser, w)
  const page = await c.newPage()
  await openAs(page, role, '/todo')
  await openPalette(page)
  const term = `PO-${poNumber}`
  const answered = page.waitForResponse(r => r.url().includes('/rpc/search_all') && (r.request().postData() ?? '').includes(String(poNumber)))
  await page.getByRole('dialog', { name: 'Search or jump to' }).getByRole('combobox').fill(term)
  await answered
  await page.waitForTimeout(800)
  await shot(page, `item3-${letter}-${role}-search-supplier-po-${w.tag}`)
  await page.screenshot({ path: `${DIR}/item3-${letter}-${role}-search-supplier-po-${w.tag}-viewport.png` })
  await c.close()
}

for (const w of [DESKTOP, PHONE]) {
  test(`item 2 (a) Suppliers to ask with item ticks @ ${w.tag}`, async ({ browser }) => shotA(browser, w))
  test(`item 2 (b)-(e) partly asked supplier @ ${w.tag}`, async ({ browser }) => shotBtoE(browser, w, 'all'))
  test(`item 3 (f) engineer search @ ${w.tag}`, async ({ browser }) => shotSearch(browser, w, 'engineer', 'f'))
  test(`item 3 (g) admin search @ ${w.tag}`, async ({ browser }) => shotSearch(browser, w, 'admin', 'g'))
}
test('item 2 (a) @ phone320', async ({ browser }) => shotA(browser, PHONE320))
for (const w of [DESKTOP, PHONE, TABLET, PHONE320]) {
  test(`forest b2 prices in, sales @ ${w.tag}`, async ({ browser }) => shotForest(browser, w, 'sales'))
}
test('forest b2 prices in, engineer @ desktop', async ({ browser }) => shotForest(browser, DESKTOP, 'engineer'))
test('forest b2 prices in, engineer @ phone375', async ({ browser }) => shotForest(browser, PHONE, 'engineer'))
test('item 2 (a) @ tablet768', async ({ browser }) => shotA(browser, TABLET))
test('item 2 (b)-(e) @ phone320', async ({ browser }) => shotBtoE(browser, PHONE320, 'all'))
