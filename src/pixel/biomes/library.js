// Biome "library" (Bibliothek): building interiors – parquet floor, red carpet
// as path, blue rugs as "water", shelves, books, candles. 16×16 tiles, 32×32
// landmark. Ground, path and rug tiles have no outline.
import { sprite, recolor } from '../schema.js'
import roman from './roman.js'
import desert from './desert.js'

const ground0 = sprite('library-ground-0', `
    kkkkkkkkkkkkkkkk
    kkkkkNkkkkkkkkkk
    kkkkkNkkkkkkkkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkkkkkkkkkkkNkkk
    kkkkkkkkkkkkNkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkNkkkkkkkkkkkkk
    kkNkkkkkkkkkkkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkkkkkkkkNkkkkkk
    kkkkkkkkkNkkkkkk
    NNNNNNNNNNNNNNNN
  `)

const ground1 = sprite('library-ground-1', `
    kkkkkkkkkkkkkkkk
    keeekNkskkkkkkkk
    kkkkkNkkkkkkkkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkkkkkkkeeekNkkk
    kkkkkkkkkkkkNkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkNkeeeekkkkkksk
    kkNkkkkkkkkkkkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkskkkkkkNkeeekk
    kkkkkkkkkNkkkkkk
    NNNNNNNNNNNNNNNN
  `)

const ground2 = sprite('library-ground-2', `
    kkkkkkkkkkkkkkkk
    kkkkkNkkkeeekkkk
    kkkkkNkkkenekkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkeeekkkkkkkNkkk
    kkkkkkkkkkkkNkkk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    ksNkkkkkkkkkkkkk
    kkNkkkkkkkkkkskk
    NNNNNNNNNNNNNNNN
    kkkkkkkkkkkkkkkk
    kkkkkkeekNkkkkkk
    kkkkkkkkkNkkkkkk
    NNNNNNNNNNNNNNNN
  `)

const path = sprite('library-path', `
    RRRrRRRRRRRRrRRR
    RRRRRRRRRRRRRRRR
    RRRRRRRRRRRRRRRR
    RRRRRRRRRRRRRRRR
    RRRRRRRrRRRRRRRR
    RRRRRRrYrRRRRRRR
    RRRRRrYRYrRRRRRR
    RRRRRRrYrRRRRRRR
    RRRRRRRrRRRRRRRR
    RRRRRRRRRRRRRRRR
    RRRRRRRRRRRRRRRR
    RRRRRRRRRRRRRRRR
    rRRRRRRRRRRRRRRr
    rRRRRRRRRRRRRRRR
    RRRRRRRRRRRRRRRR
    RRRRRRRRRRRRRRRR
  `)

const water = sprite('library-water', `
    cBBBBBBBYBBBBBBB
    BBBBBBBBBbBBBBBb
    BBBBBBBBBBbBBBbB
    BBBBBBBBBBBbBbBB
    BBBBBBBBBBBBbBBB
    BBBBBBBBBBBbBbBB
    BBBBBBBBBBbBBBbB
    BBBBBBBBBbBBBBBb
    YBBBBBBBcBBBBBBB
    BbBBBBBbBBBBBBBB
    BBbBBBbBBBBBBBBB
    BBBbBbBBBBBBBBBB
    BBBBbBBBBBBBBBBB
    BBBbBbBBBBBBBBBB
    BBbBBBbBBBBBBBBB
    BbBBBBBbBBBBBBBB
  `)

const shelf = sprite('library-shelf', `
    ................
    ...0000000000...
    ..0ssssssssss0..
    ..0kkkkkkkkkN0..
    ..0kRnnnnnOnN0..
    ..0kRBYnGVOTN0..
    ..0kRBYnGVOTN0..
    ..0kRBYnsVOTN0..
    ..0kkkkkkskkN0..
    ..0kVnRnBnYnN0..
    ..0kV5RGBnYYN0..
    ..0kV5RGBnYYN0..
    ..0kV5RGBnYYN0..
    ..0kkkkkkkkkN0..
    ..0kkkkkkkkkN0..
    ..0NNNNNNNNNN0..
  `)

const books = sprite('library-books', `
    ................
    ................
    ................
    ................
    ................
    ................
    ....0000000.....
    ...0Y5YYYYY0....
    ...0y5yyyyy0....
    ....0GGGGG5G0...
    ....0ggggg5g0...
    ...05RRRRRRR0...
    ...05rrrrrrr0...
    ..0BBBBBBBB5B0..
    ..0bbbbbbbb5b0..
    ...0000000000...
  `)

const candle = sprite('library-candle', `
    ........Y.......
    .......YO.......
    .......OO.......
    ......0540......
    ......0540......
    ......0540......
    ......0540......
    .....0YYYY0.....
    ......0yy0......
    ......0Yy0......
    ......0Yy0......
    ......0yy0......
    ......0yy0......
    .....0YYYY0.....
    ....0yyyyyy0....
    .....000000.....
  `)

const globe = sprite('library-globe', `
    ................
    .....00000......
    ...00BBBBB0.....
    ..00BBcBBBB0....
    ..0BBcBGGBBB0...
    ..0BBBGGlGBB0...
    ..0BBBGGBBBB0...
    ..0BBBBGGGBB0...
    ..0BBBBBGBBB0...
    ...0BBBBBbb0....
    ....0BBBBb00....
    .....00NN0......
    ....000NN000....
    ...0NkkkkkkN0...
    ...0NNNNNNNN0...
    ....00000000....
  `)

const plant = sprite('library-plant', `
    ................
    ................
    ....000.........
    ...0GGG00000....
    ..0GGllGGggg0...
    ..0GGGGGggggg0..
    ..0GGGGlggggg0..
    ...0GGGGggggg0..
    ...0GGGGGggg0...
    ....0GGGGG00....
    .....000000.....
    ....0OOOOOO0....
    ....0oooonn0....
    ....0oooonn0....
    ....0oooonn0....
    .....000000.....
  `)

const landmark = sprite('library-landmark', `
    ................................
    ............000000000...........
    ........0000kkkkkkkkk0000.......
    ......00kkkkNNNNNNNNNkkkk00.....
    .....0kkNNNNNNNNNNNNNNNNNkk0....
    ....0kNNNNNNNNNcccNNNNNNNNNk0...
    ...0kNNNNNNNNNc5cccNNNNNNNNNk0..
    ..0kNNNNNNNNNNccYccNNNNNNNNNNk0.
    .0kNNNNNNNNNNNcccccNNNNNNNNNNNk0
    .0kNNNNNNNNNNNNcccNNNNNNNNNNNNk0
    .0kNNNNNNNNNNNNNNNNNNNNNNNNNNNk0
    .0kNNNNNNNNNNNNNNNNNNNNNNNNNNNk0
    .0kkkkkkkkkkkkkkkkkkkkkkkkkkkNk0
    .0kkNNNNNNNNNNNNNNNNNNNNNNNNNk0.
    .0kkYnVnnnNNNNNNNNNNNNVnTnnnkk0.
    .0kkYGVOn5NNNNNnnnNNNNVOT5nBkk0.
    .0kkYGVOn5NNNNnnNnnNNNVOT5nBkk0.
    .0kkYGVOn5kkNnnnNnnnNkVOT5nBkk0.
    .0kkNNNNNNkkNnnnNnnnNkNNNNNNkk0.
    .0kk5nBnnnkkNnnnNnnnNkBnGnnnkk0.
    .0kk5RBYnVkkNnnnNnnNNkBYGVnTkk0.
    .0kk5RBYnVkkNnnnNnnNkkBYGVnTkk0.
    .0kk5RBYnVkkNnnnNnnNkkBYGVnTkk0.
    .0kkNNNNNNkkNnnnNnnNkkNNNNNNkk0.
    .0kkVnTnnnkkNnnnNnnNkkTnRnnnkk0.
    .0kkVOT5nBkkNnYnNnYNkkT5RBnGkk0.
    .0kkVOT5nBkkNnnnNnnNkkT5RBnGkk0.
    .0kkVOT5nBkkNnnnNnnNkkT5RBnGkk0.
    .0kkNNNNNNkkNnnnNnnNkkNNNNNNkk0.
    .0kkkkkkkkkkNnnnNnnNkkkkkkkkkk0.
    .0NNNNNNNNNNNNNNNNNNNNNNNNNNNN0.
    0NNNNNNNNNNNNNNNNNNNNNNNNNNNNNN0
  `)

// Node shapes as in every biome (open yellow, locked grey, done = red flag on a
// stone in the biome colour); the library's done stone is violet.
const swapDone = { O: 'V', o: 'v', Y: '4' }
const nodeOpen = recolor(roman.tiles.node.open, {}, 'library-node-open')
const nodeDone = recolor(desert.tiles.node.done, swapDone, 'library-node-done')
const nodeLocked = recolor(roman.tiles.node.locked, {}, 'library-node-locked')

export default {
  id: 'library',
  name: 'Bibliothek',
  background: '4', // page background (palette key; unique per biome)
  pathEdge: 'y', // 1 px border drawn around the path (gold carpet edge)
  tiles: {
    ground: [ground0, ground1, ground2],
    path,
    water,
    decorations: [shelf, books, candle, globe, plant],
    landmark,
    node: { open: nodeOpen, done: nodeDone, locked: nodeLocked },
  },
}
