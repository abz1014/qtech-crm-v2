import { Copy } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/app/session'
import { copyToClipboard } from '@/lib/clipboard'
import { businessToday } from '@/lib/dates'
import { mapPgError } from '@/lib/pgErrors'
import { orderRef } from '@/lib/refs'
import { Button } from '@/ui/Button'
import { useToast } from '@/ui/useToast'
import { useRecordOnce } from '@/ui/useRecordOnce'
import { invalidateAfter } from '@/features/invalidation'
import type { OrderHeader, OrderMoney } from '@/features/orders/api'
import { qk } from '@/features/queryKeys'
// The two files the reminder needs, not the rfqs/lib barrel (which brings the enquiry parser and every chase text with it).
import { chaseClipboardText, COMPANY_NAME } from '@/features/rfqs/lib/chaseCommon'
import { generatePaymentReminder } from '@/features/rfqs/lib/paymentReminder'

/**
 * Today's usePaymentDraft (same key, same read, same refetch), with Today's reads module fetched when the read starts instead of with
 * the order page's first download (perf/lcp): today/api brings Today's whole rule engine, and this button sits in the order's header.
 */
function usePaymentDraft(orderId: string) {
  return useQuery({
    queryKey: qk.today.payment(orderId),
    queryFn: () => import('@/features/today/api').then(m => m.getPaymentDraft(orderId)),
    refetchOnMount: 'always',
  })
}

/*
 * Sales' one green button on an invoiced order the customer still owes on (UX audit P1): the payment reminder in the approved wording
 * (rfqs/lib/paymentReminder.ts, the same text Today and To collect copy), put on the clipboard for WhatsApp. One tap, nothing typed.
 * Owner decision 2026-11-30 (cut 3): the tap also marks the order's invoices reminded (stamp_payment_reminder through performChase,
 * as To do and Money do) with the same 10 s Undo, so the reminder is on record. Copying again on the same page copies but does not
 * record a second reminder until an Undo (useRecordOnce). Admin and sales only (the invoices it reads are refused to an engineer,
 * who never sees this button).
 */
export function CopyReminderButton({ order, money, className, variant = 'primary' }: { order: OrderHeader; money: OrderMoney | null | undefined; className?: string; variant?: 'primary' | 'secondary' | 'quiet' }) {
  const { toast } = useToast()
  const session = useSession()
  const draft = usePaymentDraft(order.id)
  const client = useQueryClient()
  const once = useRecordOnce()
  const refresh = () => invalidateAfter(client, 'payment.remind', {})
  const copy = async () => {
    const d = draft.data
    if (!d || !money || !money.dueOn) {
      toast({ title: 'The reminder is not ready yet', body: draft.isError ? 'The invoice did not load. Reload to try again.' : 'Try again in a moment.', tone: 'danger' })
      return
    }
    const count = Math.max(0, ...d.invoices.map(i => i.reminderCount))
    const last = d.invoices.map(i => i.lastRemindedOn).filter((x): x is string => Boolean(x)).sort().pop() ?? null
    const t = generatePaymentReminder({
      invoiceNumber: d.invoiceNumber,
      invoiceDate: d.invoiceDate,
      customerPo: d.customerPo,
      balance: money.balance,
      settled: money.settled,
      dueOn: money.dueOn,
      today: businessToday(),
      reminderCount: count,
      lastRemindedOn: last,
      contactName: d.contact?.name ?? null,
      signature: { name: session.status === 'signed-in' ? session.user.name : COMPANY_NAME, company: COMPANY_NAME },
      variant: 'whatsapp',
      invoiceNumbers: d.invoiceNumbers,
    })
    const ok = await copyToClipboard(chaseClipboardText(t))
    const paste = `Paste it into ${d.contact?.name ? `${d.contact.name}'s` : "the customer's"} chat.`
    if (!ok) {
      toast({ title: 'Could not copy the reminder', body: 'Nothing was changed.', tone: 'danger' })
      return
    }
    const ids = d.invoices.map(i => i.id)
    // Already marked from this page (or no invoice to mark): the copy alone, never a second reminder on record.
    if (ids.length === 0 || once.has(order.id)) {
      toast({ title: 'Reminder copied', body: paste, tone: 'success' })
      return
    }
    await once.run(order.id, () => record(ids, d.invoices, paste))
  }

  /** Marks the order's invoices reminded, with Undo; true when it stamped. Today's stamp code loads at the tap, not with the page. */
  const record = async (ids: string[], before: Array<{ id: string; lastRemindedOn: string | null; reminderCount: number }>, paste: string): Promise<boolean> => {
    const ref = orderRef(order.number)
    try {
      const { performChase } = await import('@/features/today/hooks')
      const r = await performChase({ kind: 'payment', invoiceIds: ids, before })
      toast({
        title: `Reminder copied. ${ref} marked reminded.`,
        body: paste,
        tone: 'success',
        undo: {
          seconds: 10,
          onUndo: async () => {
            try {
              await r.undo()
              once.forget(order.id)
            } finally {
              void refresh()
            }
          },
          onSettle: () => void refresh(),
          settledTitle: `${ref} marked reminded`,
          undoneTitle: 'Undone.',
          undoneBody: `${ref} is not marked reminded. The reminder is still copied.`,
        },
      })
      return true
    } catch (err) {
      toast({ title: 'Copied, but it was not marked', body: mapPgError(err).message, tone: 'danger' })
      return false
    }
  }
  return (
    <Button variant={variant} icon={Copy} className={className} onClick={() => void copy()}>
      Copy reminder
    </Button>
  )
}
