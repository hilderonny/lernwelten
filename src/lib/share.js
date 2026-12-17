// Passing the app on: the public URL (shown as QR code on the profile page)
// and sharing it via the system share sheet, with a clipboard fallback.
/** URL of the original Lernwelten (fallback outside the browser, default QR). */
export const UPSTREAM_URL = 'https://hilderonny.github.io/lernwelten/'

/** The app's own URL, derived from the page address (works in forks): hash and file name stripped. */
export function appUrl(href = globalThis.location?.href) {
  if (!href) return UPSTREAM_URL
  return new URL('./', href.split('#')[0]).href
}

export const APP_URL = appUrl()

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
