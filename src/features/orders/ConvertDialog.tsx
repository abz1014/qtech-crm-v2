import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileCheck2, ListChecks, Split, TriangleAlert, Truck, X } from 'lucide-react'
import { useSession, useSeesPrices } from '@/app/session'
import { formatAmount } from '@/lib/money'
import { mapPgError } from '@/lib/pgErrors'
import { cn } from '@/lib/utils'
import { Banner } from '@/ui/Banner'
import { InfoTip } from '@/ui/InfoTip'
import { Button } from '@/ui/Button'
import { Dialog, DialogContent } from '@/ui/Dialog'
import { Icon } from '@/ui/Icon'
import { Checkbox } from '@/ui/form/Checkbox'
import { Field, SourceNote } from '@/ui/form/Field'
import { NumberInput } from '@/ui/form/NumberInput'
import { TextField } from '@/ui/form/TextField'
import { Skeleton } from '@/ui/Skeleton'
import type { InquiryRow, RfqHeader } from '@/features/rfqs/api'
import { usePriceMemory, useQuoteItems } from '@/features/quotations/hooks'
import { readIssueDraft } from '@/features/quotations/lib/issueDraft'
import { useCompanyProfile } from '@/features/settings/hooks'
import { FALLBACK_PAYMENT_TERMS_DAYS } from '@/features/settings/companyProfile'
import { daysFromTermsText } from '@/features/orders/lib/termsDays'
import { useConvertRfq, useLastTerms, useNextOrderNumber, useRankedQuotes, useSupplierChoices } from '@/features/orders/hooks'
import { useQuotations } from '@/features/quotations/hooks'
import { quotationRef } from '@/features/quotations/lib/refs'
import { RankedPicker } from '@/features/orders/RankedPicker'
import { guessCommissioning, TYPED, type ConvertItem, type SupplierChoice, type TypedSupplier } from '@/features/orders/lib/convert'
import { CURRENCIES } from '@/features/orders/lib/currencies'
import { FindSupplier, type FoundSupplier } from '@/features/rfqs/FindSupplier'
import { Select } from '@/ui/form/Select'
import { SpecText } from '@/ui/SpecText'
import { orderTotals } from '@/features/orders/lib/orderMath'
import { qtyNumber, unitWord } from '@/lib/quantity'
import { prefillLines, priceWarnings, type PrefillQuote } from '@/features/orders/lib/sellPrefill'
import { forItem, priceTexts, type RankedQuote } from '@/features/orders/lib/ranking'
import { buildSplitPayload, checkSplit, hasFreeQuote, isSplit, orderLineCount, type Part, type SplitCheck } from '@/features/orders/lib/splitConvert'
import { orderRef } from '@/lib/refs'

/*
 * "Mark won" (O01 + O08; g2-ranking-split.html frames "Convert dialog, nothing changed / splitting an item / parts that do not add up").
 * One confirm creates the order through convert_rfq_to_order with an id made here, so a double submit (a double click, Enter twice, a
 * retry after a dropped connection) creates one order. Afterwards the order opens.
 *
 * NO SUPPLIER IS CHOSEN FOR THE PERSON (owner decision 2026-10-29: "I don't want the software to select a supplier for us"). Every item
 * with a quote starts on "Choose a supplier"; Create order waits until each ticked line has one, picked from its list of quotes (the list
 * lists each item's quotes by supplier name, with prices and no mark, rank or reason). An item nobody quoted needs no supplier. Splitting an item's quantity across
 * suppliers is opt-in, and a new part also starts on "Choose a supplier".
 * QUOTE FIRST (owner, 24 Nov 2026): no supplier reply needs to be entered. "Another supplier" on any line searches every company
 * (or adds a new one) and takes the price that supplier quoted, with its currency (optional, for the PO and the margin). Lines can go
 * to different suppliers. The supplier orders are made per supplier and currency (0146).
 *
 * FE-2 entry burden, listed for the commit:
 *   required     nothing when a price is known. Every ticked line is sold at a price confirmed here, pre-filled from the latest issued
 *                quotation, else the Issue quotation draft or the customer's price memory (sellPrefill.ts). A ticked line with no price
 *                asks for one, typed from the owner's costing sheet; the CRM never computes a sell price. Typed prices are not written back.
 *   required     a supplier chosen on every ticked line that has quotes (one tap on the list), a selling price per ticked line.
 *   pre-filled   the payment terms (the company's last order), prices, delivery and the rest from the RFQ, the date (today) and the
 *                owner (the RFQ's). Never the supplier.
 *   optional     the customer PO number (it can be added from the order later), a different supplier on any line, splitting an item.
 *   interactions Mark won (1), a supplier per line (2 each: open the list, pick), Create order. When one supplier takes the whole
 *                order, "Use for all lines" (1) puts the supplier of one line on every line that has none yet: its own quote on a
 *                line it quoted, else as Another supplier with the price left for later. Lines already set are left alone.
 *                Another supplier lists the suppliers asked on this RFQ first, so the usual one is picked without typing. A split adds: Split this item (1), the
 *                supplier picker and a supplier for the new part (2) and one quantity typed. The first part takes the remainder.
 *   not blocked  parts that do not add up to the RFQ quantity: a warning only (the backend allows a partial order). A part with no
 *                quantity yet holds Create order, because a line of nothing cannot be ordered.
 */

type Props = {
  rfq: RfqHeader
  /** The suppliers asked on this RFQ, listed first when Another supplier is searched. */
  inquiries?: readonly InquiryRow[]
  /** Passed by the caller; the ranking replaces the old client-side lowest-quote rule, so it is no longer read here. */
  rates?: unknown
  onClose: () => void
}

// Sized for 16px text (UX foundation review): the tick takes its own width, then shares of the row in the proportions the old fixed
// tracks had at 1080 (item 1.25, qty 0.45, buy from 1.55, supplier price 0.9, sell at 1.35), so the quantity, a supplier price with
// its currency and our net price still fit, and the row scales with the dialog like Issue quotation's lines.
const GRID = 'lg:grid lg:grid-cols-[auto_minmax(0,1.25fr)_minmax(0,0.45fr)_minmax(0,1.55fr)_minmax(0,0.9fr)_minmax(0,1.35fr)] lg:items-start lg:gap-x-3'
/** The state of a supplier picker nobody has used: nothing is chosen for the person. */
const UNCHOSEN = ''
const EXTRAS = [
  { value: TYPED, label: 'Another supplier' },
  { value: 'none', label: 'Not sourced yet' },
  { value: 'service', label: 'Service, no supplier' },
]

export function ConvertDialog(props: Props) {
  // Prices are for admin and sales; an engineer can reach ?won=1 by address, and gets nothing.
  const sees = useSeesPrices()
  const { onClose } = props
  useEffect(() => {
    if (!sees) onClose()
  }, [sees, onClose])
  return sees ? <ConvertDialogBody {...props} /> : null
}

const MAX_AMOUNT = 999_999_999_999.99
const MAX_PAISA = 99_999_999_999_999

function ConvertDialogBody({ rfq, inquiries, onClose }: Props) {
  const navigate = useNavigate()
  const session = useSession()
  const role = session.status === 'signed-in' ? session.user.role : ''
  const itemsQ = useQuoteItems(rfq.id, true)
  const rankQ = useRankedQuotes(rfq.id, role)
  const termsQ = useLastTerms(rfq.company.id, true)
  const profileQ = useCompanyProfile()
  const defaultTerms = profileQ.data?.default_payment_terms_days ?? FALLBACK_PAYMENT_TERMS_DAYS
  const quotesQ = useQuotations(rfq.id)
  const memoryQ = usePriceMemory(rfq.id, true)
  /** Prices typed in Issue quotation and never issued, kept by this tab. */
  const draftPrices = useMemo(() => readIssueDraft(rfq.id)?.prices ?? null, [rfq.id])
  const nextNo = useNextOrderNumber(true)
  const convert = useConvertRfq(rfq.id)
  /** Made once per open dialog and kept for any retry: the database returns the same order for the same id. */
  const orderId = useRef(crypto.randomUUID())
  const submitting = useRef(false)

  const items: ConvertItem[] = useMemo(
    () => (itemsQ.data ?? []).map(i => ({ id: i.id, description: i.description, qty: i.qty, unit: i.unit, quotedUnitPriceNet: i.quotedUnitPriceNet, brandName: i.brandName, familyName: i.familyName })),
    [itemsQ.data],
  )
  const ranked = useMemo<readonly RankedQuote[]>(() => rankQ.data ?? [], [rankQ.data])
  const byItem = useMemo(() => Object.fromEntries(items.map(i => [i.id, forItem(ranked, i.id)])) as Record<string, RankedQuote[]>, [items, ranked])

  const [choices, setChoices] = useState<Record<string, SupplierChoice>>({})
  const [splits, setSplits] = useState<Record<string, Part[]>>({})
  /** "Another supplier" lines: the supplier found or added, and the price it quoted. */
  const [typedSup, setTypedSup] = useState<Record<string, TypedSupplier>>({})
  const supplierChoices = useSupplierChoices(true)
  const patchTyped = (id: string, patch: Partial<TypedSupplier>) => setTypedSup(t => (t[id] ? { ...t, [id]: { ...t[id], ...patch } } : t))
  /** The suppliers asked on this RFQ, once each, for the top of the Another supplier search. */
  const asked = useMemo<FoundSupplier[]>(() => {
    const seen = new Map<string, FoundSupplier>()
    for (const r of inquiries ?? []) if (!seen.has(r.supplierId)) seen.set(r.supplierId, { id: r.supplierId, name: r.supplierName, city: r.supplierCity ?? r.supplierCountry ?? null })
    return [...seen.values()]
  }, [inquiries])
  const [po, setPo] = useState('')
  const [terms, setTerms] = useState<number | null>(null)
  const [termsTouched, setTermsTouched] = useState(false)
  /** null until the person taps it: the toggle then follows the guess from the lines. */
  const [needsTouched, setNeedsTouched] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  /** What the person ticked or typed over the pre-fill. A line absent here follows sellPrefill. */
  const [ticks, setTicks] = useState<Record<string, boolean>>({})
  const [typed, setTyped] = useState<Record<string, number | null>>({})
  /** Set by the first press of Create order that finds something missing; the message then follows the form as it is fixed. */
  const [pressed, setPressed] = useState(false)

  /** Payment terms typed once: the days written on the latest quotation win over the last order's (entry-burden J5/J7). */
  const quotedDays = daysFromTermsText(quotesQ.data?.[0]?.paymentTerms)
  useEffect(() => {
    if (termsTouched) return
    if (quotedDays !== null) setTerms(quotedDays)
    else if (termsQ.data) setTerms(termsQ.data.days)
  }, [termsQ.data, termsTouched, quotedDays])

  /** What an item is assigned to when nobody chooses: NOTHING (UNCHOSEN) when it has quotes; an item nobody quoted has no supplier to choose. */
  const defaultOf = (id: string): SupplierChoice => ((byItem[id] ?? []).length > 0 ? UNCHOSEN : 'none')
  const choiceOf = (id: string): SupplierChoice => choices[id] ?? defaultOf(id)
  const effective = Object.fromEntries(items.map(i => [i.id, choiceOf(i.id)])) as Record<string, SupplierChoice>
  const checks: Record<string, SplitCheck | null> = Object.fromEntries(items.map(i => [i.id, isSplit(splits[i.id]) ? checkSplit(i.qty, splits[i.id]) : null]))
  const anyIncomplete = Object.values(checks).some(c => c?.incomplete)

  const gstOf = (id: string) => itemsQ.data?.find(q => q.id === id)?.gstRate ?? 18

  /** The latest issued quotation revision the order follows: "QT-26-0058 R1", with its lines. */
  const latest = (() => {
    const qs = quotesQ.data ?? []
    if (qs.length === 0) return null
    const last = qs.reduce((x, y) => (y.revision > x.revision ? y : x))
    const first = qs.find(q => q.revision === 0) ?? last
    return { ref: quotationRef(last.number, first.issuedOn, last.revision, last.code), lines: last.lines }
  })()
  const latestQuote = latest?.ref ?? null

  /** The quote an item is assigned to (a split item: its first part), as sellPrefill reads it. */
  const quoteOf = (id: string): PrefillQuote | undefined => {
    const lineId = isSplit(splits[id]) ? splits[id][0].lineId : choiceOf(id)
    const q = (byItem[id] ?? []).find(x => x.lineId === lineId)
    return q ? { currency: q.currency, price: q.price, pkrUnitPrice: q.row.pkr_unit_price ?? null, legacyFlags: q.legacyFlags } : undefined
  }
  const pre = prefillLines({
    items: items.map(i => ({ id: i.id, qty: i.qty })),
    latest,
    draft: draftPrices,
    memory: (memoryQ.data ?? []).map(m => ({
      itemId: m.itemId,
      quotedPrice: m.quotedPrice,
      quotedRef: m.quotedNumber !== null && m.quotedOn ? quotationRef(m.quotedNumber, m.quotedOn, m.quotedRevision ?? undefined, m.quotedCode) : null,
      quotedOn: m.quotedOn,
      soldPrice: m.soldPrice,
      soldOrderNumber: m.soldOrderNumber,
      soldOn: m.soldOn,
    })),
    quoteOf,
  })
  const included = (id: string) => ticks[id] ?? pre[id]?.include ?? false
  const priceOf = (id: string): number | null => (id in typed ? typed[id] : (pre[id]?.price ?? null))
  /** Only ticked lines are ordered, each at the price confirmed here. */
  const ordered = items.filter(it => included(it.id))
  const confirmed = Object.fromEntries(items.map(it => [it.id, priceOf(it.id)])) as Record<string, number | null>
  const totals = orderTotals(ordered.filter(it => (confirmed[it.id] ?? 0) > 0).map(it => ({ qty: checks[it.id]?.total ?? it.qty, unitPriceNet: confirmed[it.id] as number, gstRate: gstOf(it.id) })))
  const lineCount = orderLineCount(ordered, splits)

  const setPrice = (id: string, raw: number | null) => {
    // Money is kept to 2 places, so 0.001 and 0.004 are 0.00: refuse what the stored price will be, not what was typed.
    const v = raw === null ? null : Math.round(raw * 100) / 100
    setTyped(t => ({ ...t, [id]: v }))
    if (v !== null && v > 0 && !included(id)) setTicks(t => ({ ...t, [id]: true }))
  }

  /** What stops Create order, in the order the person meets it: the message, and the control to take them to. */
  const problem = ((): { message: string; focusId?: string; line?: string } | null => {
    if (ordered.length === 0) return { message: 'Tick at least one line to create the order.', focusId: items[0] ? `convert-include-${items[0].id}` : undefined }
    for (const it of ordered) {
      const n = items.indexOf(it) + 1
      const parts = splits[it.id]
      if (isSplit(parts)) {
        const p = parts.findIndex(x => x.lineId === UNCHOSEN)
        if (p >= 0) return { message: `Choose the supplier for part ${p + 1} of line ${n}.`, focusId: `convert-supplier-${it.id}-${p + 1}`, line: it.id }
      } else if (effective[it.id] === UNCHOSEN) {
        return { message: `Choose the supplier for line ${n}.`, focusId: `convert-supplier-${it.id}`, line: it.id }
      } else if (effective[it.id] === TYPED && !typedSup[it.id]) {
        return { message: `Search or add the supplier for line ${n}.`, focusId: `convert-supplier-${it.id}`, line: it.id }
      }
      const price = confirmed[it.id]
      if (price === null || price === undefined || !(price > 0)) return { message: `Type a selling price for line ${n}.`, focusId: `convert-price-${it.id}`, line: it.id }
      if (price > MAX_AMOUNT) return { message: `The price of line ${n} is too large. A unit price can be at most PKR 999,999,999,999.99.`, focusId: `convert-price-${it.id}`, line: it.id }
    }
    if (totals.net * 100 > MAX_PAISA || totals.gst * 100 > MAX_PAISA) return { message: 'The order total is too large. Check the prices and quantities.' }
    if (anyIncomplete) return { message: 'Type a quantity for every part of a split item.' }
    return null
  })()

  /** The legs this will make: one per supplier and currency. */
  const legs: string[] = (() => {
    const seen = new Map<string, string>()
    for (const it of ordered) {
      const lineIds = isSplit(splits[it.id]) ? splits[it.id].map(p => p.lineId) : [effective[it.id]]
      for (const lid of lineIds) {
        const t = lid === TYPED ? typedSup[it.id] : undefined
        if (t) {
          const ccy = t.price !== null ? t.currency : ''
          seen.set(`${t.id}:${ccy}`, ccy ? `${t.name} (${ccy})` : t.name)
          continue
        }
        const q = (byItem[it.id] ?? []).find(x => x.lineId === lid)
        if (q) seen.set(`${q.supplierId}:${q.currency}`, `${q.supplierName} (${q.currency})`)
      }
    }
    return [...seen.values()]
  })()

  const guess = guessCommissioning(
    ordered.map(it => ({ number: items.indexOf(it) + 1, description: it.description, familyName: it.familyName })),
    effective,
    Object.fromEntries(items.map((it, i) => [i + 1, it.id])),
  )
  const needs = needsTouched ?? guess.needs
  const ready = itemsQ.isSuccess && rankQ.isSuccess
  const busy = convert.isPending

  /** The supplier a whole (not split) line is set to, or null when it has none yet. */
  const supplierOfLine = (id: string): { id: string; name: string; currency: string } | null => {
    if (isSplit(splits[id])) return null
    const c = choiceOf(id)
    if (c === TYPED) return typedSup[id] ?? null
    const q = (byItem[id] ?? []).find(x => x.lineId === c)
    return q ? { id: q.supplierId, name: q.supplierName, currency: q.currency } : null
  }
  /** A line nobody has set: still on "Choose a supplier", Another supplier with nobody found, or a line nobody quoted left as it started. */
  const hasNoSupplier = (id: string) => {
    if (isSplit(splits[id])) return false
    const c = choiceOf(id)
    return c === UNCHOSEN || (c === TYPED && !typedSup[id]) || (c === 'none' && !(id in choices))
  }
  /** Puts the supplier of one line on every line with none yet: its own quote where it quoted the item, else as Another supplier. */
  const fillAllLines = (fromId: string) => {
    const src = supplierOfLine(fromId)
    if (!src) return
    const nextChoices: Record<string, SupplierChoice> = {}
    const nextTyped: Record<string, TypedSupplier> = {}
    for (const it of items) {
      if (it.id === fromId || !hasNoSupplier(it.id)) continue
      const q = (byItem[it.id] ?? []).find(x => x.supplierId === src.id)
      if (q) nextChoices[it.id] = q.lineId
      else {
        nextChoices[it.id] = TYPED
        nextTyped[it.id] = { id: src.id, name: src.name, currency: CURRENCIES.includes(src.currency) ? src.currency : 'PKR', price: null }
      }
    }
    setChoices(c => ({ ...c, ...nextChoices }))
    setTypedSup(t => ({ ...t, ...nextTyped }))
  }

  const split = (itemId: string) => {
    const qs = byItem[itemId] ?? []
    setSplits(s => {
      const parts: Part[] = s[itemId] ? [...s[itemId]] : [{ key: crypto.randomUUID(), lineId: choiceOf(itemId), qty: null }]
      // The new part starts with no supplier: the person picks it.
      if (!hasFreeQuote(qs, new Set(parts.map(p => p.lineId)))) return s
      return { ...s, [itemId]: [...parts, { key: crypto.randomUUID(), lineId: UNCHOSEN, qty: undefined }] }
    })
  }
  const patchPart = (itemId: string, key: string, patch: Partial<Part>) =>
    setSplits(s => ({ ...s, [itemId]: (s[itemId] ?? []).map(p => (p.key === key ? { ...p, ...patch } : p)) }))
  const removePart = (itemId: string, key: string) => {
    const rest = (splits[itemId] ?? []).filter(p => p.key !== key)
    if (rest.length >= 2) {
      setSplits(s => ({ ...s, [itemId]: rest.map((p, i) => (i === 0 && p.qty === undefined ? { ...p, qty: null } : p)) }))
      return
    }
    setChoices(c => ({ ...c, [itemId]: rest[0]?.lineId ?? 'none' }))
    setSplits(s => Object.fromEntries(Object.entries(s).filter(([k]) => k !== itemId)))
  }

  const submit = async () => {
    if (!ready || submitting.current) return
    if (problem) {
      setPressed(true)
      if (problem.focusId) {
        const id = problem.focusId
        requestAnimationFrame(() => document.getElementById(id)?.focus())
      }
      return
    }
    submitting.current = true
    setError(null)
    try {
      const id = await convert.mutateAsync({
        orderId: orderId.current,
        rfqId: rfq.id,
        items: buildSplitPayload(ordered, effective, confirmed, splits, typedSup),
        customerPo: po.trim() || null,
        paymentTermsDays: terms,
        needsCommissioning: needs,
      })
      navigate(`/orders/${id}`)
    } catch (err) {
      setError(mapPgError(err, { entity: 'order' }).message)
      submitting.current = false
    }
  }

  const context = (
    <>
      {rfq.company.name} · {ordered.length} {ordered.length === 1 ? 'line' : 'lines'}
      {totals.gross > 0 ? (
        <>
          {' '}
          · gross PKR <span className="num">{formatAmount(totals.gross)}</span>
        </>
      ) : null}
    </>
  )

  /** What we pay for the line, in the currency the supplier quoted (no PKR estimate: the owner asked for PKR only on request). */
  const supplierCell = (q: RankedQuote | undefined) => (
    <div className="num text-sm lg:text-right">
      {q ? (
        priceTexts(q).price
      ) : (
        // No supplier chosen yet: nothing to show (a lone dash under the select read as a missing value). Screen readers still hear it.
        <span className="sr-only">No supplier chosen yet</span>
      )}
    </div>
  )

  /** What we sell at: one confirmed price per item, typed over a pre-fill that says where it came from. */
  const sellCell = (it: ConvertItem, n: number) => {
    const p = pre[it.id]
    const on = included(it.id)
    const edited = it.id in typed
    const price = confirmed[it.id]
    const empty = price === null || !(price > 0)
    const bad = pressed && problem?.line === it.id
    const warns = on ? [...(p?.warnings ?? []), ...priceWarnings(price, quoteOf(it.id))] : []
    return (
      <div className="grid min-w-0 gap-1">
        <label htmlFor={`convert-price-${it.id}`} className="text-sm font-medium lg:sr-only">
          Sell at, net
        </label>
        <NumberInput
          id={`convert-price-${it.id}`}
          value={price}
          onChange={v => setPrice(it.id, v)}
          aria-label={`Selling price, line ${n}`}
          aria-invalid={bad || undefined}
          prefix={<span className="text-sm text-fg-muted">PKR</span>}
          placeholder="Type it"
          data-testid={`convert-price-${n}`}
        />
        {!on && p?.notIn ? <span className="text-base text-fg-2" data-testid={`convert-item-${n}-not-in`}>{p.notIn}. Tick it to add it.</span> : null}
        {on && empty ? <span className="text-base text-fg-2">{edited ? 'Enter the selling price.' : p?.sourceText ?? ''}</span> : null}
        {!empty && p?.source !== 'none' ? (
          <span className="text-base" data-testid={`convert-price-${n}-source`}>
            <SourceNote source={p?.sourceText ?? ''} edited={edited} />
          </span>
        ) : null}
        {!empty && edited ? <span className="sr-only">Entered manually</span> : null}
        {p?.qtyNote && on ? <span className="text-base text-fg-2">{p.qtyNote}</span> : null}
        {warns.map(w => (
          <span key={w} className="flex items-start gap-2 text-base text-tone-warning-fg" data-testid={`convert-item-${n}-warning`}>
            <Icon icon={TriangleAlert} size="sm" className="mt-1 shrink-0" />
            <span>{w}</span>
          </span>
        ))}
      </div>
    )
  }

  return (
    <Dialog open busy={busy} onOpenChange={o => (o ? null : onClose())}>
      <DialogContent
        title="Mark won"
        titleChip={latestQuote ? <span className="num rounded-pill border border-line-strong px-2 text-xs text-fg-2">{latestQuote}</span> : undefined}
        context={itemsQ.isSuccess ? context : rfq.company.name}
        icon={FileCheck2}
        className="md:w-[min(67.5rem,calc(100vw-2rem))]"
        lead={itemsQ.isSuccess && ordered.length > 0 ? `Creates ${lineCount} order ${lineCount === 1 ? 'line' : 'lines'}.` : undefined}
        footer={
          <>
            <Button data-cancel onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button variant="primary" icon={FileCheck2} busy={busy} busyLabel="Creating" disabled={!ready || anyIncomplete} onClick={() => void submit()}>
              Create order
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <p className="flex items-center gap-1 text-sm text-fg-2">
            <span>
              Creates order {nextNo.data ? <b className="num font-medium">{orderRef(nextNo.data)}</b> : 'a new order'}, each item with the supplier chosen for it.
            </span>
            <InfoTip label="How the order is made">
              No supplier is chosen automatically. Pick one for each item from its supplier prices, or choose Another supplier and type the price it quoted. Use for all lines puts the same supplier on every line that has none yet. Items can go to different suppliers. Prices and terms copy from the quotation.
            </InfoTip>
          </p>

          {itemsQ.isPending || rankQ.isPending ? (
            <div role="status" className="grid gap-2" aria-busy="true" aria-label="Loading the lines">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : itemsQ.isError || rankQ.isError ? (
            <Banner
              tone="danger"
              title="The lines could not be loaded"
              action={
                <Button
                  onClick={() => {
                    void itemsQ.refetch()
                    void rankQ.refetch()
                  }}
                >
                  Try again
                </Button>
              }
            >
              Nothing was changed.
            </Banner>
          ) : items.length === 0 ? (
            <Banner tone="warning" title="This RFQ has no lines">
              Add the items to the RFQ first.
            </Banner>
          ) : (
            <div className="overflow-hidden rounded-control border" role="group" aria-label="Suppliers by line">
              <div className={cn('hidden border-b bg-canvas px-4 py-2 text-sm font-semibold leading-snug text-fg-muted', GRID)}>
                <span><span className="sr-only">Include</span></span>
                <span>Item</span>
                <span className="text-right">Qty</span>
                <span>Buy from</span>
                <span className="text-right">Supplier price</span>
                <span className="text-right">Sell at, net</span>
              </div>
              {items.map((it, idx) => {
                const n = idx + 1
                const qs = byItem[it.id] ?? []
                const parts = splits[it.id]
                const isSplitItem = isSplit(parts)
                const chk = checks[it.id]
                const choice = choiceOf(it.id)
                const q = qs.find(x => x.lineId === choice)
                const canSplit = qs.length >= 2 && (isSplitItem ? hasFreeQuote(qs, new Set(parts.map(p => p.lineId))) : choice !== 'none' && choice !== 'service' && choice !== UNCHOSEN && choice !== TYPED)
                const typed = choice === TYPED ? typedSup[it.id] : undefined
                const lineSupplier = supplierOfLine(it.id)
                const emptyLines = lineSupplier ? items.filter(o => o.id !== it.id && hasNoSupplier(o.id)).length : 0
                return (
                  <div key={it.id} className="border-t border-line-strong first:border-t-0" data-testid={`convert-item-${n}`}>
                    <div className={cn('grid gap-2 px-4 py-3 text-sm leading-5', GRID)}>
                      <div className="flex items-start gap-2 lg:contents">
                        <Checkbox
                          id={`convert-include-${it.id}`}
                          aria-label={`Include line ${n}`}
                          checked={included(it.id)}
                          onCheckedChange={v => setTicks(t => ({ ...t, [it.id]: v === true }))}
                        />
                        <span className="num pt-px text-fg-muted lg:hidden">{n}</span>
                      </div>
                      <div className="grid min-w-0 gap-[0.125rem]">
                        <b className="font-medium">
                          <span className="num hidden text-fg-muted lg:inline">{n}. </span>
                          <SpecText>{it.description}</SpecText>
                        </b>
                        {[it.brandName, it.familyName].filter(Boolean).length > 0 ? <span className="text-xs text-fg-muted">{[it.brandName, it.familyName].filter(Boolean).join(' · ')}</span> : null}
                        {isSplitItem ? <span className="text-xs text-fg-2">split across {parts.length} suppliers</span> : null}
                      </div>
                      <span className="num text-sm lg:pt-2 lg:text-right">
                        {qtyNumber(it.qty)}
                        <span className="text-fg-muted"> {unitWord(it.qty, it.unit)}</span>
                      </span>
                      {isSplitItem ? (
                        <>
                          <span className="text-xs text-fg-muted lg:pt-1">
                            Parts below must add up to <span className="num">{it.qty}</span>
                          </span>
                          <span />
                          {sellCell(it, n)}
                        </>
                      ) : (
                        <>
                          <RankedPicker
                            id={`convert-supplier-${it.id}`}
                            label={`Supplier for line ${n}`}
                            value={choice}
                            quotes={qs}
                            extras={EXTRAS.filter(e => e.value !== 'none' || qs.length !== 1)}
                            onChange={v => setChoices(c => ({ ...c, [it.id]: v }))}
                          />
                          {typed ? (
                            <div className="num text-sm lg:text-right" data-testid={`convert-item-${n}-typed-price`}>
                              {typed.price !== null ? `${typed.currency} ${formatAmount(typed.price)}` : <span className="text-fg-muted">Price later</span>}
                            </div>
                          ) : (
                            supplierCell(q)
                          )}
                          {sellCell(it, n)}
                        </>
                      )}
                    </div>

                    {!isSplitItem && choice === TYPED ? (
                      <div className="grid gap-3 border-t border-dashed border-line-input bg-canvas px-4 pb-3 pt-2 text-sm" data-testid={`convert-item-${n}-another`}>
                        {typed ? (
                          <div className="flex flex-wrap items-end gap-3">
                            <div className="grid min-w-0 gap-1">
                              <span className="text-sm text-fg-muted">Supplier</span>
                              <span className="flex flex-wrap items-center gap-2">
                                <b className="font-medium [overflow-wrap:anywhere]">{typed.name}</b>
                                <Button size="sm" variant="quiet" onClick={() => setTypedSup(t => Object.fromEntries(Object.entries(t).filter(([k]) => k !== it.id)))} aria-label={`Change the supplier, line ${n}`}>
                                  Change
                                </Button>
                              </span>
                            </div>
                            <Field label="Currency" className="w-[8rem]">
                              <Select value={typed.currency} onChange={e => patchTyped(it.id, { currency: e.target.value })} options={CURRENCIES.map(c => ({ value: c, label: c }))} aria-label={`Supplier currency, line ${n}`} />
                            </Field>
                            <Field label="Their unit price" requirement="optional" className="w-[12rem]">
                              <NumberInput value={typed.price} onChange={v => patchTyped(it.id, { price: v === null ? null : Math.max(0, v) })} aria-label={`Supplier unit price, line ${n}`} data-testid={`convert-typed-price-${n}`} />
                            </Field>
                          </div>
                        ) : (
                          <FindSupplier
                            suggested={asked}
                            suggestedMeta="Asked for this RFQ"
                            onPick={f => {
                              const last = supplierChoices.data?.find(c => c.id === f.id)?.lastCurrency
                              setTypedSup(t => ({ ...t, [it.id]: { id: f.id, name: f.name, currency: last && CURRENCIES.includes(last) ? last : 'PKR', price: null } }))
                            }}
                          />
                        )}
                      </div>
                    ) : null}

                    {isSplitItem
                      ? parts.map((p, i) => {
                          const pq = qs.find(x => x.lineId === p.lineId)
                          const qty = chk?.qtys[i] ?? 0
                          const auto = p.qty === null
                          return (
                            <div
                              key={p.key}
                              className={cn('grid gap-2 border-t border-dashed border-line-input bg-canvas px-4 pb-3 pt-2 text-sm', GRID)}
                              data-testid={`convert-item-${n}-part-${i + 1}`}
                            >
                              <span aria-hidden="true" className="hidden lg:block" />
                              <div className="grid min-w-0 content-start justify-items-start gap-[0.125rem] text-xs text-fg-muted">
                                <span>
                                  Part {i + 1} of {parts.length}
                                </span>
                                {i > 0 ? (
                                  <Button size="sm" variant="quiet" icon={X} onClick={() => removePart(it.id, p.key)} aria-label={`Remove part ${i + 1}, line ${n}`}>
                                    Remove part
                                  </Button>
                                ) : null}
                              </div>
                              <div className="grid justify-items-end gap-[0.125rem]">
                                <NumberInput
                                  value={p.qty === undefined ? null : qty}
                                  onChange={v => patchPart(it.id, p.key, { qty: v === null ? (i === 0 ? null : undefined) : v })}
                                  aria-label={`Quantity, part ${i + 1}, line ${n}`}
                                  className={cn('w-16', auto && 'border-dashed bg-sunken')}
                                />
                                <span className="text-xs leading-snug text-fg-muted">{auto ? 'remainder, auto' : p.qty === undefined ? 'type it' : 'typed'}</span>
                              </div>
                              <RankedPicker
                                id={`convert-supplier-${it.id}-${i + 1}`}
                                label={`Supplier for part ${i + 1}, line ${n}`}
                                value={p.lineId}
                                quotes={qs}
                                usedLineIds={new Set(parts.filter(x => x.key !== p.key).map(x => x.lineId))}
                                usedNote="A supplier used by another part of this item cannot be picked twice. Supplier prices from other suppliers can be added from the RFQ."
                                header={`Supplier prices for item ${n}, with the reason`}
                                onChange={v => patchPart(it.id, p.key, { lineId: v })}
                              />
                              {supplierCell(pq)}
                              <div className="num text-sm lg:text-right">
                                {confirmed[it.id] ? formatAmount(confirmed[it.id] as number) : <span className="text-fg-muted">—</span>}
                                <span className="block text-xs text-fg-muted">same price</span>
                              </div>
                            </div>
                          )
                        })
                      : null}

                    {isSplitItem && chk ? (
                      <>
                        {chk.mismatch && !chk.incomplete ? (
                          <div role="alert" className="mx-4 mb-3 flex items-start gap-3 rounded-row border border-tone-warning-fg/30 bg-tone-warning-bg px-3 py-2 text-xs">
                            <Icon icon={TriangleAlert} size="sm" className="mt-px text-tone-warning-fg" />
                            <span>
                              <b className="font-medium">
                                Parts add up to {chk.total}, but the item is {it.qty}.
                              </b>{' '}
                              Check the quantities. Nothing is blocked. The order can still be created, and {chk.total > it.qty ? 'the extra is ordered as typed' : 'only what is typed is ordered'}.
                            </span>
                          </div>
                        ) : null}
                        <div className="flex flex-wrap gap-x-5 gap-y-1 border-t bg-sunken px-4 py-3 text-sm">
                          <span data-testid={`convert-item-${n}-sum`}>
                            Parts:{' '}
                            <span className="num font-medium">
                              {chk.qtys.join(' + ')} = {chk.total}
                            </span>{' '}
                            of <span className="num font-medium">{it.qty}</span>
                          </span>
                          <span className="text-xs text-fg-muted">
                            {chk.incomplete ? 'Type a quantity for every part to create the order.' : 'Each part becomes its own line with its supplier, at the same selling price.'}
                          </span>
                        </div>
                      </>
                    ) : null}

                    {lineSupplier && emptyLines > 0 ? (
                      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 pt-1" data-testid={`convert-item-${n}-use-for-all`}>
                        <Button size="sm" icon={ListChecks} onClick={() => fillAllLines(it.id)} aria-label={`Use for all lines, from line ${n}`}>
                          Use for all lines
                        </Button>
                        <span className="text-xs text-fg-muted">
                          Puts {lineSupplier.name} on the {emptyLines === 1 ? 'other line' : `${emptyLines} other lines`} with no supplier yet. Lines already set stay as they are.
                        </span>
                      </div>
                    ) : null}

                    {canSplit ? (
                      <div className="flex flex-wrap items-center gap-2 px-4 pb-3 pt-1">
                        <Button size="sm" icon={Split} onClick={() => split(it.id)} aria-label={`Split this item, line ${n}`}>
                          Split this item
                        </Button>
                        <span className="text-xs text-fg-muted">Adds a part. Choose its supplier and enter its quantity. The first part takes the rest.</span>
                      </div>
                    ) : null}
                  </div>
                )
              })}
              <div className="grid justify-end gap-1 border-t bg-canvas px-4 py-3 text-sm" role="group" aria-label="Order totals">
                <div className="flex justify-between gap-8">
                  <span className="text-fg-muted">Net</span>
                  <span className="num">{formatAmount(totals.net)}</span>
                </div>
                <div className="flex justify-between gap-8">
                  <span className="text-fg-muted">GST</span>
                  <span className="num">{formatAmount(totals.gst)}</span>
                </div>
                <div className="flex justify-between gap-8 font-medium">
                  <span>Gross</span>
                  <span className="num">{formatAmount(totals.gross)}</span>
                </div>
              </div>
            </div>
          )}

          {pressed && problem ? (
            <Banner tone="danger" title={problem.message} className="text-base">
              Nothing was created.
            </Banner>
          ) : null}

          {itemsQ.isSuccess && rankQ.isSuccess && legs.length > 0 ? (
            <p className="flex items-center gap-2 text-xs text-fg-muted">
              <Icon icon={Truck} size="sm" />
              <span>
                {legs.length === 1 ? '1 supplier order' : `${legs.length} supplier orders`}: {legs.join(', ')}.
              </span>
            </p>
          ) : null}

          <Checkbox
            label="Needs commissioning"
            help={needsTouched === null && guess.reason ? `Set because ${guess.reason}. Plans the engineer's job and holds the invoice reminder until it is done.` : "Plans the engineer's job and holds the invoice reminder until it is done."}
            checked={needs}
            onCheckedChange={v => setNeedsTouched(v === true)}
          />

          <Field label="Customer PO number" requirement="optional" help="Add it from the order later if it has not arrived.">
            <TextField value={po} onChange={e => setPo(e.target.value)} placeholder="e.g. 4500123456" autoComplete="off" />
          </Field>

          <Field
            label="Payment terms"
            requirement="optional"
            // To collect is a money page the engineer never sees (DECISIONS 2026-10-13), so it is not named to them.
            help={`Days the customer has to pay after the invoice.${role === 'engineer' ? '' : ' To collect marks it late after that.'}`}
            source={
              quotedDays !== null && !termsTouched
                ? 'from the quotation'
                : termsQ.data && !termsTouched
                  ? `from the last order, ${orderRef(termsQ.data.orderNumber)}`
                  : !termsTouched && terms === null && termsQ.isSuccess
                    ? `default terms, ${defaultTerms} days`
                    : undefined
            }
            edited={termsTouched}
          >
            <NumberInput
              value={terms}
              onChange={v => {
                setTermsTouched(true)
                setTerms(v === null ? null : Math.max(0, Math.round(v)))
              }}
              suffix="days from invoice"
              placeholder={`${defaultTerms} (default)`}
              aria-label="Payment terms in days"
            />
          </Field>

          {error ? (
            <Banner tone="danger" title="The order could not be created">
              {error} Nothing was created twice: pressing Create order again is safe.
            </Banner>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
