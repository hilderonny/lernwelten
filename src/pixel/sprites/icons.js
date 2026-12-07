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

// Share: arrow out of a tray (profile „Link teilen“).
export const share = sprite('share', `
  ...00...
  ..0000..
  .0.00.0.
  ...00...
  00.00.00
  0......0
  0......0
  00000000
`)

// Bottom navigation (M7): worlds, me, badges, achievements, more.
export const navWorlds = sprite('nav-worlds', `
  ..0000..
  .0cBlG0.
  0cBlGlB0
  0BBlGBB0
  0BBBBlG0
  0BlBBBb0
  .0BBBb0.
  ..0000..
`)
export const navMe = sprite('nav-me', `
  ..0000..
  .0aaaA0.
  .0aaAA0.
  ..0000..
  .0cBBB0.
  0cBBBBb0
  0BBBBBb0
  00000000
`)
export const navBadges = sprite('nav-badges', `
  .0R00B0.
  .0R00B0.
  ..0RB0..
  ..0000..
  .0YYYy0.
  0Y5YYyy0
  .0YYyy0.
  ..0000..
`)
export const navAchievements = sprite('nav-achievements', `
  .000000.
  0Y5YYYy0
  0YYYYYy0
  .0YYYy0.
  ..0Yy0..
  ...00...
  ..0yy0..
  .000000.
`)
export const navMore = sprite('nav-more', `
  ........
  ........
  ........
  00.00.00
  00.00.00
  ........
  ........
  ........
`)

export const icons = [heart, heartEmpty, star, starEmpty, lock, check, cross, flame, arrowRight, arrowLeft, book, sparkle, share,
  navWorlds, navMe, navBadges, navAchievements, navMore]

// Achievement icons, 16×16, one per category (unearned = grey recolour).
export const achMilestone = sprite('ach-milestone', `
  ................
  ..000...........
  ..0300000000000.
  ..03RRRRRRRRRR0.
  ..03RRRRRRRRRr0.
  ..03RRRRRRRR00..
  ..03RRRRRRRr0...
  ..03RRRRRRRR00..
  ..03RRRRRRRRRr0.
  ..03rrrrrrrrrr0.
  ..030000000000..
  ..030...........
  ..030...........
  ..030...........
  .00300..........
  .000000.........
`)
export const achPerfect = sprite('ach-perfect', `
  ................
  .......00.......
  ......0YY0......
  ......0YY0......
  .....0YYYy0.....
  000000YYYy000000
  0YYYYYYYYYYYYYy0
  .0YYYYYYYYYYYy0.
  ..0YYYYYYYYYy0..
  ...0YYYYYYYy0...
  ...0YYYYYYYy0...
  ..0YYYYyyYYYy0..
  ..0YYYy00yYYy0..
  .0YYy00..00yYy0.
  .0yy0......0yy0.
  .000........000.
`)
export const achExplorer = sprite('ach-explorer', `
  .....000000.....
  ...0055555500...
  ..05555RR55540..
  .055555RR555540.
  .05555RRRR55540.
  0555555RR5555540
  0555555RR5555540
  0555555005555540
  0555555225555540
  0555555225555540
  .05555222255540.
  .05555522555540.
  ..055552255540..
  ...0045555400...
  .....000000.....
  ................
`)
const GREY = { R: '3', r: '2', Y: '4', y: '3' }
export const achievementIcons = [achMilestone, achPerfect, achExplorer]
export const achievementIconsGrey = achievementIcons.map((s) => recolor(s, GREY, `${s.id}-grey`))

