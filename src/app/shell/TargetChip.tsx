import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Icon } from '@/ui/Icon'
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/Popover'
import { useBusinessToday, useMyTarget } from '@/features/today/hooks'
import { pkr, targetWorking, type TargetWorking } from '@/features/today/targetModel'

/*
 * The person's own target in the top bar, on every page (loaded by TargetSlot once the page has its data). From 768 a ring and
 * "Target 58%" beside Help; on a phone the ring alone with the percent inside it, one 48 px target beside Search. Tapping it opens a
 * small popover with the tile's figures (TargetTile on Home): achieved of target, ahead or behind pace, the days left, and a link to
 * Home, where the tile shows the full working. Same query (useMyTarget) and the same maths (targetWorking): nothing is worked out here.
 * No target this quarter, a failed read or one still on its way: nothing is drawn.
 */
export function TargetChip({ touch = false }: { touch?: boolean }) {
  const q = useMyTarget()
  const today = useBusinessToday()
  const [open, setOpen] = useState(false)
  const w = q.data ? targetWorking(q.data, today) : null
  if (!w) return null
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {touch ? (
          <button
            type="button"
            data-testid="topbar-target"
            aria-label={`Your ${w.label} target, ${w.donePct}% done`}
            className="relative grid size-touch shrink-0 place-items-center rounded-round transition-opacity duration-fast ease-out hover:opacity-85"
          >
            <Ring fill={w.fillPct} size={40} />
            <span aria-hidden="true" className="num absolute text-xs font-semibold leading-none tracking-tighter">
              {w.donePct}%
            </span>
          </button>
        ) : (
          <button
            type="button"
            data-testid="topbar-target"
            title={`Your ${w.label} target`}
            className="inline-flex h-control shrink-0 items-center gap-2 rounded-pill px-2 text-sm font-medium text-fg-2 transition-colors duration-fast ease-out hover:bg-sunken hover:text-fg 2xl:px-3"
          >
            <Ring fill={w.fillPct} size={20} />
            <span className="whitespace-nowrap">
              <span className="sr-only">Your {w.label} </span>Target <span className="num">{w.donePct}%</span>
            </span>
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent aria-label={`Your ${w.label} target`} align="end" className="grid w-[288px] gap-3">
        <Figures w={w} onLeave={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  )
}

/** A slim progress ring: the track in the text colour, faint, and the achieved share in brand green (capped at a full ring). */
function Ring({ fill, size }: { fill: number; size: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" className="shrink-0 -rotate-90">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-20" />
      {fill > 0 ? (
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${fill} 100`}
          className="stroke-brand-green"
        />
      ) : null}
    </svg>
  )
}

function Figures({ w, onLeave }: { w: TargetWorking; onLeave: () => void }) {
  return (
    <>
      <p className="font-medium text-fg">
        You have <span className="num">{w.donePct}%</span> of your {w.label} target
      </p>
      <div className="grid gap-1">
        <Row k="Achieved" v={pkr(w.achieved)} />
        <Row k={`Target for ${w.label}`} v={pkr(w.target)} />
      </div>
      <Pace w={w} />
      <p className="num text-xs text-fg-muted">
        Day {w.dayOfQuarter} of {w.daysInQuarter} · {w.daysLeft} days left
      </p>
      <Link to="/todo" onClick={onLeave} className="inline-flex min-h-touch items-center justify-self-start font-medium text-primary underline underline-offset-2 md:min-h-0">
        See the working on Home
      </Link>
    </>
  )
}

function Pace({ w }: { w: TargetWorking }) {
  if (w.status === 'on_pace') {
    return (
      <p className="inline-flex items-center gap-1 text-tone-success-fg">
        <Icon icon={CircleCheck} size="sm" /> On pace
      </p>
    )
  }
  const ahead = w.status === 'ahead'
  return (
    <p className={cn('inline-flex items-center gap-1', ahead ? 'text-tone-success-fg' : 'text-tone-warning-fg')}>
      <Icon icon={ahead ? CircleCheck : Clock} size="sm" />
      <span className="num">
        {pkr(ahead ? w.ahead : w.behind)} {ahead ? 'ahead of pace' : 'behind pace'}
      </span>
    </p>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 text-fg-muted">{k}</span>
      <span className="num shrink-0 whitespace-nowrap text-right">{v}</span>
    </div>
  )
}
