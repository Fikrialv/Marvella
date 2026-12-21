import { describe, expect, it } from 'vitest'
import { assessExpiry } from './expiry'
describe('expiry assessment', () => {
  it('keeps missing dates unknown', () => expect(assessExpiry('', '2026-12-21')).toBe('unknown'))
  it('rejects invalid dates', () => expect(assessExpiry('2026-02-30', '2026-12-21')).toBe('unknown'))
  it('flags past dates for review', () => expect(assessExpiry('2026-12-20', '2026-12-21')).toBe('review'))
  it('classifies today and tomorrow as critical', () => expect(assessExpiry('2026-12-22', '2026-12-21')).toBe('critical'))
  it('classifies two days as warning', () => expect(assessExpiry('2026-12-23', '2026-12-21')).toBe('warning'))
  it('classifies four days as stable', () => expect(assessExpiry('2026-12-25', '2026-12-21')).toBe('stable'))
})
