import { expect, type Page } from '@playwright/test'

/** The fixed "now" for every gallery run: Friday 27 November 2026, 10:00 in Karachi. */
export const FIXED_NOW = new Date('2026-11-27T10:00:00+05:00')

const FREEZE_CSS = `
  *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; scroll-behavior: auto !important; }
`

import { SCENE_LIST } from '../src/dev/gallery/sceneList'

export interface Scene {
  /** Screenshot and test name. */
  name: string
  /** `?scene=` value. */
  scene: string
  /** Optional interaction that puts the overlay in the state to photograph. */
  steps?: (page: Page) => Promise<void>
}

type Steps = (page: Page) => Promise<void>

/**
 * The scene page is lazy-loaded and the toast is raised from an effect, so its countdown timer can be set after
 * openGallery returns. Running the paused clock before then moves nothing (toast-settled was photographed at "1s").
 */
const toastShown = (page: Page) => page.getByRole('status').first().waitFor()

/** Interactions that open a scene. A scene not listed here is photographed as it loads. */
const STEPS: Record<string, Steps> = {
  'palette-typing': async page => {
    await page.getByRole('combobox').fill('ind')
    await page.clock.runFor(600)
  },
  'palette-empty': async page => {
    await page.getByRole('combobox').fill('zzzz')
    await page.clock.runFor(600)
  },
  'toast-settled': async page => {
    await toastShown(page)
    await page.clock.runFor(1300)
  },
  // Paused: four seconds of the countdown go by, then the pointer rests on the toast and it stops at 6 s.
  'toast-paused': async page => {
    await toastShown(page)
    await page.clock.runFor(4000)
    await page.getByRole('status').first().hover()
  },
  'toast-two': async page => {
    await toastShown(page)
    await page.clock.runFor(2000)
  },
  'toast-phone': async page => {
    await toastShown(page)
    await page.clock.runFor(1000)
  },
  'infotip-open': async page => {
    await page.locator('[data-infotip]').first().click()
  },
  'combobox-open': async page => {
    await page.locator('[data-preview-combo]').click()
    await page.keyboard.type('Ind')
    await page.clock.runFor(300)
  },
}

/**
 * Focus a tooltip's trigger once the Radix half of Tooltip (src/ui/tooltipImpl.tsx) is loaded. The light half fetches it on
 * the first hover or focus and then redraws the trigger. Focused before that, the trigger is swapped under the focus, which is
 * put back by script, so the focus ring showed on some runs and not on others (a different tooltip failed each time on main).
 * A pointerover with no mouse move fetches the Radix half, and the trigger carries Radix's data-state once it is drawn.
 */
const focusTooltip = async (page: Page, hook: string) => {
  const trigger = page.locator(hook)
  await trigger.dispatchEvent('pointerover')
  await expect(trigger).toHaveAttribute('data-state', 'closed')
  await trigger.focus()
  await page.clock.runFor(600)
}

/** The 'overlays' scene holds three things that each open on their own, so it is photographed three times. */
const OVERLAY_VARIANTS: Scene[] = [
  { name: 'tooltip-open', scene: 'overlays', steps: page => focusTooltip(page, '[data-preview-tip]') },
  { name: 'menu-open', scene: 'overlays', steps: async page => void (await page.locator('[data-preview-menu]').click()) },
  { name: 'info-popover-open', scene: 'overlays', steps: async page => void (await page.locator('[data-preview-info]').click()) },
]

/** The 'tooltips' scene holds four tooltips that each open on their own: photographed once per tooltip. */
const TOOLTIP_VARIANTS: Scene[] = (
  [
    ['tooltip-disabled', '[data-preview-disabled] [tabindex="0"]'],
    ['tooltip-long', '[data-preview-long]'],
    ['tooltip-status', '[data-preview-status] [tabindex="0"]'],
    ['tooltip-twoline', '[data-preview-twoline]'],
  ] as const
).map(([name, hook]) => ({
  name,
  scene: 'tooltips',
  steps: (page: Page) => focusTooltip(page, hook),
}))

for (const key of Object.keys(STEPS)) {
  if (!SCENE_LIST.some(s => s.scene === key)) throw new Error(`e2e/support.ts has steps for a scene that does not exist: ${key}`)
}

/** Every scene in SCENE_LIST (src/dev/gallery/sceneList.ts), with the interaction that opens it. */
export const SCENES: Scene[] = SCENE_LIST.flatMap(s =>
  s.scene === 'overlays' ? OVERLAY_VARIANTS : s.scene === 'tooltips' ? TOOLTIP_VARIANTS : [{ name: s.scene, scene: s.scene, steps: STEPS[s.scene] }],
)

/**
 * Open a gallery URL in a state that renders the same every time: the clock is installed at FIXED_NOW
 * and paused (so Date, timers and countdowns stand still), animations and transitions are off, and the
 * Geist faces (the UI face at body and title weights; there is no monospace face) are confirmed loaded before anything is photographed or checked.
 */
export async function openGallery(page: Page, search = ''): Promise<void> {
  await page.clock.install({ time: FIXED_NOW })
  // Stand still before the page exists: no countdown, debounce or relative time can move under a screenshot.
  await page.clock.pauseAt(new Date(FIXED_NOW.getTime() + 1000))
  await page.goto(`/dev/gallery${search}`)
  // The gallery is lazy-loaded: wait for the page itself, or axe can run on an empty document (no main, no h1).
  if (!search.includes('scene=')) await page.getByRole('heading', { level: 1, name: 'Component gallery' }).waitFor()
  await page.addStyleTag({ content: FREEZE_CSS })
  await page.evaluate(() => document.fonts.ready)
  const fonts = await page.evaluate(async () => {
    const faces = ['400 16px "Geist"', '600 16px "Geist"', '800 16px "Geist"']
    await Promise.all(faces.map(f => document.fonts.load(f)))
    return faces.map(f => document.fonts.check(f))
  })
  expect(fonts, 'Geist must be loaded before a baseline is taken').toEqual([true, true, true])
}
