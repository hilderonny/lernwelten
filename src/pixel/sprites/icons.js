// UI icons, 8×8. Dark outline, light from the top left.
import { sprite, recolor } from '../schema.js'

export const heart = sprite('heart', `
  .00..00.
  0pR00RR0
  0pRRRRR0
  0RRRRRr0
  .0RRRr0.
  ..0Rr0..
  ...00...
  ........
`)
export const heartEmpty = recolor(heart, { p: '4', R: '3', r: '2' }, 'heart-empty')

export const star = sprite('star', `
  ...00...
  ..0YY0..
  000YY000
  0YYYYYy0
  .0YYYy0.
  .0YyyY0.
  0Yy00yy0
  000..000
`)
export const starEmpty = recolor(star, { Y: '4', y: '3' }, 'star-empty')

export const lock = sprite('lock', `
  ..0000..
  .03..30.
  .03..30.
  00000000
  0YYYYYy0
  0YY00Yy0
  0YYYYyy0
  00000000
`)

export const check = sprite('check', `
  ......00
  .....0l0
  00..0lG0
  0l00lG0.
  0GllG0..
  .0GG0...
  ..00....
  ........
`)

export const cross = sprite('cross', `
  00....00
  040..040
  .040040.
  ..0440..
  ..0440..
  .040040.
  040..040
  00....00
`)

export const flame = sprite('flame', `
  ...0....
  ..0O0...
  .0OO0.0.
  .0OYO0O0
  0OYYOOO0
  0OYYYYO0
  .0OYYO0.
  ..0000..
`)

// Placeholder for the M5 currency (not used in the game yet).
export const coin = sprite('coin', `
  ..0000..
  .0YYYY0.
  0Y5YYYy0
  0Y5YYYy0
  0YYYYYy0
  0YYYYyy0
  .0yyyy0.
  ..0000..
`)

export const arrowRight = sprite('arrow-right', `
  .00.....
  .050....
  .0550...
  .05550..
  .05550..
  .0550...
  .050....
  .00.....
`)
export const arrowLeft = { ...arrowRight, id: 'arrow-left', frames: arrowRight.frames.map((f) => f.map((r) => [...r].reverse().join(''))) }

export const book = sprite('book', `
  ........
  00000000
  0550c550
  0450c540
  0450c540
  0440c440
  00000000
  ........
`)

// Effect sprite (no outline): correct answers and unlocked map nodes.
export const sparkle = sprite('sparkle', `
  ........
  ...Y....
  ...Y....
  .YY5YY..
  ...Y....
  ...Y....
  ........
  ........
`, `
  ........
  .Y...Y..
  ..Y.Y...
  ...5....
  ..Y.Y...
  .Y...Y..
  ........
  ........
`)
sparkle.fps = 6

export const icons = [heart, heartEmpty, star, starEmpty, lock, check, cross, flame, coin, arrowRight, arrowLeft, book, sparkle]
