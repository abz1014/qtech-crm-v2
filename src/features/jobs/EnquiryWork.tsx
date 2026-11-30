import { Suspense, useId, useMemo, useState, type ReactNode } from 'react'
import { MessageCircleQuestion, Paperclip, Plus, X, type LucideIcon } from 'lucide-react'
import { useSeesPrices, useSession } from '@/app/session'
import { businessToday } from '@/lib/dates'
import { useChannelPreference } from '@/lib/useChannelPreference'
import { lazyWithReload } from '@/lib/importWithReload'
import { lazyDialog } from '@/lib/lazyDialog'
import { rfqRef } from '@/lib/refs'
import { Button } from '@/ui/Button'
import { FoldRow } from '@/ui/FoldRow'
import { FOLD_CARD } from '@/ui/card'
import { MessageActions } from '@/ui/MessageActions'
import { Skeleton } from '@/ui/Skeleton'
import { DetailPanel } from '@/features/rfqs/DetailPanel'
import { ItemsPanel } from '@/features/rfqs/ItemsPanel'
import type { InquiryRow, RfqHeader, RfqItemRow } from '@/features/rfqs/api'
import { useClarifications, useFxLatest, useRfqAttachments, useRfqHeader, useRfqInquiries, useRfqItems, useSupplierCandidates, useSupplierMemory } from '@/features/rfqs/hooks'
import { toRateTable } from '@/features/rfqs/lib/comparePrices'
import { anyReplyEntered, isAsked, showBoard, type BoardFilter } from '@/features/rfqs/lib/coverage'
import { quotationSent } from '@/features/rfqs/lib/nextAction'
import type { SuggestionItem } from '@/features/rfqs/lib/supplierSuggestion'
import { useSuggestLib } from '@/features/rfqs/useSuggestLib'
import { useSuggestionExtras } from '@/features/rfqs/useSuggestionExtras'
import { canChaseInquiry } from '@/features/rfqs/replyFocus'
import { useAskSuppliers, useLastAsk, type AskResult } from '@/features/rfqs/useAskSuppliers'
import type { ChaseMode } from '@/features/rfqs/SuppliersAsked'
import { useQuotations } from '@/features/quotations/hooks'
import { useOrdersForRfq } from '@/features/orders/forRfq'
import { StatementDownloads } from '@/features/statement/StatementDownloads'

/*
 * The enquiry side of the job, on the job page (redesign P5-D1): ask suppliers, enter their prices, send the quotation, Mark won.
 * Every piece is the component the RFQ page already uses (SuppliersToAskCard, SuppliersAsked with its reply dialog, ItemsPanel,
 * QuotationsPanel with its Issue quotation dialog, FloatDialog, ConvertDialog), as the old RFQ page (removed 2026-10-30) wired them.
 * The dialogs open by the address (?issue=1, ?won=1), so the next-step button of the job page opens the same dialogs.
 */
const QuotationsPanel = lazyWithReload(() => import('@/features/quotations/QuotationsPanel').then(m => ({ default: m.QuotationsPanel })))
const SuppliersAsked = lazyWithReload(() => import('@/features/rfqs/SuppliersAsked').then(m => ({ default: m.SuppliersAsked })))
const SuppliersToAskCard = lazyWithReload(() => import('@/features/rfqs/SuppliersToAsk').then(m => ({ default: m.SuppliersToAskCard })))
const FloatDialog = lazyWithReload(() => import('@/features/rfqs/SuppliersToAsk').then(m => ({ default: m.FloatDialog })))
const ReplyFromOther = lazyWithReload(() => import('@/features/rfqs/ReplyFromOther').then(m => ({ default: m.ReplyFromOther })))
const ClarificationsPanel = lazyWithReload(() => import('@/features/rfqs/ClarificationsPanel').then(m => ({ default: m.ClarificationsPanel })))
const AttachmentsPanel = lazyWithReload(() => import('@/features/rfqs/AttachmentsPanel').then(m => ({ default: m.AttachmentsPanel })))
const AddExpenseDialog = lazyDialog(() => import('@/features/money/expenses/ExpenseDialog').then(m => m.AddExpenseDialog))
const CoverageBoard = lazyWithReload(() => import('@/features/rfqs/CoverageBoard').then(m => ({ default: m.CoverageBoard })))
const GapBar = lazyWithReload(() => import('@/features/rfqs/CoverageBoard').then(m => ({ default: m.GapBar })))
const AddItemDialog = lazyWithReload(() => import('@/features/rfqs/AddItemDialog').then(m => ({ default: m.AddItemDialog })))

/**
 * A compact section (F-161, 23-job-suppliers .qb-fold--compact): a card row (the title, how many, a chevron) that opens its panel, open
 * closed to start. The same compact fold card as Commissioning and Challans on the Delivery stop.
 */
function Fold({ title, count, noun, icon, children }: { title: string; count: number; noun: [string, string]; icon: LucideIcon; children: ReactNode }) {
  // Starts closed: the count on the row says what is inside (owner, 18 Nov 2026: open, they pushed the work down).
  const [chosen, setChosen] = useState<boolean | null>(null)
  const open = chosen ?? false
  const id = useId()
  return (
    <div data-fold={title}>
      <FoldRow
        state={{ icon, word: count > 0 ? 'Has some' : 'None yet' }}
        title={title}
        summary={<span className="num whitespace-nowrap text-fg-muted">{count > 0 ? `${count} ${count === 1 ? noun[0] : noun[1]}` : 'none yet'}</span>}
        open={open}
        onToggle={() => setChosen(!open)}
        controlsId={id}
        className={FOLD_CARD}
      >
        <Suspense fallback={<Skeleton className="h-8 w-full" />}>{children}</Suspense>
      </FoldRow>
    </div>
  )
}

/** The customer's questions and the enquiry's files (the old RFQ page's side panels), under the quotations. */
function EnquiryExtras({ rfq, inquiries }: { rfq: RfqHeader; inquiries: InquiryRow[] }) {
  const clars = useClarifications(rfq.id)
  const files = useRfqAttachments(rfq.id)
  return (
    <div className="grid gap-2">
      <Fold title="Questions for the customer" count={clars.data?.length ?? 0} noun={['question', 'questions']} icon={MessageCircleQuestion}>
        <ClarificationsPanel rfq={rfq} inquiries={inquiries} underHeading />
      </Fold>
      <Fold title="Files" count={files.data?.length ?? 0} noun={['file', 'files']} icon={Paperclip}>
        <AttachmentsPanel rfqId={rfq.id} compact slimWhenEmpty />
      </Fold>
    </div>
  )
}

/** After an ask: the one enquiry (copied already) with Open in WhatsApp / Open in email for each supplier asked. */
function SendToEachCard({ ask, inquiries, onClose }: { ask: AskResult; inquiries: readonly InquiryRow[]; onClose: () => void }) {
  const [channel, setChannel] = useChannelPreference()
  const asked = ask.supplierIds.map(id => inquiries.find(i => i.supplierId === id)).filter((i): i is InquiryRow => Boolean(i))
  if (asked.length === 0) return null
  return (
    <DetailPanel
      title="Send it to each supplier"
      meta={<span className="text-sm text-fg-muted">Copied already. Open each chat, or paste it.</span>}
      actions={
        <Button size="sm" variant="quiet" icon={X} onClick={onClose} aria-label="Close send to each supplier">
          Done
        </Button>
      }
    >
      <ul className="grid divide-y" data-slot="send-to-each">
        {asked.map(i => (
          <li key={i.id} className="grid gap-2 py-3">
            <b className="text-sm font-medium">{i.supplierName}</b>
            <MessageActions
              size="sm"
              to={{ name: i.contactName ?? i.supplierName, phone: i.contactPhone, email: i.contactEmail }}
              text={ask.text}
              email={{ subject: 'Request for quotation' }}
              copy={false}
              channel={channel}
              onChannelChange={setChannel}
            />
          </li>
        ))}
      </ul>
    </DetailPanel>
  )
}

/** The work of the Quotation stage: suppliers to ask or asked (with their replies), the items with prices, and the quotations. */
export default function EnquiryWork({ rfqId, jobKey }: { rfqId: string; jobKey?: string }) {
  const header = useRfqHeader(rfqId)
  const items = useRfqItems(rfqId)
  const inquiries = useRfqInquiries(rfqId)
  if (header.isPending || items.isPending || inquiries.isPending) return <Skeleton className="h-[10rem] w-full" />
  if (!header.data || items.isError || inquiries.isError) {
    return <p className="text-base text-fg-muted">The supplier details did not load. Reload the page to try again.</p>
  }
  return <Work rfq={header.data} itemList={items.data ?? []} inquiryList={inquiries.data ?? []} jobKey={jobKey} />
}

function Work({ rfq, itemList, inquiryList, jobKey }: { rfq: RfqHeader; itemList: RfqItemRow[]; inquiryList: InquiryRow[]; jobKey?: string }) {
  const prices = useSeesPrices()
  const fx = useFxLatest()
  const rates = useMemo(() => toRateTable(fx.data ?? []), [fx.data])
  const [adding, setAdding] = useState(false)
  const [floating, setFloating] = useState(false)
  // "Ask another supplier for these N" (the gap bar): the dialog opens with exactly those items ticked.
  const [floatItems, setFloatItems] = useState<ReadonlySet<string> | null>(null)
  const [boardFilter, setBoardFilter] = useState<BoardFilter>('all')
  const [costing, setCosting] = useState(false)
  const session = useSession()
  const isAdmin = session.status === 'signed-in' && session.user.role === 'admin'
  const today = businessToday()
  const { ask, record, busy: asking } = useAskSuppliers(rfq, inquiryList)
  // "Enter reply from another supplier": the picker, and the supplier whose reply dialog should open once it is under Suppliers asked.
  const [pickingReply, setPickingReply] = useState(false)
  const [replyFor, setReplyFor] = useState<string | null>(null)
  const [lastAsk, clearLastAsk] = useLastAsk(rfq.id)

  const candidates = useSupplierCandidates(true)
  const askedIds = useMemo(() => new Set(inquiryList.map(i => i.supplierId)), [inquiryList])
  const candidateList = useMemo(() => (candidates.data ?? []).filter(c => c.id !== rfq.company.id && !askedIds.has(c.id)), [candidates.data, rfq.company.id, askedIds])
  const suggestionItems = useMemo<SuggestionItem[]>(
    () => itemList.map(i => ({ id: i.id, description: i.description, brandId: i.brandId, brandName: i.brandName, familyId: i.familyId, familyName: i.familyName })),
    [itemList],
  )
  const memoryItems = useMemo(() => itemList.map(i => ({ key: i.id, description: i.description, brandId: i.brandId, familyId: i.familyId })), [itemList])
  const memorySuppliers = useMemo(() => [...new Set([...inquiryList.filter(i => i.lines.length > 0).map(i => i.supplierId), ...candidateList.map(c => c.id)])].sort(), [inquiryList, candidateList])
  const memory = useSupplierMemory(memoryItems, memorySuppliers, memorySuppliers.length > 0 && itemList.length > 0 && candidates.isSuccess, rfq.id)
  const lib = useSuggestLib()
  const extras = useSuggestionExtras(suggestionItems, candidateList, today, candidates.isSuccess, lib)
  const suggestResult = useMemo(
    () => (lib && candidates.isSuccess ? lib.suggestSuppliers(extras.items, { suppliers: candidateList, memory: memory.data ?? {}, ...extras.extra }, { today }) : undefined),
    [lib, candidates.isSuccess, extras.items, extras.extra, candidateList, memory.data, today],
  )
  const suggestions = suggestResult?.suppliers
  const coverage = lib && suggestResult ? lib.coverageLine(suggestResult.uncovered) : null
  const hasPrices = inquiryList.some(i => i.lines.length > 0)
  const askedCount = inquiryList.filter(i => i.sentOn || i.noOfferOn).length
  const nobodyAsked = askedCount === 0
  const askList = useMemo(() => (lib ? lib.withShortlist(inquiryList, itemList, suggestions) : []), [lib, inquiryList, itemList, suggestions])
  const quotations = useQuotations(prices ? rfq.id : undefined)
  const orders = useOrdersForRfq(rfq.id)
  const quotationCount = quotations.data?.length ?? 0
  const hasOrder = (orders.data ?? []).some(o => !o.cancelledOn)
  const open = (rfq.state?.outcome ?? 'open') === 'open' && !hasOrder
  const sent = quotationSent({ bidState: rfq.state?.bid_state, quotationCount })
  const chaseMode: ChaseMode = !open || sent ? 'none' : hasPrices ? 'button' : 'card'
  const askFrom = async (ticked: readonly { supplierId: string; name: string }[], list: readonly RfqItemRow[]) => ask({ supplierIds: ticked.map(t => t.supplierId), names: ticked.map(t => t.name), items: list })
  const recordFrom = async (ticked: readonly { supplierId: string; name: string }[], list: readonly RfqItemRow[]) =>
    record({ supplierIds: ticked.map(t => t.supplierId), names: ticked.map(t => t.name), items: list })
  // Never found by "Search or add a supplier": the customer itself, and suppliers already asked about every item. One asked about
  // some items (supplier flow D) can be found and asked about more.
  const askExclude = useMemo(
    () => new Set([rfq.company.id, ...inquiryList.filter(i => (i.sentOn || i.noOfferOn) && !i.askedItemIds).map(i => i.supplierId)]),
    [rfq.company.id, inquiryList],
  )
  const replyExclude = useMemo(() => new Set([rfq.company.id]), [rfq.company.id])
  // A reply is prices: an engineer is never offered it.
  const onReplyFrom = prices ? () => setPickingReply(true) : undefined
  const replyFromPicked = async (s: { id: string; name: string }) => {
    const have = inquiryList.find(i => i.supplierId === s.id)
    if (!have || (!have.sentOn && !have.noOfferOn)) {
      if (!(await record({ supplierIds: [s.id], names: [s.name] })).ok) return
    }
    setPickingReply(false)
    setReplyFor(s.id)
  }
  const chaseable = inquiryList.filter(i => canChaseInquiry(i, itemList)).length
  // Quote first (owner, 24 Nov 2026, again 30 Nov): replies are optional, so the "no price yet" line and the board show only once a
  // reply is entered. Until then nothing here says the quotation waits on the suppliers.
  const replied = anyReplyEntered(inquiryList)
  // The coverage board, from 5 items or 3 suppliers asked; below that the items list says it all.
  const board = replied && showBoard(itemList.length, inquiryList.filter(isAsked).length)
  const showGap = () => {
    if (board) {
      setBoardFilter('no-price')
      document.getElementById('coverage-board')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
      return
    }
    const first = itemList.find(it => !inquiryList.some(i => i.lines.some(l => l.itemId === it.id)))
    if (first) document.querySelector(`[data-slot="items"] article[aria-label="Item ${first.number}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  const askForGap = (ids: string[]) => {
    setFloatItems(new Set(ids))
    setFloating(true)
  }
  const closeFloat = () => {
    setFloating(false)
    setFloatItems(null)
  }

  return (
    <div className="grid gap-4" data-enquiry-work data-chaseable={chaseable}>
      {lastAsk ? <SendToEachCard ask={lastAsk} inquiries={inquiryList} onClose={clearLastAsk} /> : null}
      {nobodyAsked || !replied ? null : (
        <Suspense fallback={null}>
          <GapBar items={itemList} inquiries={inquiryList} sent={sent} onShow={showGap} onAsk={askForGap} />
        </Suspense>
      )}
      <Suspense fallback={<Skeleton className="h-[10rem] w-full" />}>
        {nobodyAsked ? (
          <SuppliersToAskCard
            suggestions={askList}
            items={itemList}
            busy={asking}
            coverage={coverage}
            partial={extras.partial}
            excludeIds={askExclude}
            onAsk={(ticked, list) => void askFrom(ticked, list)}
            onRecord={(ticked, list) => void recordFrom(ticked, list)}
            onReplyFrom={onReplyFrom}
          />
        ) : (
          <SuppliersAsked rfq={rfq} items={itemList} inquiries={inquiryList} rates={rates} chase={chaseMode} onFloat={() => setFloating(true)} onReplyFrom={onReplyFrom} openFor={replyFor} onOpened={() => setReplyFor(null)} />
        )}
      </Suspense>
      {prices && jobKey && inquiryList.some(i => i.lines.length > 0) ? <StatementDownloads jobKey={jobKey} rfqId={rfq.id} /> : null}
      {board ? (
        <Suspense fallback={<Skeleton className="h-[12rem] w-full" />}>
          <CoverageBoard items={itemList} inquiries={inquiryList} filter={boardFilter} onFilter={setBoardFilter} />
        </Suspense>
      ) : null}
      <ItemsPanel
        rfq={rfq}
        items={itemList}
        inquiries={inquiryList}
        rates={rates}
        fxRows={fx.data ?? []}
        memory={memory.data}
        suggestions={suggestions}
        onAddItem={() => setAdding(true)}
        onCopyEnquiry={(s, item) => void askFrom([s], [item])}
        board={board}
      />
      <Suspense fallback={<Skeleton className="h-[8rem] w-full" />}>
        <QuotationsPanel rfq={rfq} inquiries={inquiryList} itemCount={itemList.length} />
      </Suspense>
      <EnquiryExtras rfq={rfq} inquiries={inquiryList} />
      {/* A cost against the enquiry is rare work: it waits at the foot of the step, not over the suppliers. */}
      {isAdmin && !hasOrder ? (
        <div className="flex justify-end" data-slot="enquiry-cost">
          <Button size="sm" variant="quiet" icon={Plus} onClick={() => setCosting(true)}>
            Add cost
          </Button>
        </div>
      ) : null}
      {isAdmin ? <AddExpenseDialog open={costing} onOpenChange={setCosting} context={{ rfqId: rfq.id, rfqLabel: rfqRef(rfq.number) }} /> : null}
      {adding ? (
        <Suspense fallback={null}>
          <AddItemDialog rfq={rfq} onClose={() => setAdding(false)} />
        </Suspense>
      ) : null}
      {pickingReply ? (
        <Suspense fallback={null}>
          <ReplyFromOther
            excludeIds={replyExclude}
            busy={asking}
            onClose={() => setPickingReply(false)}
            onPick={s => void replyFromPicked(s)}
          />
        </Suspense>
      ) : null}
      {floating ? (
        <Suspense fallback={null}>
          <FloatDialog
            title={askedCount > 0 ? 'Ask more suppliers' : 'Ask suppliers'}
            suggestions={askList}
            coverage={coverage}
            excludeIds={askExclude}
            onRecord={(ticked, list) => void recordFrom(ticked, list).then(r => r.ok && closeFloat())}
            items={itemList}
            needing={floatItems ?? new Set(itemList.filter(it => !inquiryList.some(i => i.lines.some(l => l.itemId === it.id))).map(it => it.id))}
            busy={asking}
            onClose={closeFloat}
            onAsk={(ticked, list) => void askFrom(ticked, list).then(r => r.ok && closeFloat())}
          />
        </Suspense>
      ) : null}
    </div>
  )
}
