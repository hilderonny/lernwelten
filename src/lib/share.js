// Passing the app on: the public URL (shown as QR code on the profile page)
// and sharing it via the system share sheet, with a clipboard fallback.
export const APP_URL = 'https://hilderonny.github.io/lernwelten/'

/**
 * Share APP_URL. Returns 'shared', 'copied', 'cancelled' (user closed the
 * share sheet) or 'failed' (neither share sheet nor clipboard available).
 */
export async function shareApp(nav = globalThis.navigator) {
  if (nav?.share) {
    try {
      await nav.share({ title: 'Lernwelten', text: 'Lern mit mir in den Lernwelten!', url: APP_URL })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await nav.clipboard.writeText(APP_URL)
    return 'copied'
  } catch {
    return 'failed'
  }
}
