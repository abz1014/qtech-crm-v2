import { formatAmount } from '@/lib/money'
import type { OrderMargin } from '@/features/money/costs/api'

/** "Supplier 700 · Freight 600, booked · Courier 250": what the expected margin (0150) takes off the net sale. Freight is booked or the estimate, never both. */
export function marginParts(m: OrderMargin): string {
  const freight = m.freightSource === 'booked' ? `Freight ${formatAmount(m.freight)}, booked` : m.freightSource === 'estimate' ? `Freight ${formatAmount(m.freight)}, estimate` : 'Freight not entered'
  return [`Supplier ${formatAmount(m.supplierCost)}`, freight, m.courier > 0 ? `Courier ${formatAmount(m.courier)}` : null].filter(Boolean).join(' · ')
}
