import { describe, it, expect } from 'vitest'
import { APP_URL, shareApp } from '../src/lib/share.js'
import { appQr } from '../src/pixel/sprites/qr.js'
import { qrRows } from '../scripts/lib/qr.mjs'

describe('share', () => {
  it('QR sprite encodes APP_URL (regenerate with scripts/make-qr.mjs)', () => {
    expect(appQr.frames[0]).toEqual(qrRows())
  })
  it('uses the share sheet when available', async () => {
    let got
    expect(await shareApp({ share: async (d) => { got = d } })).toBe('shared')
    expect(got.url).toBe(APP_URL)
  })
  it('treats a closed share sheet as cancelled', async () => {
    const abort = Object.assign(new Error('x'), { name: 'AbortError' })
    expect(await shareApp({ share: async () => { throw abort } })).toBe('cancelled')
  })
  it('falls back to the clipboard, then reports failure', async () => {
    let copied
    expect(await shareApp({ clipboard: { writeText: async (t) => { copied = t } } })).toBe('copied')
    expect(copied).toBe(APP_URL)
    expect(await shareApp({})).toBe('failed')
  })
})
