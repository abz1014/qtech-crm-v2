import { useMemo, useState } from 'react'
import { useChannelPreference } from '@/lib/useChannelPreference'
import { Check, MessageSquareWarning, Phone } from 'lucide-react'
import { useSession } from '@/app/session'
import { copyToClipboard } from '@/lib/clipboard'
import { businessToday } from '@/lib/dates'
import { formatDay } from '@/lib/formatDay'
import { mapPgError } from '@/lib/pgErrors'
import { orderRef } from '@/lib/refs'
import { Banner } from '@/ui/Banner'
import { Button } from '@/ui/Button'
import { Icon } from '@/ui/Icon'
import { ChannelLink } from '@/ui/ChannelLink'
import { Dialog, DialogContent } from '@/ui/Dialog'
import { MessageActions } from '@/ui/MessageActions'
import { WhatsAppText } from '@/ui/WhatsAppText'
import { Skeleton } from '@/ui/Skeleton'
import { useToast } from '@/ui/useToast'
import { useRecordOnce } from '@/ui/useRecordOnce'
import { chaseClipboardText, COMPANY_NAME } from '@/features/rfqs/lib'
import { buildGoodsDraft } from '@/features/today/chaseDraft'
import { performChase, useLegDraft, useRefreshAfterChase } from '@/features/today/hooks'
import type { OrderHeader, OrderLegRow } from '@/features/orders/api'
import { useMyJobTitle } from '@/features/orders/hooks'

/*
 * Goods chase from the order page (O03). It reuses the R16 generator (buildGoodsDraft, so the wording, the reference and the firmer tone
 * after 30 days are the same as on Today) and the R16 stamp (stamp_goods_chase through performChase, with the same 10 s Undo).
 * "Copy and mark chased" is one tap: copy, stamp, Undo. Open in WhatsApp / Open in email is one tap too (owner decision 2026-11-30):
 * opening stamps the chase with the same Undo, once, and closes the dialog.
 * The message shown is in the channel the person used last (useChannelPreference); the other is a quiet link (ChannelLink, R2-07),
 * never a two-option switch. The Open in WhatsApp / Open in email buttons are the footer's MessageActions, so ChannelLink here has no
 * open slot of its own (it would draw the same button twice).
 */
export function GoodsChaseDialog({ order, leg, onClose }: { order: OrderHeader; leg: OrderLegRow; onClose: () => void }) {
  const session = useSession()
  const user = session.status === 'signed-in' ? session.user : null
  const { toast } = useToast()
  const refresh = useRefreshAfterChase()
  const draftData = useLegDraft(leg.id)
  const jobTitle = useMyJobTitle(user?.id)
  // the person's last WhatsApp / Email choice, remembered on this device (useChannelPreference)
  const [channel, setChannel] = useChannelPreference()
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  // A WhatsApp / email link was opened: that records the follow-up (owner decision 2026-11-30), once until an Undo. If the record
  // failed the dialog stays open and offers "Record follow-up" to try again.
  const [opened, setOpened] = useState(false)
  const once = useRecordOnce()
  const today = businessToday()

  const draft = useMemo(() => {
    if (!draftData.data || !leg.expectedOn) return null
    return buildGoodsDraft({
      leg: {
        id: leg.id,
        orderId: order.id,
        orderNumber: order.number,
        ownerId: order.owner?.id ?? null,
        customerName: order.companyName,
        supplierName: leg.supplierName,
        reference: leg.reference,
        orderedOn: order.orderedOn,
        placedOn: leg.placedOn,
        expectedOn: leg.expectedOn,
        receivedOn: leg.receivedOn,
        deliveredOn: leg.deliveredOn,
        lastChasedOn: leg.lastChasedOn,
        chaseCount: leg.chaseCount,
      },
      data: draftData.data,
      today,
      signature: { name: user?.name ?? COMPANY_NAME, company: COMPANY_NAME, jobTitle: jobTitle.data ?? null },
    })
  }, [draftData.data, leg, order, today, user?.name, jobTitle.data])

  const text = draft ? chaseClipboardText(channel === 'email' ? draft.email : draft.whatsapp) : ''

  /** Stamps the chase with Undo and closes the dialog; true when it stamped. `copied`: the copy button did it, else a link was opened. */
  const mark = async (copied: boolean): Promise<boolean> => {
    try {
      const r = await performChase({ kind: 'goods', legId: leg.id, before: { lastChasedOn: leg.lastChasedOn, chaseCount: leg.chaseCount } })
      setCopied(true)
      toast({
        title: `${copied ? 'Copied. ' : ''}${leg.supplierName} marked as followed up.`,
        body: orderRef(order.number),
        tone: 'success',
        undo: {
          seconds: 10,
          onUndo: async () => {
            try {
              await r.undo()
              setCopied(false)
              once.forget(leg.id)
            } finally {
              void refresh()
            }
          },
          onSettle: () => void refresh(),
          settledTitle: `${leg.supplierName} marked as followed up`,
          undoneTitle: 'Undone.',
          undoneBody: `${leg.supplierName} is not marked as followed up.`,
        },
      })
      onClose()
      return true
    } catch (err) {
      toast({ title: copied ? 'Copied, but it was not marked' : 'It was not marked', body: mapPgError(err).message, tone: 'danger' })
      return false
    }
  }

  const copyAndMark = async () => {
    if (!draft || busy) return
    setBusy(true)
    try {
      // The copy comes first inside the tap: a browser only allows it during the gesture.
      if (!(await copyToClipboard(text))) {
        toast({ title: 'Could not copy the message', body: 'Select the text and copy it manually. Nothing was marked.', tone: 'danger' })
        return
      }
      await mark(true)
    } finally {
      setBusy(false)
    }
  }

  /** A link was opened, or "Record follow-up" after an open whose record failed: stamps once, with Undo. */
  const markOnly = () =>
    once.run(leg.id, async () => {
      if (!draft || busy || copied) return false
      setBusy(true)
      try {
        return await mark(false)
      } finally {
        setBusy(false)
      }
    })

  return (
    <Dialog open busy={busy} onOpenChange={o => (o ? null : onClose())}>
      <DialogContent
        size="lg"
        title="Follow up on delivery"
        context={`${orderRef(order.number)} · ${leg.supplierName}${leg.expectedOn ? ` · expected ${formatDay(leg.expectedOn)}` : ''}`}
        icon={MessageSquareWarning}
        footer={
          <>
            <Button data-cancel onClick={onClose} disabled={busy}>
              Close
            </Button>
            {copied ? (
              <Button icon={Check} disabled>
                Follow-up recorded today
              </Button>
            ) : draft ? (
              <>
                <MessageActions
                  to={draft.contact}
                  text={draft.whatsapp.body}
                  email={{ subject: draft.email.subject, body: draft.email.body }}
                  variant={opened ? 'secondary' : 'primary'}
                  copy={{ label: 'Copy and record follow-up', onCopy: copyAndMark, busy, busyLabel: 'Marking' }}
                  onOpen={() => {
                    setOpened(true)
                    void markOnly()
                  }}
                  channel={channel}
                  onChannelChange={setChannel}
                />
                {opened && !once.has(leg.id) ? (
                  <Button variant="primary" icon={Check} busy={busy} busyLabel="Marking" onClick={() => void markOnly()}>
                    Record follow-up
                  </Button>
                ) : null}
              </>
            ) : (
              <Button variant="primary" disabled>
                Copy and record follow-up
              </Button>
            )}
          </>
        }
      >
        <div className="grid gap-3">
          {!leg.expectedOn ? (
            <Banner tone="warning" title="No expected date for these goods">
              The message asks about the expected date, so set one on the supplier order first.
            </Banner>
          ) : draftData.isPending ? (
            <div role="status" className="grid gap-2" aria-busy="true" aria-label="Preparing the message">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : draftData.isError ? (
            <Banner tone="danger" title="The message could not be prepared" action={<Button onClick={() => void draftData.refetch()}>Try again</Button>}>
              Nothing was changed.
            </Banner>
          ) : draft ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm text-fg-2">
                  <Icon icon={Phone} size="sm" className="text-fg-muted" />
                  {draft.contact ? `To ${draft.contact.name}${draft.contact.phone ? ` · ${draft.contact.phone}` : ''}` : 'No contact on record'}
                </span>
                <ChannelLink value={channel} onChange={setChannel} />
              </div>
              <pre data-testid="draft-text" className="max-h-[18rem] overflow-auto whitespace-pre-wrap break-words rounded-control border bg-sunken p-4 font-sans text-sm text-fg">
                {channel === 'email' && draft.email.subject ? `Subject: ${draft.email.subject}\n\n` : ''}
                <WhatsAppText text={(channel === 'email' ? draft.email : draft.whatsapp).body} />
              </pre>
              <p className="text-xs text-fg-muted">
                Copying records a follow-up today (followed up ×{draft.countAfter}). Asks for a dispatch date by {formatDay(draft.answerBy ?? today)}.
                {draft.firm ? ' Firmer wording, because it is more than 30 days late.' : ''}
              </p>
            </>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
