import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useRecordOnce } from '@/ui/useRecordOnce'

describe('useRecordOnce (Open records the follow-up, owner decision 2026-11-30)', () => {
  it('records once per key: a second open, even while the first is still saving, records nothing', async () => {
    const { result } = renderHook(() => useRecordOnce())
    let release: (v: boolean) => void = () => {}
    const record = vi.fn(() => new Promise<boolean>(r => (release = r)))
    let first: Promise<boolean> = Promise.resolve(false)
    let second: Promise<boolean> = Promise.resolve(true)
    act(() => {
      first = result.current.run('a', record)
      second = result.current.run('a', record)
    })
    await act(async () => {
      release(true)
      await first
    })
    expect(await second).toBe(false)
    expect(await first).toBe(true)
    expect(record).toHaveBeenCalledTimes(1)
    expect(result.current.has('a')).toBe(true)
    await act(async () => {
      expect(await result.current.run('a', record)).toBe(false)
    })
    expect(record).toHaveBeenCalledTimes(1)
    // another item is its own record
    await act(async () => {
      expect(await result.current.run('b', async () => true)).toBe(true)
    })
  })

  it('a record that failed frees the key, so the Mark button can try again', async () => {
    const { result } = renderHook(() => useRecordOnce())
    await act(async () => {
      expect(await result.current.run('a', async () => false)).toBe(false)
    })
    expect(result.current.has('a')).toBe(false)
    await act(async () => {
      await expect(result.current.run('a', async () => Promise.reject(new Error('x')))).rejects.toThrow('x')
    })
    expect(result.current.has('a')).toBe(false)
    await act(async () => {
      expect(await result.current.run('a', async () => true)).toBe(true)
    })
    expect(result.current.has('a')).toBe(true)
  })

  it('forget (the Undo) lets the next open record again', async () => {
    const { result } = renderHook(() => useRecordOnce())
    const record = vi.fn(async () => true)
    await act(async () => {
      await result.current.run('a', record)
    })
    act(() => result.current.forget('a'))
    expect(result.current.has('a')).toBe(false)
    await act(async () => {
      await result.current.run('a', record)
    })
    expect(record).toHaveBeenCalledTimes(2)
  })
})
