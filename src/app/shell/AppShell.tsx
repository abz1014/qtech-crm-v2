import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '@/app/ErrorBoundary'
import { activeLink, navItemForPath, railLinks, type CountKey } from '@/app/navConfig'
import { useSession, type SessionUser } from '@/app/session'
import { ToastProvider } from '@/ui/Toast'
import { useSearchPaletteSource } from '@/features/search/paletteSource'
import { PaletteHost } from '@/app/palette/PaletteHost'
import { usePalette } from '@/app/palette/usePalette'
import { BottomTabs, MobileBar } from '@/app/shell/MobileChrome'
import { MobileBarProvider } from '@/app/shell/MobileBarProvider'
import { CaptureProvider } from '@/app/capture/CaptureProvider'
import { Rail } from '@/app/shell/Rail'
import { useRailCollapsed } from '@/app/shell/useRailCollapsed'
import { TopBar } from '@/app/shell/TopBar'
import { TargetSlot } from '@/app/shell/TargetSlot'
import type { NavCounts } from '@/app/shell/useNavCounts'
import { usePageSettled } from '@/app/usePageSettled'
import { markContentDrawn, whenContentDrawn } from '@/lib/afterContent'
import { preloadPopover } from '@/ui/popoverStore'
import { preloadDialog } from '@/ui/dialogStore'
import { preloadTooltip } from '@/ui/tooltipStore'
import { NavCountsContext } from '@/app/shell/navCountsContext'
import { useRouteFocus } from '@/app/shell/useRouteFocus'
import { useKeyboardScroll } from '@/app/shell/useKeyboardScroll'
import { OfflineSkeletonNotice } from '@/ui/OfflineNotOpened'

/*
 * The top bar's counts read the whole Today list (a dozen requests). They load, with the Today rules, once the page has its
 * data (perf/lcp). A failed download only means no numbers, never a broken shell.
 */
// Help and the install/update toasts are not on the first screen: downloaded once the page has settled (perf: first-load JS).
const HelpHost = lazy(() => import('@/features/help/HelpHost').then(m => ({ default: m.HelpHost })))
const PwaPrompts = lazy(() => import('@/app/shell/PwaPrompts').then(m => ({ default: m.PwaPrompts })))
const NavCountsSource = lazy(() => import('@/app/shell/useNavCounts').catch(() => ({ default: () => null })))

interface AppShellProps {
  /** Counts beside the destinations. Today and RFQs are read from the shared cache; a value passed here wins. */
  counts?: Partial<Record<CountKey, number>>
}

/**
 * AppShell composite (INVENTORY section 2; Forest, 02-navigation.html). A viewport-tall frame: from 768 up the forest rail on the
 * left (240, or 72 from 768 to 1023 and when collapsed) and the top bar above one scrolling <main>; below 768 the forest top band,
 * <main> and the bottom bar. A render error inside a page is caught here, so the navigation stays usable and the person can move on.
 */
export function AppShell({ counts }: AppShellProps) {
  const session = useSession()
  if (session.status !== 'signed-in') return null
  return (
    <ToastProvider>
      <CaptureProvider>
        <PaletteHost role={session.user.role} personId={session.user.id}>
          <MobileBarProvider>
            <Frame user={session.user} counts={counts} />
          </MobileBarProvider>
        </PaletteHost>
      </CaptureProvider>
    </ToastProvider>
  )
}

/**
 * The phone bar's title for the screens that live inside a destination but are not it (RFQs and Orders both light Jobs, the
 * New RFQ page sits outside every destination): what the screen is, not its parent's name.
 */
function phoneTitle(pathname: string): string | undefined {
  const at = (p: string) => pathname === p || pathname === `${p}/`
  if (at('/rfqs/new')) return 'New RFQ'
  if (at('/rfqs')) return 'RFQs'
  if (pathname.startsWith('/rfqs/')) return 'RFQ'
  if (at('/orders')) return 'Orders'
  if (pathname.startsWith('/orders/')) return 'Order'
  if (at('/reports') || pathname.startsWith('/reports/')) return 'Reports'
  return undefined
}

function Frame({ user, counts: given }: { user: SessionUser; counts?: Partial<Record<CountKey, number>> }) {
  const [nav, setNav] = useState<{ counts: NavCounts; ready: boolean }>({ counts: {}, ready: false })
  const settled = usePageSettled()
  const counts = { ...nav.counts, ...given }
  // One badge (redesign phase 0, plan section (c)): Today's. The other numbers still reach the pages (NavCountsContext).
  const badges = { today: counts.today }
  // ...and Money's red dot while an invoice is late (no number anywhere else)
  const dots = { money: nav.counts.moneyLate === true }
  useEffect(() => {
    if (settled) markContentDrawn()
  }, [settled])
  // The Radix half of every popover, menu and tooltip is downloaded once the content is drawn (src/ui/Popover.tsx), not with the first page.
  useEffect(() => {
    if (import.meta.env.MODE === 'test') return // loaded up front by src/test/setup.ts
    let t: number | undefined
    whenContentDrawn(() => {
      t = window.setTimeout(() => {
        void Promise.all([preloadPopover(), preloadDialog(), preloadTooltip()]).then(() => void (document.documentElement.dataset.radixReady = '1')) // e2e waits for this: the swap rebuilds triggers
      }, 1500)
    })
    return () => window.clearTimeout(t)
  }, [])
  const palette = usePalette()
  useSearchPaletteSource()
  const { pathname, search } = useLocation()
  const [collapsed, toggleRail] = useRailCollapsed()
  // The lane the address belongs to (Sell, Deliver: two views of /jobs) names the page before the route's own destination does.
  const lane = activeLink(railLinks(user.role), pathname, search)
  const active = navItemForPath(pathname)
  const inSettings = pathname === '/settings' || pathname.startsWith('/settings/')
  const section = lane?.label ?? active?.label ?? (inSettings ? 'Settings' : null)
  const title = phoneTitle(pathname) ?? section ?? 'Q-Tech CRM'

  useRouteFocus(pathname, section)
  const mainRef = useRef<HTMLElement>(null)
  useKeyboardScroll(mainRef)

  return (
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] bg-canvas md:grid-cols-[auto_minmax(0,1fr)] md:grid-rows-[auto_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only rounded-control border bg-surface px-3 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-toast"
      >
        Skip to content
      </a>
      <Rail user={user} counts={badges} dots={dots} collapsed={collapsed} onToggle={toggleRail} />
      {/* The target chip waits for the page's data (settled), as the counts do: it is never on the first paint's path. */}
      <TopBar user={user} onSearch={palette.open} target={<TargetSlot role={user.role} ready={settled} />} />
      <MobileBar user={user} title={title} onSearch={palette.open} target={<TargetSlot role={user.role} ready={settled} touch />} />
      <main ref={mainRef} id="main" tabIndex={-1} className="relative min-h-0 min-w-0 overflow-y-auto focus:outline-none">
        {/* Offline on a page this device never kept: says so above its placeholders instead of leaving them to pulse. */}
        <OfflineSkeletonNotice root={mainRef} />
        <ErrorBoundary key={pathname} variant="inline">
          <NavCountsContext.Provider value={nav.ready ? counts : null}>
            <Outlet />
          </NavCountsContext.Provider>
        </ErrorBoundary>
      </main>
      <BottomTabs role={user.role} counts={badges} dots={dots} />
      {settled ? (
        <Suspense fallback={null}>
          <HelpHost />
          <PwaPrompts />
          <NavCountsSource user={user} onCounts={setNav} />
        </Suspense>
      ) : null}
    </div>
  )
}
