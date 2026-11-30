import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, Copy, MessageSquareReply, Pencil, Plus, Undo2 } from 'lucide-react'
import { useSeesPrices } from '@/app/session'
import { businessToday } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { copyToClipboard } from '@/lib/clipboard'
import { mapPgError } from '@/lib/pgErrors'
import { rfqRef } from '@/lib/refs'
import { Button } from '@/ui/Button'
import { Icon } from '@/ui/Icon'
import { SegmentedControl } from '@/ui/SegmentedControl'
import { Tag } from '@/ui/Tag'
import { Select } from '@/ui/form/Select'
import { MessageActions } from '@/ui/MessageActions'
import { useToast } from '@/ui/useToast'
import { useRecordOnce } from '@/ui/useRecordOnce'
import type { InquiryRow, RfqHeader, RfqItemRow } from '@/features/rfqs/api'
import { DetailPanel } from '@/features/rfqs/DetailPanel'
import { ChannelLink } from '@/ui/ChannelLink'
import { ChasedByNote, ChaseNote, FormattedMessage, MoreToggle, RecipientRow, ReplyByField, SubjectRow, TickList } from '@/features/rfqs/ChaseParts'
import { useChooseSuppliers } from '@/features/rfqs/escalationLogic'
import { askedAboutText } from '@/features/rfqs/lib/askedItems'
import { askedReachText, isAsked, REACH_WORDS, sortSuppliers, supplierCounts, supplierCountsText, supplierReach, supplierStage, type Reach, type SupplierCounts } from '@/features/rfqs/lib/coverage'
import { FloatElsewhere } from '@/features/rfqs/FloatElsewhere'
import { useRestoreSupplierChase, useSetInquiryNoOffer, useStampSupplierChase } from '@/features/rfqs/hooks'
import { useSignature } from '@/features/rfqs/useSignature'
import { useChannelPreference } from '@/lib/useChannelPreference'
import { awaitingReply, canChaseInquiry, jumpToReplyRow, outstandingItems, replyItems } from '@/features/rfqs/replyFocus'
import { ReplyChip, SupplierReplyDialog } from '@/features/rfqs/SupplierReplies'
import { useReplyDialog } from '@/features/rfqs/useReplyDialog'
import { SECTION_BOX } from '@/features/rfqs/supplierLook'
import { SentConfirm } from '@/features/rfqs/SentConfirm'
import {
  daysSince,
  generateSupplierChase,
  qtyText,
  reasonLabel,
  sentLine,
  supplierMemoryLine,
  supplierReplyBy,
  supplierReturnsOn,
  type EnquiryVariant,
  type RateTable,
  type SupplierFacts,
} from '@/features/rfqs/lib'
import { formatDay } from '@/lib/formatDay'

/*
 * "Suppliers asked" (g2-rfq-detail rail; UX audit 2026-10-19; grade-B R2, R3, R4 2026-10-22): every supplier asked, listed ONCE on
 * the page, with where each one stands and the one way in to their reply. Under each name: one chip (Priced 2 of 4, Waiting for
 * prices chased ×1, Cannot quote, Not asked yet), when it was sent and a memory line from v_supplier_stats ("Replied 5 of 7,
 * usually ~2 days, now 5 days"; amber when the wait is longer than usual). "Enter reply" (or "Edit reply" once there is a price)
 * opens the reply dialog (SupplierReplies.tsx), which holds the prices, Paste reply and "Cannot quote". A supplier who cannot quote
 * shows the reason and Take back. An engineer (owner decision 2026-10-22: engineers see and write no prices) sees who replied and
 * who is waited on, and can chase, but has no Enter or Edit reply: the dialog is a price form and never opens for them.
 *
 * The chase (`chase`):
 *   card    the RFQ is waiting for prices: the first supplier still owing a price shows a short preview of the message and
 *           "Copy and mark chased", which copies the text and stamps the chase together (stamp_supplier_chase, 1 tap); the whole
 *           message (the items, the reply-by date, the recipient, an email's subject) opens under "Show the whole message". Every
 *           other supplier still owing a price has its own 1-tap "Chase".
 *   button  prices are in but someone still owes one: a 1-tap "Chase" on that supplier; no card unless "Show message" asks for
 *           it (open by itself it would compete with the green Issue quotation).
 *   none    a quotation went out, or the RFQ is won or closed: no chase at all.
 * The channel is the person's remembered one, with the other as a link under "Show the whole message". The text lists only the
 * items that supplier has not priced, and never names the customer or the Q-Tech price. From the second chase it asks for a "cannot
 * offer" today. While the card shows, the other suppliers have Enter reply and Chase only: the card's "Message for" picker
 * switches it to another supplier (one control instead of a "Show message" on every row; grade-A 9, at most ~25 actions).
 *
 * Phone (grade-A 6 fix 2): the page opens at the first supplier still without a reply (`jump`), and a supplier who has answered
 * (priced, or cannot quote) is ONE line, the name and its chip, opening on a tap.
 */

export type ChaseMode = 'card' | 'button' | 'none'

interface Props {
  rfq: RfqHeader
  items: RfqItemRow[]
  inquiries: InquiryRow[]
  stats: Readonly<Record<string, SupplierFacts | undefined>> | undefined
  /** Today's rates, handed to the reply dialog (which no longer converts a typed price to PKR). */
  rates?: RateTable
  /** How much chase to show, by the RFQ's state (see above). */
  chase?: ChaseMode
  /** The chase is the page's one green action (waiting for prices, nothing else to do). */
  chaseIsMain?: boolean
  /** Phone: scroll to the first supplier still without a reply when the page opens (once). */
  jump?: boolean
  onFloat: () => void
  /** "Enter reply from another supplier"; left out for a person who does not see prices. */
  onReplyFrom?: () => void
  /** A supplier just recorded as asked for a reply to be entered: its reply dialog opens as soon as its row is here (then `onOpened`). */
  openFor?: string | null
  onOpened?: () => void
}

export function SuppliersAsked({ rfq, items, inquiries, stats, rates = {}, chase = 'card', chaseIsMain = false, jump = false, onFloat, onReplyFrom, openFor, onOpened }: Props) {
  const chaseable = chase === 'none' ? [] : inquiries.filter(i => canChaseInquiry(i, items))
  const [picked, setPicked] = useState<string | null>(null)
  const [channel, setChannel] = useChannelPreference()
  // The follow-up message opens only on "Show message" (owner, 18 Nov 2026: open by itself it filled half the step). "Follow up" stays 1 tap.
  const open = chaseable.find(i => i.id === picked)
  const today = businessToday()
  const reply = useReplyDialog()
  // A reply is prices: an engineer has no Enter or Edit reply and the dialog never opens (owner decision 2026-10-22).
  const prices = useSeesPrices()
  const replying = prices && reply.open ? inquiries.find(i => i.id === reply.open?.inquiryId) : undefined
  const phone = useMediaQuery('(max-width: 767px)')
  const askedForReply = openFor ? inquiries.find(i => i.supplierId === openFor) : undefined
  useEffect(() => {
    if (!askedForReply) return
    reply.show(askedForReply.id)
    onOpened?.()
    // reply.show and onOpened are stable enough: this runs once per supplier named
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askedForReply?.id])
  // Phone: the answered suppliers opened by a tap (each starts as one line).
  const [unfolded, setUnfolded] = useState<ReadonlySet<string>>(new Set())
  const toggle = (id: string) =>
    setUnfolded(o => {
      const n = new Set(o)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  const firstAwaiting = inquiries.find(awaitingReply)?.supplierId
  // Who has not answered first, then who is still quoting some items, then the complete ones (owner's lean board, 23 Nov 2026).
  const sorted = sortSuppliers(inquiries, items)
  const reaches = new Set(inquiries.map(i => supplierReach(i.supplierCountry)))
  const bothReaches = reaches.has('local') && reaches.has('international')
  const [reach, setReach] = useState<'all' | Reach>('all')
  const listed = bothReaches && reach !== 'all' ? sorted.filter(i => supplierReach(i.supplierCountry) === reach) : sorted
  const jumped = useRef<string | null>(null)
  useEffect(() => {
    if (!phone || !jump || !firstAwaiting || jumped.current === rfq.id) return
    jumped.current = rfq.id
    jumpToReplyRow(firstAwaiting)
  }, [phone, jump, firstAwaiting, rfq.id])

  // No count here: the Quotation step's header already says "1 of 2 answered" (owner, 18 Nov 2026: it was said three times).
  return (
    <DetailPanel
      title="Suppliers asked"
      dataSlot="suppliers-asked"
      actions={
        bothReaches ? (
          <SegmentedControl
            aria-label="Which suppliers"
            value={reach}
            onValueChange={v => setReach(v as 'all' | Reach)}
            options={[
              { value: 'all', label: 'All' },
              { value: 'local', label: 'Local' },
              { value: 'international', label: 'International' },
            ]}
          />
        ) : null
      }
    >
      <ul>
        {listed.map(i => {
          const awaiting = Boolean(i.sentOn) && !i.noOfferOn && i.lines.length === 0
          const mem = supplierMemoryLine(stats?.[i.supplierId], awaiting && i.sentOn ? daysSince(i.sentOn, today) : null)
          const can = chase !== 'none' && canChaseInquiry(i, items)
          const declinedAll = Boolean(i.noOfferOn) && i.lines.length === 0
          const label = i.lines.length > 0 ? 'Edit reply' : 'Enter reply'
          // Phone: a supplier who has answered folds to one line (the name and its chip) until tapped.
          const foldable = phone && (i.lines.length > 0 || Boolean(i.noOfferOn)) && open?.id !== i.id
          const folded = foldable && !unfolded.has(i.id)
          const detailId = `supplier-asked-${i.id}`
          return (
            <li
              key={i.id}
              className="grid scroll-mt-[5rem] grid-cols-[minmax(0,1fr)] gap-1 border-t px-0 py-4 first:border-t-0"
              data-supplier-asked={i.supplierId}
              data-reply-row={i.supplierId}
              data-folded={folded ? '' : undefined}
            >
              {foldable ? (
                <button
                  type="button"
                  aria-expanded={!folded}
                  aria-controls={folded ? undefined : detailId}
                  onClick={() => toggle(i.id)}
                  className="-my-2 grid min-h-touch w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-control py-1 text-left"
                >
                  {/* A long name keeps its width: the chip drops under it, the chevron stays at the right edge. */}
                  <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <b className="type-row min-w-0 flex-1 basis-[10rem] break-words">{i.supplierName}</b>
                    <ReachTag country={i.supplierCountry} />
                    <ReplyChip inquiry={i} itemCount={replyItems(i, items).length} />
                  </span>
                  <Icon icon={ChevronDown} className={cn('shrink-0 text-fg-muted transition-transform duration-base ease-out', !folded && 'rotate-180')} />
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <b className="type-row min-w-0 flex-1 basis-[10rem] break-words">{i.supplierName}</b>
                  <ReachTag country={i.supplierCountry} />
                  <ReplyChip inquiry={i} itemCount={replyItems(i, items).length} />
                </div>
              )}
              {folded ? null : (
                  <div id={detailId} className="contents">
                    <p className="text-sm text-fg-muted">{sentLine(i)}</p>
                    {isAsked(i) ? <ReplyProgress inquiry={i} items={items} today={today} /> : null}
                    <AskedAboutLine inquiry={i} items={items} />
                    {mem ? <p className={mem.late ? 'text-sm text-tone-warning-fg' : 'text-sm text-fg-muted'}>{mem.text}</p> : null}
                    <ChasedByNote byId={i.lastChasedBy} at={i.lastChasedOn} />
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                      {declinedAll ? (
                        <TakeBack rfq={rfq} inquiry={i} />
                      ) : !prices ? null : (
                        <Button size="sm" icon={i.lines.length > 0 ? Pencil : Plus} onClick={() => reply.show(i.id)} aria-label={`${label}, ${i.supplierName}`}>
                          {label}
                        </Button>
                      )}
                      {awaiting && !i.sentConfirmedAt ? <SentConfirm rfqId={rfq.id} inquiry={i} variant="later" /> : null}
                      {can && open?.id !== i.id ? <ChaseNow rfq={rfq} items={items} inquiry={i} variant={channel} /> : null}
                      {/* While a card shows, its "Message for" picker reaches the others; with no card, each row offers it. */}
                      {can && !open ? (
                        <Button size="sm" variant="quiet" onClick={() => setPicked(i.id)} aria-label={`Show message, ${i.supplierName}`}>
                          Show message
                        </Button>
                      ) : null}
                      {open?.id === i.id ? (
                        <Button size="sm" variant="quiet" onClick={() => setPicked(null)} aria-label={`Hide message, ${i.supplierName}`}>
                          Hide message
                        </Button>
                      ) : null}
                    </div>
                    {open?.id === i.id ? (
                      <ChaseCard
                        rfq={rfq}
                        items={items}
                        inquiry={i}
                        inquiries={inquiries}
                        channel={channel}
                        onChannel={setChannel}
                        main={chaseIsMain}
                        others={chaseable}
                        onPick={setPicked}
                      />
                    ) : null}
                  </div>
              )}
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t px-0 pt-4">
        <span className="text-sm text-fg-muted" data-asked-reach>
          {askedReachText(inquiries)}
        </span>
        <Button icon={Plus} onClick={onFloat}>
          Ask more suppliers
        </Button>
        {/* A reply from someone not asked from here (a call, the owner's WhatsApp): rare, so a small link, not a second button. */}
        {onReplyFrom ? (
          <button
            type="button"
            onClick={onReplyFrom}
            className="inline-flex min-h-touch items-center gap-2 rounded-control text-left text-sm font-medium text-fg-muted underline underline-offset-4 hover:text-fg"
          >
            <Icon icon={MessageSquareReply} />
            Enter reply from another supplier
          </button>
        ) : null}
      </div>
      {replying ? (
        <SupplierReplyDialog
          key={`${replying.id}:${replying.lines.map(l => `${l.itemId}=${l.unitPrice}${l.currency}${l.leadTime}${l.inStock}`).join('|')}`}
          rfq={rfq}
          items={replyItems(replying, items)}
          allItems={items}
          inquiry={replying}
          inquiries={inquiries}
          rates={rates}
          focusItemId={reply.open?.itemId}
          onClose={reply.close}
        />
      ) : null}
    </DetailPanel>
  )
}

/** Local or International, from the supplier's country. Nothing when the country is not on file. */
function ReachTag({ country }: { country: string | null }) {
  const r = supplierReach(country)
  return r ? <Tag className="font-sans">{REACH_WORDS[r]}</Tag> : null
}

/** The order of the bar's parts, and their tones. */
const BAR: { key: keyof Omit<SupplierCounts, 'asked' | 'total' | 'not-asked'>; tone: string }[] = [
  { key: 'priced', tone: 'bg-tone-success-fg' },
  { key: 'later', tone: 'bg-tone-warning-fg' },
  { key: 'cannot', tone: 'bg-tone-danger-fg' },
  { key: 'left-out', tone: 'bg-line-strong' },
  { key: 'no-reply', tone: 'bg-selected' },
]

/**
 * Where one supplier stands across the items it was asked about: a thin stacked bar (priced, later, cannot, left out, no reply)
 * and the same in words, "Asked for 5 of 31 · 4 priced · 1 cannot". Nothing back yet: "No reply · 6 days since asked".
 */
function ReplyProgress({ inquiry, items, today }: { inquiry: InquiryRow; items: readonly RfqItemRow[]; today: string }) {
  if (items.length === 0) return null
  const c = supplierCounts(inquiry, items)
  const silent = supplierStage(inquiry, items) === 'no-reply'
  const days = inquiry.sentOn ? daysSince(inquiry.sentOn, today) : null
  return (
    <div className="mt-1 grid max-w-[32rem] gap-1" data-reply-progress={inquiry.supplierId}>
      <span aria-hidden="true" className="flex h-[6px] overflow-hidden rounded-round bg-selected">
        {c.asked > 0 ? BAR.map(b => (c[b.key] > 0 ? <i key={b.key} className={b.tone} style={{ width: `${(c[b.key] / c.asked) * 100}%` }} /> : null)) : null}
      </span>
      <span className="text-sm text-fg-2">
        {silent ? `${c.asked === c.total ? `Asked for all ${c.total}` : `Asked for ${c.asked} of ${c.total}`} · No reply${days !== null ? ` · ${days} ${days === 1 ? 'day' : 'days'} since asked` : ''}` : supplierCountsText(c)}
      </span>
    </div>
  )
}

/** "Asked about items 1 and 2": only for a supplier asked about some of the items (supplier flow D). */
function AskedAboutLine({ inquiry, items }: { inquiry: InquiryRow; items: readonly RfqItemRow[] }) {
  const text = askedAboutText(inquiry, items)
  if (!text) return null
  return (
    <p className="text-sm text-fg-muted" data-asked-about={inquiry.supplierId}>
      {text}
    </p>
  )
}

/** "Cannot quote: reason · date" and Take back, for a supplier who said no to everything. */
function TakeBack({ rfq, inquiry }: { rfq: RfqHeader; inquiry: InquiryRow }) {
  const { toast } = useToast()
  const noOffer = useSetInquiryNoOffer(rfq.id)
  const takeBack = async () => {
    try {
      await noOffer.mutateAsync({ inquiryId: inquiry.id, noOfferOn: null, reason: null })
    } catch (err) {
      toast({ title: "Could not undo the cannot-quote record", body: mapPgError(err).message, tone: 'danger' })
    }
  }
  return (
    <>
      <span className="text-sm text-fg-2">
        {"Cannot quote"}
        {inquiry.noOfferReason ? `: ${reasonLabel(inquiry.noOfferReason)}` : ''}
        <span className="text-fg-muted">{` · ${formatDay(inquiry.noOfferOn as string)}`}</span>
      </span>
      <Button size="sm" variant="quiet" icon={Undo2} onClick={() => void takeBack()} busy={noOffer.isPending} aria-label={`Take back cannot quote, ${inquiry.supplierName}`}>
        Take back
      </Button>
    </>
  )
}

/**
 * The chase for one supplier: the text for a channel, and the one action that copies it and stamps the chase together
 * (stamp_supplier_chase), with an Undo toast that takes the stamp back. Used by the chase card and by the "Chase" button on
 * every other supplier asked (FE-2: chase = 1 tap). The card can leave items out and change the reply-by date; the button never asks.
 */
function useSupplierChase(rfq: RfqHeader, items: RfqItemRow[], inquiry: InquiryRow, variant: EnquiryVariant, opts: { off?: ReadonlySet<string>; replyBy?: string | null } = {}) {
  const { toast } = useToast()
  const signature = useSignature()
  const stamp = useStampSupplierChase(rfq.id)
  const restore = useRestoreSupplierChase(rfq.id)
  const today = businessToday()
  const outstanding = outstandingItems(inquiry, items).filter(it => !opts.off?.has(it.id))
  const pricedNumbers = items.filter(it => inquiry.lines.some(l => l.itemId === it.id)).map(it => it.number)
  const make = (v: EnquiryVariant) =>
    outstanding.length === 0
      ? null
      : generateSupplierChase({
          rfqRef: rfqRef(rfq.number),
          sentOn: inquiry.sentOn,
          dueOn: rfq.dueOn,
          today,
          chaseCount: inquiry.chaseCount,
          contactName: inquiry.contactName,
          pricedNumbers,
          items: outstanding.map(it => ({ number: it.number, description: it.description, brandName: it.brandName, qty: it.qty, unit: it.unit })),
          signature,
          variant: v,
          ageDays: inquiry.sentOn ? daysSince(inquiry.sentOn, today) : null,
          replyByOverride: opts.replyBy ?? null,
        })
  // Both channels: Open in WhatsApp sends the WhatsApp text and Open in email the email one, whichever is shown.
  const both = { whatsapp: make('whatsapp'), email: make('email') }
  const chase = both[variant]
  // The clipboard gets the body: an email's subject has its own row and its own copy button.
  const text = chase ? chase.body : ''

  // The copy comes before the stamp, so the button is not busy yet while it runs: a double tap must not stamp two chases.
  const inFlight = useRef(false)
  const [copying, setCopying] = useState(false)
  const doChase = async () => {
    if (!chase || inFlight.current) return
    inFlight.current = true
    setCopying(true)
    try {
      await copyAndStamp()
    } finally {
      inFlight.current = false
      setCopying(false)
    }
  }
  /**
   * A WhatsApp / email link was opened (owner decision 2026-11-30: opening records the follow-up), or "Record follow-up" after an
   * open whose record failed. True when it stamped; `onUndone` runs when its Undo takes the stamp back.
   */
  const markOnly = async (onUndone?: () => void): Promise<boolean> => {
    if (!chase || inFlight.current) return false
    inFlight.current = true
    setCopying(true)
    try {
      return await stampChase(false, onUndone)
    } finally {
      inFlight.current = false
      setCopying(false)
    }
  }
  const copyAndStamp = async () => {
    if (!chase) return
    const ok = await copyToClipboard(text)
    if (!ok) {
      toast({ title: 'Could not copy the text', body: 'Show the whole message and copy it manually. The follow-up was not recorded.', tone: 'danger' })
      return
    }
    await stampChase(true)
  }
  const stampChase = async (copied: boolean, onUndone?: () => void): Promise<boolean> => {
    const done = copied ? 'Follow-up text copied' : 'Marked as followed up'
    const before = { lastChasedOn: inquiry.lastChasedOn, lastChasedBy: inquiry.lastChasedBy ?? null, chaseCount: inquiry.chaseCount }
    try {
      const n = await stamp.mutateAsync(inquiry.id)
      toast({
        title: done,
        body: `${inquiry.supplierName} · followed up ${n} ${n === 1 ? 'time' : 'times'}`,
        tone: 'success',
        undo: {
          onUndo: async () => {
            await restore.mutateAsync({ inquiryId: inquiry.id, before })
            onUndone?.()
          },
          settledTitle: done,
          settledBody: `${rfqRef(rfq.number)} marked as followed up`,
          undoneTitle: 'Undone.',
          undoneBody: `${inquiry.supplierName} is not marked as followed up.`,
        },
      })
      return true
    } catch (err) {
      toast({ title: copied ? 'Copied, but the follow-up was not recorded' : 'The follow-up was not recorded', body: mapPgError(err).message, tone: 'danger' })
      return false
    }
  }

  return { chase, both, text, doChase, markOnly, busy: copying || stamp.isPending }
}

/** "Chase": 1 tap on any other supplier asked. Copies the text in the person's channel and marks the chase. */
function ChaseNow({ rfq, items, inquiry, variant }: { rfq: RfqHeader; items: RfqItemRow[]; inquiry: InquiryRow; variant: EnquiryVariant }) {
  const c = useSupplierChase(rfq, items, inquiry, variant)
  return (
    <Button size="sm" icon={Copy} onClick={() => void c.doChase()} busy={c.busy} busyLabel="Recording follow-up" aria-label={`Follow up with ${inquiry.supplierName}`}>
      Follow up
    </Button>
  )
}

function ChaseCard({
  rfq,
  items,
  inquiry,
  inquiries,
  channel,
  onChannel,
  main,
  others = [],
  onPick,
}: {
  rfq: RfqHeader
  items: RfqItemRow[]
  inquiry: InquiryRow
  inquiries: InquiryRow[]
  channel: EnquiryVariant
  onChannel: (v: EnquiryVariant) => void
  main: boolean
  /** Every supplier who can be chased (this one among them): the "Message for" picker, when there are two or more. */
  others?: readonly InquiryRow[]
  onPick?: (inquiryId: string) => void
}) {
  const choose = useChooseSuppliers(rfq, inquiries)
  const [off, setOff] = useState<ReadonlySet<string>>(new Set())
  const [chosen, setChosen] = useState<string | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [whole, setWhole] = useState(false)
  // Opening WhatsApp / email records the follow-up (owner decision 2026-11-30), once until its Undo; "Record follow-up" shows only
  // if that record failed, to try again.
  const [opened, setOpened] = useState(false)
  const once = useRecordOnce()
  const wholeId = useId()
  const today = businessToday()
  // The header's "Chase" jump focuses [data-chase-copy]: that stays on the card's first action (the remembered channel's Open, or Copy).
  const actionsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = actionsRef.current
    if (!el) return
    el.querySelectorAll('[data-chase-copy]').forEach(b => b.removeAttribute('data-chase-copy'))
    el.querySelector('button:not([disabled])')?.setAttribute('data-chase-copy', '')
  })
  const { chase, both, doChase, markOnly, busy, text } = useSupplierChase(rfq, items, inquiry, channel, { off, replyBy: chosen })
  const record = () => once.run(inquiry.id, () => markOnly(() => once.forget(inquiry.id)))
  const outstandingAll = outstandingItems(inquiry, items)
  const defaultBy = supplierReplyBy(rfq.dueOn, today) ?? today
  const returnsOn = supplierReturnsOn(today, rfq.dueOn)
  const recipient = inquiry.contactName
    ? { name: inquiry.contactTitle ? `${inquiry.contactName}, ${inquiry.contactTitle}` : inquiry.contactName, phone: inquiry.contactPhone, email: inquiry.contactEmail }
    : null

  return (
    <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-3" data-chase-card={inquiry.supplierId}>
      {inquiry.chaseCount >= 2 && !dismissed ? (
        <FloatElsewhere
          supplierName={inquiry.supplierName}
          items={outstandingAll}
          rfqId={rfq.id}
          customerId={rfq.company.id}
          askedIds={new Set(inquiries.map(i => i.supplierId))}
          today={today}
          busy={choose.busy}
          onChoose={input => void choose.choose(input)}
          onChaseAgain={() => setDismissed(true)}
        />
      ) : null}
      <div role="group" aria-label={`Follow up with ${inquiry.supplierName}`} className={SECTION_BOX}>
        <RecipientRow channel={channel} lead={channel === 'email' ? 'Email to' : 'WhatsApp to'} contact={recipient} />
        {whole ? (
          <div id={wholeId} className="grid">
            <TickList
              title="Items still without a price from this supplier"
              rows={items
                .filter(it => !inquiry.itemDeclines[it.id])
                .map(it => {
                  const priced = inquiry.lines.some(l => l.itemId === it.id)
                  return {
                    id: it.id,
                    label: `${it.brandName && !it.description.toLowerCase().includes(it.brandName.toLowerCase()) ? `${it.brandName} ` : ''}${it.description}`,
                    sub: `item ${it.number} · ${qtyText(it.qty, it.unit) ?? ''}`,
                    checked: !priced && !off.has(it.id),
                    disabled: priced,
                    note: priced ? 'priced' : undefined,
                  }
                })}
              onToggle={(id, on) =>
                setOff(o => {
                  const n = new Set(o)
                  if (on) n.delete(id)
                  else n.add(id)
                  return n
                })
              }
            />
            <ReplyByField
              label="Reply by"
              value={chosen ?? defaultBy}
              onChange={v => setChosen(v && v !== defaultBy ? v : null)}
              note={`${rfq.dueOn ? 'Two working days before our quotation is due.' : 'Three working days from today.'} It can be changed.`}
            />
            {channel === 'email' && chase?.subject ? <SubjectRow subject={chase.subject} /> : null}
          </div>
        ) : null}
        <div className="px-4 py-3">
          {chase ? (
            <FormattedMessage text={text} testId="chase-text" chaseText className={whole ? undefined : 'line-clamp-3'} />
          ) : (
            <p className="text-sm text-fg-muted">Tick at least one item to write the message.</p>
          )}
        </div>
        {whole ? (
          <ChaseNote className="border-t">
            Copying records follow-up {inquiry.chaseCount + 1} for this supplier. {rfqRef(rfq.number)} moves to Waiting and returns if still silent after {formatDay(returnsOn)}. It lists only the
            items this supplier has not priced, and never names the customer or the Q-Tech price.
          </ChaseNote>
        ) : null}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 border-t bg-deep px-4 py-3">
          <div ref={actionsRef} className="flex flex-wrap items-start gap-2">
            {both.whatsapp && both.email ? (
              <MessageActions
                to={recipient ?? { name: inquiry.supplierName }}
                text={both.whatsapp.body}
                email={{ subject: both.email.subject, body: both.email.body }}
                variant={main && !opened ? 'primary' : 'secondary'}
                copy={{ label: 'Copy and record follow-up', onCopy: doChase, busy, busyLabel: 'Recording follow-up' }}
                onOpen={() => {
                  setOpened(true)
                  void record()
                }}
                channel={channel}
                onChannelChange={onChannel}
              />
            ) : (
              <Button variant={main ? 'primary' : 'secondary'} icon={Copy} disabled className="w-fit">
                Copy and record follow-up
              </Button>
            )}
            {opened && chase && !once.has(inquiry.id) ? (
              <Button variant="primary" icon={Check} busy={busy} busyLabel="Recording follow-up" onClick={() => void record()}>
                Record follow-up
              </Button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <MoreToggle open={whole} onToggle={() => setWhole(w => !w)} controls={wholeId} />
            {/* The other channel is a rare switch: it waits with the whole message (both Open buttons already show). */}
            {whole ? <ChannelLink value={channel} onChange={onChannel} /> : null}
            <span className="text-sm text-fg-muted">{inquiry.chaseCount === 0 ? 'Not followed up yet' : `Followed up ${inquiry.chaseCount === 1 ? 'once' : `${inquiry.chaseCount} times`} already`}</span>
          </div>
          {others.length > 1 && onPick ? (
            <label className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-fg-2">
              <span>Message for</span>
              <Select
                className="w-auto min-w-[12rem] max-w-full"
                value={inquiry.id}
                onChange={e => onPick(e.target.value)}
                options={others.map(o => ({ value: o.id, label: o.supplierName }))}
              />
            </label>
          ) : null}
        </div>
      </div>
    </div>
  )
}
