import { useState } from 'react'
import { formatAmount } from '@/lib/money'
import { mapPgError } from '@/lib/pgErrors'
import { orderRef } from '@/lib/refs'
import { cn } from '@/lib/utils'
import { Button } from '@/ui/Button'
import { NumberInput } from '@/ui/form/NumberInput'
import { useToast } from '@/ui/useToast'
import { useOrderMargin, useSetFreightEstimate } from '@/features/money/costs/hooks'
import { marginParts } from '@/features/money/lib/expectedMargin'

/*
 * The expected margin of an order (owner, 30 Nov 2026; v_order_margin, 0150). ADMIN ONLY: the callers mount it only for an admin, and
 * v_order_margin and order_costs give nobody else a row. Sales never see freight or margin; engineers see no money.
 *
 *   Expected margin = net sale - supplier cost (PKR, without GST) - freight - courier.
 *
 * Freight is ONE figure per order. "Freight, estimate" is typed here; once a Freight or Clearing expense is booked against the order the
 * booked amount replaces the estimate in the margin (never both), and the line says so. Courier is what was booked at dispatch.
 */

export function ExpectedMargin({ orderId, orderNumber, className }: { orderId: string; orderNumber: number; className?: string }) {
  const q = useOrderMargin(orderId, true)
  const save = useSetFreightEstimate(orderId)
  const { toast } = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<number | null>(null)
  const m = q.data
  if (!m) return null
  const ref = orderRef(orderNumber)

  const submit = async (value: number | null) => {
    try {
      await save.mutateAsync(value === null ? null : Math.max(0, Math.round(value * 100) / 100))
      setEditing(false)
      toast({ title: value === null ? 'Freight estimate cleared' : 'Freight estimate saved', body: value === null ? ref : `${ref} · PKR ${formatAmount(value)}`, tone: 'success' })
    } catch (err) {
      toast({ title: 'Could not save the freight estimate', body: mapPgError(err, { entity: 'order' }).message, tone: 'danger' })
    }
  }

  return (
    <div className={cn('grid min-w-0 gap-1 text-sm', className)} data-testid="expected-margin">
      <p className="text-fg-2">
        Expected margin{' '}
        {m.expectedMargin === null ? (
          <span className="text-fg-muted">not worked out until the GST question is answered</span>
        ) : (
          <b className={cn('num font-medium', m.expectedMargin < 0 ? 'text-tone-danger-fg' : 'text-fg')} data-testid="expected-margin-value">
            PKR {formatAmount(m.expectedMargin)}
          </b>
        )}
      </p>
      <p className="text-fg-muted">{marginParts(m)}</p>
      {m.supplierLinesLeftOut > 0 ? (
        <p className="text-fg-muted">
          {m.supplierLinesLeftOut === 1 ? '1 line is' : `${m.supplierLinesLeftOut} lines are`} left out of the supplier cost: no PKR supplier price.
        </p>
      ) : null}
      {editing ? (
        <span className="flex flex-wrap items-center gap-2">
          <NumberInput
            aria-label="Freight, estimate, PKR"
            value={draft}
            onChange={setDraft}
            prefix="PKR"
            min={0}
            autoFocus
            className="w-[10rem]"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void submit(draft)
              }
              if (e.key === 'Escape') setEditing(false)
            }}
          />
          <Button size="sm" variant="primary" onClick={() => void submit(draft)} busy={save.isPending} busyLabel="Saving" disabled={draft === null}>
            Save
          </Button>
          <Button size="sm" onClick={() => setEditing(false)} disabled={save.isPending}>
            Cancel
          </Button>
          {m.freightEstimate !== null ? (
            <Button size="sm" variant="quiet" onClick={() => void submit(null)} disabled={save.isPending}>
              Clear
            </Button>
          ) : null}
        </span>
      ) : (
        <span className="flex flex-wrap items-baseline gap-x-2 text-fg-muted">
          <span>
            <span>Freight, estimate</span>{' '}
            {m.freightEstimate !== null ? <span className="num text-fg-2">PKR {formatAmount(m.freightEstimate)}</span> : 'not set'}
            {m.freightSource === 'booked' && m.freightEstimate !== null ? ', replaced by the booked freight' : ''}
          </span>
          <button
            type="button"
            onClick={() => {
              setDraft(m.freightEstimate)
              setEditing(true)
            }}
            className="rounded text-xs font-medium text-primary hover:underline"
            aria-label={m.freightEstimate !== null ? 'Edit the freight estimate' : 'Set the freight estimate'}
          >
            {m.freightEstimate !== null ? 'Edit' : 'Set'}
          </button>
        </span>
      )}
    </div>
  )
}
