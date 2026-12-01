import { lazy, Suspense } from 'react'
import { seesPrices } from '@/app/session'

/*
 * Where the top bar keeps the person's own target (owner 30 Nov 2026: sales "should be able to see at all times how much of their
 * targets they have completed"). This file is on the first screen's path, so it holds no more than the gate: the chip, its query
 * and the target maths are downloaded once the page has its data (`ready`, the shell's usePageSettled), never before the first paint.
 * Admin and sales only. An engineer gets nothing and no request is made: my_target_progress() answers in PKR amounts, and an engineer's
 * browser never asks for a figure in PKR (owner decision 2026-10-22; e2e/journeys/engineer.spec.ts MONEY_REQUEST).
 * A failed download only means no chip, never a broken bar.
 */
const TargetChip = lazy(() =>
  import('@/app/shell/TargetChip').then(m => ({ default: m.TargetChip })).catch(() => ({ default: () => null })),
)

export function TargetSlot({ role, ready, touch = false }: { role: string; ready: boolean; touch?: boolean }) {
  if (!ready || !seesPrices(role)) return null
  return (
    <Suspense fallback={null}>
      <TargetChip touch={touch} />
    </Suspense>
  )
}
