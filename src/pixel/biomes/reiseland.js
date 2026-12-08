// Biome "reiseland" (Reiseland): Central European countryside for the world
// europa – meadows, wheat fields, a country road with a centre line, river,
// trees, half-timbered houses, signposts; landmark: big-city skyline.
// 16×16 tiles, 32×32 landmark. Ground, path and water tiles have no outline.
import { sprite, recolor } from '../schema.js'
import roman from './roman.js'
import desert from './desert.js'

const ground0 = sprite('reiseland-ground-0', `
    llllllllllllllll
    lGllllllllGlllll
    lllGllllllllllll
    llllllllllllllll
    llllllllllllllll
    llllllllllllllll
    llllllllllllllll
    llllllllllGlllll
    llGllllllllllGll
    llllllllGlllllll
    llllGllllllGllll
    llllllllllllllll
    lllllllllllGllll
    lllGllllllllllll
    llllllllGlllllll
    llllllllllllllll
  `)

const ground1 = sprite('reiseland-ground-1', `
    llllllllllllllll
    lllllllllGllllll
    lllllllllpllllll
    lll5llllllllllll
    llllYlGlllllllll
    llllllllGlllplll
    llllllllGlllllll
    lllGllllllllllll
    llllllGlllllllll
    llGlllllllYlllll
    llllllllllllllll
    llllllllllllllll
    llllll5lllllllll
    lllllllllllGllll
    llllllllllGlGlll
    llllllllllllllll
  `)

const ground2 = sprite('reiseland-ground-2', `
    ssssssssssssssss
    ysysysysysysysys
    ssssssssssssssss
    sksksksksksksksk
    ssssssssssssssss
    ysysysysysysysys
    ssssssssssssssss
    sksksksksksksksk
    ssssssssssssssss
    ysysysysysysysys
    ssssssssssssssss
    sksksksksksksksk
    ssssssssssssssss
    ysysysysysysysys
    ssssssssssssssss
    sksksksksksksksk
  `)

// Centre line only on the arms (pixels 0–2 and 13–15) so straight roads get
// dashes in driving direction and the centre square (curves) stays plain.
const path = sprite('reiseland-path', `
    2222222552222222
    2222222552222222
    2222222552222122
    2222222222222222
    2222222222222222
    2222222222322222
    2222222222222222
    5552222222222555
    5552222222222555
    2222222222222222
    2222222222222222
    2222222222222222
    2222222222222222
    2212222552222222
    2222222552222222
    2222222552222222
  `)

const water = sprite('reiseland-water', `
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBcBBBBB
    BBBBBbBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBcBBBBBBBBB
    BBBBBBBBccBBBBBB
    BBBBBBBBBBBBBBbB
    BcBcBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
    BBBBBBBBBBBBBBBB
  `)

const tree = sprite('reiseland-tree', `
    ................
    .....000000.....
    ....0llllll0....
    ...0lllllllG0...
    ..0lllllllGGG0..
    ..0llllllGGGG0..
    ..0lllllGGGGG0..
    ..0llllGGGGGG0..
    ..0lllGGGGGgG0..
    ..0llGGGGGgGG0..
    ...0GGGGGgGG0...
    ....0GGGGGG0....
    .....00NN00.....
    ......0Nn0......
    ......0Nn0......
    .......00.......
  `)

const fir = sprite('reiseland-fir', `
    .......0........
    ......0G0.......
    ......0G0.......
    .....0GGg0......
    .....0GGg0......
    ....0gGggg0.....
    ....0GGGgg0.....
    ...0GGGGggg0....
    ...0GGGGggg0....
    ..0gGgGggggg0...
    ..0GGGGGgggg0...
    .0GGGGGGggggg0..
    0GGGGGGGgggggg0.
    .000000NN00000..
    ......0NN0......
    .......00.......
  `)

const house = sprite('reiseland-house', `
    ................
    .......00.......
    ......0rr0......
    .....0RRRR0.....
    ....0RRRRRR0....
    ...0RRRRRRRR0...
    ..0RRRRRRRRrr0..
    .0RRRRRRRRRrrr0.
    ..0n555n5555n0..
    ..0ncc5n5cc5n0..
    ..0ncc5n5cc5n0..
    ..0nnnnnnnnnn0..
    ..0n555nNNN5n0..
    ..0n555nNNN5n0..
    ..0n555nNNN5n0..
    ...0000000000...
  `)

const signpost = sprite('reiseland-signpost', `
    ................
    ................
    ..00000000000...
    .0kkkkkkkkkkk0..
    .0kkkkkkkkkkkk0.
    .0NNNNNNNNNNN0..
    ..00000Nn00000..
    ...055555555550.
    ..0555555555550.
    ...044444444440.
    ....000Nn00000..
    ......0Nn0......
    ......0Nn0......
    ......0Nn0......
    ......0Nn0......
    .......00.......
  `)

const landmark = sprite('reiseland-landmark', `
    .........00000000...............
    ........0BBBBBBbb0..............
    ........0BBBBBBbb0..............
    ........0BBcBcBbb0..............
    ........0BBBBBBbb0..............
    ........0BBBBBBbb0....00000000..
    ........0BBcBcBbb0...0TTTTTTtt0.
    ........0BBBBBBbb0...0TTTTTTtt0.
    ........0BBBBBBbb0...0TT5T5Ttt0.
    ........0BBcBcB000000000TTTTtt0.
    ........0BBBBB04444444330TTTtt0.
    ........0BBBBB04444444330T5Ttt0.
    ..000000000cBc044B4B4B330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330T5Ttt0.
    .033c3c3c220Bc044B4B4B330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330T5Ttt0.
    .033c3c3c220Bc044B4B4B330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330T5Ttt0.
    .033c3c3c220Bc044B4B4B330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330T5Ttt0.
    .033c3c3c220Bc044B4B4B330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330T5Ttt0.
    .033c3c3c220Bc044B4B4B330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    .03333333220BB04444444330TTTtt0.
    ..0000000000000000000000000000..
  `)

// Node shapes as in every biome; the done stone is blue (travel/road).
const nodeOpen = recolor(roman.tiles.node.open, {}, 'reiseland-node-open')
const nodeDone = recolor(desert.tiles.node.done, { O: 'B', o: 'b', Y: 'c' }, 'reiseland-node-done')
const nodeLocked = recolor(roman.tiles.node.locked, {}, 'reiseland-node-locked')

export default {
  id: 'reiseland',
  name: 'Reiseland',
  background: 'Y', // page background (palette key; unique per biome)
  pathEdge: '1', // 1 px border drawn around the path
  tiles: {
    ground: [ground0, ground1, ground2],
    path,
    water,
    decorations: [tree, fir, house, signpost],
    landmark,
    node: { open: nodeOpen, done: nodeDone, locked: nodeLocked },
  },
}
