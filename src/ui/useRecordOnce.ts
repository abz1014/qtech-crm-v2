import { useRef, useState } from 'react'

/*
 * useRecordOnce (owner decision 2026-11-30, cut 3): Open in WhatsApp / Open in email records the follow-up itself, so a second
 * open of the same message, or a double tap, must not record a second one. `run(key, record)` calls `record` only when nothing is
 * recorded (or recording) for `key`; `record` returns true when it stamped. A failed record frees the key, so the screen's own
 * Mark button can try again. `forget(key)` is for the Undo: once taken back, opening again records again.
 *
 *   const once = useRecordOnce()
 *   <MessageActions ... onOpen={() => void once.run(item.key, () => mark(false))} />
 *   undo: { onUndo: async () => { await r.undo(); once.forget(item.key) } }
 *   {opened && !once.has(item.key) ? <Button onClick={() => void once.run(item.key, () => mark(false))}>Mark chased</Button> : null}
 *
 * Per screen instance: it lives as long as the card, panel or dialog that holds it.
 */
export function useRecordOnce() {
  // The ref guards the tap (two taps in one frame see it at once); the state draws the screen.
  const keys = useRef(new Set<string>())
  const [shown, setShown] = useState<ReadonlySet<string>>(() => new Set())
  const sync = () => setShown(new Set(keys.current))

  const run = async (key: string, record: () => Promise<boolean>): Promise<boolean> => {
    if (keys.current.has(key)) return false
    keys.current.add(key)
    let ok = false
    try {
      ok = await record()
    } finally {
      if (!ok) keys.current.delete(key)
      sync()
    }
    return ok
  }

  const forget = (key: string) => {
    if (keys.current.delete(key)) sync()
  }

  const has = (key: string) => shown.has(key)

  return { run, forget, has }
}
