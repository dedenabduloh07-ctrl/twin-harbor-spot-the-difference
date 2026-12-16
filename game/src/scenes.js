// scenes.js — the three pictures and the differences hidden in each.
// A scene is a background plus a list of items for paint.js. Each
// difference knows where it sits (x, y, r, for click testing) and how
// to edit a copy of the item list into the twin picture: recolour,
// remove, add, resize. The original panel always paints the untouched
// list, so a difference can never leak into both pictures.

function find(items, id) {
  return items.find((item) => item.id === id);
}

function remove(items, id) {
  const at = items.findIndex((item) => item.id === id);
  if (at >= 0) items.splice(at, 1);
}

function add(items, item) {
  items.push(item);
}

const harborMorning = {
  id: 'harbor',
  name: 'Harbor Morning',
  subtitle: 'Gulls, sails and a lighthouse that cannot make up its mind.',
  timeLimit: 180,
  hints: 3,
  bg: {
    sky: ['#7ec8e3', '#fdf0d0'],
    hills: { y: 268, color: '#9db98a' },
    bands: [
      { y: 302, h: 92, color: '#2e8fa3', scallop: true },
      { y: 394, h: 46, color: '#c9a876', planks: true },
    ],
  },
  items: [
    { id: 'sun', kind: 'sun', x: 92, y: 78, s: 1, c: '#ffd968' },
    { id: 'cloud-a', kind: 'cloud', x: 252, y: 58, s: 1, c: '#ffffff' },
    { id: 'cloud-b', kind: 'cloud', x: 442, y: 42, s: 0.72, c: '#ffffff' },
    { id: 'cloud-c', kind: 'cloud', x: 152, y: 130, s: 0.58, c: '#fdf6e9' },
    { id: 'gull-a', kind: 'gull', x: 330, y: 112, s: 1, c: '#33424f' },
    { id: 'gull-b', kind: 'gull', x: 374, y: 90, s: 0.9, c: '#33424f', flip: true },
    { id: 'gull-c', kind: 'gull', x: 298, y: 142, s: 0.75, c: '#4c6070' },
    { id: 'bunting', kind: 'bunting', x: 112, y: 302, x2: 282, y2: 298, sag: 26, n: 8 },
    { id: 'lighthouse', kind: 'lighthouse', x: 508, y: 358, s: 1, c: '#d64541', lit: false },
    { id: 'house-a', kind: 'house', x: 86, y: 404, s: 0.95, c: '#f4e3c2', c2: '#b5521f', windows: 2 },
    { id: 'house-b', kind: 'house', x: 198, y: 404, s: 0.8, c: '#dcead9', c2: '#1f7a72', windows: 2 },
    { id: 'flagpole', kind: 'flagpole', x: 284, y: 406, s: 0.9, c: '#d96f32', stripe: '#fdf6e9' },
    { id: 'lamp', kind: 'lamp', x: 34, y: 410, s: 0.85, lit: false },
    { id: 'rowboat', kind: 'rowboat', x: 240, y: 374, s: 0.85, c: '#1f7a72', c2: '#14554f' },
    { id: 'sailboat', kind: 'boat', x: 334, y: 350, s: 1.05, c: '#b5521f', c2: '#fdf6e9', sail: '#fdf6e9', sail2: '#f6d9a8', flag: '#1f7a72' },
    { id: 'buoy', kind: 'buoy', x: 446, y: 380, s: 0.92, c: '#d64541' },
    { id: 'crate', kind: 'crate', x: 374, y: 434, s: 0.95, n: 2 },
    { id: 'barrel', kind: 'barrel', x: 424, y: 436, s: 0.95, c: '#a97e5c', c2: '#c8a878' },
  ],
  differences: [
    {
      id: 'sun-size', label: 'The sun shrank', x: 92, y: 78, r: 48,
      edit(items) { const sun = find(items, 'sun'); sun.s = 0.7; sun.c = '#ffe3a3'; },
    },
    {
      id: 'gull-gone', label: 'A gull flew off', x: 374, y: 90, r: 32,
      edit(items) { remove(items, 'gull-b'); },
    },
    {
      id: 'lighthouse-stripes', label: 'Lighthouse stripes turned teal', x: 508, y: 272, r: 46,
      edit(items) { find(items, 'lighthouse').c = '#1f7a72'; },
    },
    {
      id: 'sail-colour', label: 'The big sail turned orange', x: 356, y: 302, r: 48,
      edit(items) { find(items, 'sailboat').sail = '#f2994a'; },
    },
    {
      id: 'extra-crate', label: 'An extra crate appeared', x: 374, y: 338, r: 40,
      edit(items) { find(items, 'crate').n = 3; },
    },
    {
      id: 'house-window', label: 'A cottage window vanished', x: 214, y: 366, r: 32,
      edit(items) { find(items, 'house-b').windows = 1; },
    },
    {
      id: 'jumping-fish', label: 'A fish jumped in the twin', x: 150, y: 360, r: 38,
      edit(items) {
        add(items, { id: 'fish', kind: 'fish', x: 150, y: 360, s: 0.95, c: '#f2994a', c2: '#d96f32' });
      },
    },
  ],
};

const gardenMarket = {
  id: 'market',
  name: 'Garden Market',
  subtitle: 'Apples, pumpkins and one very suspicious sign.',
  timeLimit: 210,
  hints: 3,
  bg: {
    sky: ['#a8dcf0', '#fdf3d8'],
    hills: { y: 238, color: '#a9c98b' },
    bands: [
      { y: 332, h: 76, color: '#7fb069', scallop: true, offset: 8 },
      { y: 406, h: 34, color: '#e3d3ae' },
    ],
  },
  items: [
    { id: 'sun', kind: 'sun', x: 518, y: 68, s: 0.88, c: '#ffd968' },
    { id: 'cloud-a', kind: 'cloud', x: 142, y: 54, s: 0.92, c: '#ffffff' },
    { id: 'cloud-b', kind: 'cloud', x: 332, y: 40, s: 0.68, c: '#ffffff' },
    { id: 'bunting-a', kind: 'bunting', x: 112, y: 240, x2: 302, y2: 264, sag: 28, n: 9 },
    { id: 'bunting-b', kind: 'bunting', x: 352, y: 264, x2: 524, y2: 248, sag: 26, n: 8 },
    { id: 'tree-a', kind: 'tree', x: 74, y: 358, s: 1.15, c: '#4c9957', c2: '#63b06e', fruit: 6 },
    { id: 'tree-b', kind: 'tree', x: 542, y: 362, s: 0.85, c: '#4c9957', c2: '#63b06e', fruit: 4 },
    { id: 'butterfly-a', kind: 'butterfly', x: 300, y: 178, s: 1, c: '#9b7ede', c2: '#c4aef0' },
    { id: 'butterfly-b', kind: 'butterfly', x: 452, y: 138, s: 0.82, c: '#f2994a', c2: '#f6c177', flip: true },
    { id: 'bee', kind: 'bee', x: 152, y: 208, s: 1 },
    { id: 'stall-a', kind: 'stall', x: 218, y: 398, s: 1, awning: '#d64541', c: '#d64541', c2: '#f2b33b', rows: 2 },
    { id: 'stall-b', kind: 'stall', x: 430, y: 398, s: 0.92, awning: '#1f7a72', c: '#7fb069', c2: '#f2994a', rows: 2 },
    { id: 'sign', kind: 'sign', x: 324, y: 406, s: 0.9, c: '#8a6a52', text: 'MARKET' },
    { id: 'crate', kind: 'crate', x: 262, y: 440, s: 0.8, n: 1 },
    { id: 'pumpkin-a', kind: 'pumpkin', x: 118, y: 432, s: 0.92, c: '#e07b2a' },
    { id: 'pumpkin-b', kind: 'pumpkin', x: 154, y: 438, s: 0.68, c: '#f2994a' },
    { id: 'pumpkin-c', kind: 'pumpkin', x: 488, y: 434, s: 0.85, c: '#e07b2a' },
    { id: 'fence-a', kind: 'fence', x: 14, y: 430, s: 0.92, n: 5, c: '#c8a878' },
    { id: 'fence-b', kind: 'fence', x: 456, y: 430, s: 0.92, n: 5, c: '#c8a878' },
    { id: 'flower-a', kind: 'flower', x: 58, y: 424, s: 0.95, c: '#e56b9f' },
    { id: 'flower-b', kind: 'flower', x: 268, y: 430, s: 0.95, c: '#9b7ede' },
    { id: 'flower-c', kind: 'flower', x: 394, y: 434, s: 0.9, c: '#f2b33b', c2: '#d96f32' },
    { id: 'flower-d', kind: 'flower', x: 522, y: 424, s: 0.9, c: '#e56b9f' },
    { id: 'can', kind: 'wateringCan', x: 354, y: 438, s: 0.92, c: '#1f7a72' },
  ],
  differences: [
    {
      id: 'awning-colour', label: 'The red awning turned blue', x: 218, y: 274, r: 54,
      edit(items) { find(items, 'stall-a').awning = '#4a7fb5'; },
    },
    {
      id: 'tree-fruit', label: 'Three apples went missing', x: 74, y: 262, r: 50,
      edit(items) { find(items, 'tree-a').fruit = 3; },
    },
    {
      id: 'butterfly-gone', label: 'The orange butterfly left', x: 452, y: 138, r: 34,
      edit(items) { remove(items, 'butterfly-b'); },
    },
    {
      id: 'sign-word', label: 'The sign changed its mind', x: 324, y: 332, r: 46,
      edit(items) { find(items, 'sign').text = 'BAKERY'; },
    },
    {
      id: 'extra-pumpkin', label: 'An extra pumpkin rolled in', x: 198, y: 424, r: 34,
      edit(items) {
        add(items, { id: 'pumpkin-d', kind: 'pumpkin', x: 198, y: 438, s: 0.75, c: '#e07b2a' });
      },
    },
    {
      id: 'fence-plank', label: 'A fence plank is missing', x: 74, y: 404, r: 32,
      edit(items) { find(items, 'fence-a').gap = 2; },
    },
    {
      id: 'flower-colour', label: 'A flower changed colour', x: 271, y: 394, r: 32,
      edit(items) { find(items, 'flower-b').c = '#d64541'; },
    },
    {
      id: 'can-colour', label: 'The watering can turned orange', x: 354, y: 420, r: 38,
      edit(items) { find(items, 'can').c = '#d96f32'; },
    },
    {
      id: 'bee-gone', label: 'The bee buzzed off', x: 152, y: 208, r: 32,
      edit(items) { remove(items, 'bee'); },
    },
  ],
};

const nightObservatory = {
  id: 'observatory',
  name: 'Night Observatory',
  subtitle: 'Eleven differences under a sky full of almost-stars.',
  timeLimit: 240,
  hints: 4,
  bg: {
    sky: ['#141f38', '#2c3e63'],
    stars: true,
    hills: { y: 288, color: '#22354d' },
    bands: [
      { y: 358, h: 82, color: '#1d2f45', scallop: true, offset: 4 },
    ],
  },
  items: [
    { id: 'moon', kind: 'moon', x: 96, y: 84, s: 1, c: '#f4ecd8', c2: '#1d2a47', phase: 0 },
    { id: 'planet', kind: 'planet', x: 480, y: 92, s: 0.95, c: '#e8a87c', c2: '#e9c98a', ring: true },
    {
      id: 'constellation', kind: 'constellation',
      points: [[212, 72], [250, 50], [288, 80], [324, 58], [354, 90]],
    },
    { id: 'tree-a', kind: 'tree', x: 70, y: 406, s: 1.05, c: '#1e4636', c2: '#275c46', fruit: 0 },
    { id: 'owl', kind: 'owl', x: 98, y: 324, s: 0.95, c: '#8a6a52', eyesOpen: true },
    { id: 'house', kind: 'house', x: 178, y: 410, s: 0.78, c: '#e8dcc4', c2: '#5c4632', windows: 2, lit: true },
    { id: 'observatory', kind: 'observatory', x: 318, y: 406, s: 1.05, c: '#e8e0cc', c2: '#8a7a5c', dome: '#b5521f', angle: -0.62, litWindows: 2 },
    { id: 'lamp', kind: 'lamp', x: 428, y: 414, s: 0.85, lit: true },
    { id: 'tent', kind: 'tent', x: 494, y: 430, s: 0.85, c: '#d96f32', c2: '#d64541', lit: true },
    { id: 'tree-b', kind: 'tree', x: 558, y: 410, s: 0.8, c: '#1e4636', c2: '#275c46', fruit: 0 },
    { id: 'fireflies', kind: 'fireflies', x: 206, y: 368, s: 0.92, n: 6 },
    { id: 'barrel', kind: 'barrel', x: 232, y: 434, s: 0.9, c: '#7a5c40', c2: '#97795a' },
    { id: 'sign', kind: 'sign', x: 138, y: 438, s: 0.8, c: '#33424f', c2: '#ffe9b8', text: 'STARS' },
  ],
  differences: [
    {
      id: 'moon-phase', label: 'The moon took a bite', x: 96, y: 84, r: 44,
      edit(items) { find(items, 'moon').phase = 0.55; },
    },
    {
      id: 'planet-ring', label: 'The planet lost its ring', x: 480, y: 92, r: 46,
      edit(items) { find(items, 'planet').ring = false; },
    },
    {
      id: 'extra-star', label: 'A star joined the constellation', x: 386, y: 64, r: 32,
      edit(items) {
        find(items, 'constellation').points = [[212, 72], [250, 50], [288, 80], [324, 58], [354, 90], [386, 64]];
      },
    },
    {
      id: 'telescope-angle', label: 'The telescope swung round', x: 368, y: 222, r: 42,
      edit(items) { find(items, 'observatory').angle = -1.08; },
    },
    {
      id: 'dome-colour', label: 'The dome turned teal', x: 270, y: 272, r: 46,
      edit(items) { find(items, 'observatory').dome = '#1f7a72'; },
    },
    {
      id: 'lit-window', label: 'Another window lit up', x: 270, y: 374, r: 32,
      edit(items) { find(items, 'observatory').litWindows = 3; },
    },
    {
      id: 'owl-eyes', label: 'The owl fell asleep', x: 98, y: 296, r: 34,
      edit(items) { find(items, 'owl').eyesOpen = false; },
    },
    {
      id: 'comet', label: 'A comet streaked through the twin', x: 408, y: 158, r: 40,
      edit(items) {
        add(items, { id: 'comet', kind: 'comet', x: 408, y: 158, s: 0.9 });
      },
    },
    {
      id: 'fireflies-count', label: 'Half the fireflies went home', x: 242, y: 358, r: 42,
      edit(items) { find(items, 'fireflies').n = 3; },
    },
    {
      id: 'tent-light', label: 'The tent light went out', x: 494, y: 404, r: 36,
      edit(items) { find(items, 'tent').lit = false; },
    },
    {
      id: 'house-lights', label: 'The cottage lights went out', x: 170, y: 374, r: 42,
      edit(items) { find(items, 'house').lit = false; },
    },
  ],
};

export const SCENES = [harborMorning, gardenMarket, nightObservatory];

// The twin picture's items: a deep copy of the scene's list with every
// difference edit applied. Items are plain data, so JSON is a safe
// clone and keeps the original list pristine for the left panel.
export function twinItems(scene) {
  const items = JSON.parse(JSON.stringify(scene.items));
  for (const difference of scene.differences) difference.edit(items);
  return items;
}
