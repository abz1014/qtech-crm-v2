import { describe, expect, it } from 'vitest'
import { resolveStatus } from '@/lib/status'
import { daysSince, dueChipLabel, dueIsUrgent, dueSubLabel, itemCoverage, refBreaks, sentLine } from './detailView'

describe('itemCoverage', () => {
  it('counts the prices when nobody is still to answer; "so far" while somebody is', () => {
    expect(itemCoverage(3, 0, 3, 3)).toEqual({ kind: 'covered', value: 'priced', detail: '3 prices' })
    expect(itemCoverage(1, 0, 2, 2).detail).toBe('1 price')
    expect(itemCoverage(1, 1, 2, 3)).toEqual({ kind: 'partly', value: 'priced', detail: '1 price so far' })
    expect(itemCoverage(2, 2, 2, 4).detail).toBe('2 prices so far')
  })
  it('"No price yet" once others replied and nobody priced it; "Waiting for prices" while somebody asked has not answered', () => {
    expect(itemCoverage(0, 1, 2, 3)).toEqual({ kind: 'uncovered', value: 'none' })
    expect(itemCoverage(0, 2, 0, 2)).toEqual({ kind: 'none', value: 'waiting' })
  })
  it('no item chip while nobody is asked (the header says "Ready to quote"); "No price yet" when everyone asked said no', () => {
    expect(itemCoverage(0, 0, 0, 0)).toEqual({ kind: 'unasked', value: null })
    expect(itemCoverage(0, 0, 0, 2)).toEqual({ kind: 'uncovered', value: 'none' })
  })
  it('every value is an item-price key in the registry', () => {
    for (const v of ['priced', 'waiting', 'none']) expect(() => resolveStatus('item-price', v)).not.toThrow()
  })
})

describe('sentLine and dates', () => {
  it('says what happened to the enquiry', () => {
    const base = { sentOn: '2026-11-22', lastChasedOn: null, chaseCount: 0, noOfferOn: null }
    expect(sentLine({ ...base, quoteReceivedOn: '2026-11-23' })).toBe('Asked Sun 22 Nov · replied Mon 23 Nov')
    expect(sentLine({ ...base, lastChasedOn: '2026-11-25', chaseCount: 1 })).toBe('Asked Sun 22 Nov · followed up Wed 25 Nov')
    expect(sentLine({ ...base, noOfferOn: '2026-11-23' })).toBe("Asked Sun 22 Nov · cannot quote Mon 23 Nov")
    expect(sentLine({ ...base, sentOn: null })).toBe('Not asked yet')
    // only "Yes, sent" (sent_confirmed_at, 0097) turns Asked into Sent
    expect(sentLine({ ...base, sentConfirmedAt: '2026-11-22T10:00:00Z' })).toBe('Sent Sun 22 Nov')
  })
  it('counts whole days', () => {
    expect(daysSince('2026-11-22', '2026-11-27')).toBe(5)
    expect(daysSince('2026-11-27', '2026-11-22')).toBe(0)
  })
  it('words the deadline chip and the bid-due line', () => {
    expect(dueChipLabel(4, false)).toBe('Due in 4 days')
    expect(dueChipLabel(1, false)).toBe('Due tomorrow')
    expect(dueChipLabel(0, false)).toBe('Due today')
    expect(dueChipLabel(-2, true)).toBe('2 days overdue')
    expect(dueChipLabel(20, false)).toBeNull()
    expect(dueChipLabel(null, false)).toBeNull()
  })
  it('the due date is urgent (orange) only when overdue or two days or less away', () => {
    expect(dueIsUrgent(7, false)).toBe(false)
    expect(dueIsUrgent(3, false)).toBe(false)
    expect(dueIsUrgent(2, false)).toBe(true)
    expect(dueIsUrgent(0, false)).toBe(true)
    expect(dueIsUrgent(-1, true)).toBe(true)
    expect(dueIsUrgent(null, false)).toBe(false)
  })
  it('a long customer ref breaks after each separator', () => {
    expect(refBreaks('RFF/PUR/261/1')).toEqual(['RFF/', 'PUR/', '261/', '1'])
    expect(refBreaks('KRS-MM-0457')).toEqual(['KRS-', 'MM-', '0457'])
    expect(refBreaks('PO123')).toEqual(['PO123'])
    expect(dueSubLabel(4)).toBe('In 4 days')
    expect(dueSubLabel(0)).toBe('Today')
    expect(dueSubLabel(-3)).toBe('3 days ago')
  })
})
