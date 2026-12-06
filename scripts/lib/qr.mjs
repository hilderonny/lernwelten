// QR matrix of APP_URL as sprite rows (shared by make-qr.mjs and the test).
import QRCode from 'qrcode'
import { APP_URL } from '../../src/lib/share.js'

export function qrRows(text = APP_URL, quiet = 4) {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules
  const rows = []
  for (let y = -quiet; y < size + quiet; y++) {
    let r = ''
    for (let x = -quiet; x < size + quiet; x++) {
      r += x >= 0 && y >= 0 && x < size && y < size && data[y * size + x] ? '0' : '5'
    }
    rows.push(r)
  }
  return rows
}
