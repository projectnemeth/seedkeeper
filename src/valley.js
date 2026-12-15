// ===== valley.js — Chapter 1: Hopewell Valley (outdoors + building interiors) =====
var POI = {
  start: { x: 23, y: 17 },
  bridgeY: 22, bridgeX0: 17, bridgeX1: 19,
  treeX: 29, treeY: 18,
  plots: [[26, 24], [28, 24], [30, 24], [32, 24], [34, 24], [27, 26], [29, 26], [31, 26], [33, 26]],
  glade: { x: 9, y: 8 },
  pen: { x0: 46, y0: 7, x1: 55, y1: 15 },
  lostSheep: { x: 14, y: 32 },
  pouch: { x: 26, y: 39 }
};

function buildValley() {
  newMap(60, 44);
  _seed = 4242;
  var x, y;
  for (y = 0; y < MAP_H; y++) for (x = 0; x < MAP_W; x++) { var r = srand(); tset(x, y, r < 0.10 ? T.GRASS2 : (r < 0.135 ? T.FLOWER : T.GRASS)); }
  for (y = 0; y < MAP_H; y++) for (x = 0; x <= 16; x++) { var rr = srand(); tset(x, y, rr < 0.62 ? (rr < 0.36 ? T.PINE : T.TREE) : (rr < 0.66 ? T.STUMP : (rr < 0.70 ? T.ROCK : T.DARK))); }
  for (y = 0; y < MAP_H; y++) {
    var cx = 18;
    if (y < 18) cx = 18 + Math.round(Math.sin(y * 0.45) * 0.9);
    if (y > 27) cx = 18 + Math.round(Math.sin(y * 0.4 + 1) * 0.9);
    hline(cx - 1, cx + 1, y, T.WATER);
    if (tget(cx + 2, y) !== T.WATER) tset(cx + 2, y, (y % 5 === 0 || y % 7 === 0) ? T.REEDS : T.SAND);
    tset(cx - 2, y, T.SAND);
  }
  for (y = 30; y < 43; y++) for (x = 2; x < 17; x++) {
    var dx = (x - 9) / 6.2, dy = (y - 37.5) / 3.8, d = dx * dx + dy * dy;
    if (d < 1) tset(x, y, (srand() < 0.08) ? T.LILY : T.WATER); else if (d < 1.5) tset(x, y, T.SAND);
  }
  hline(10, 16, 22, T.PATH); vline(10, 11, 22, T.PATH); vline(10, 22, 28, T.PATH); hline(6, 10, 29, T.PATH);
  vline(11, 28, 32, T.PATH); hline(10, 11, 28, T.PATH); hline(11, 15, 32, T.PATH);
  for (y = 3; y <= 13; y++) for (x = 3; x <= 15; x++) { var gx = (x - 9) / 5.5, gy = (y - 8) / 4.5; if (gx * gx + gy * gy < 1) tset(x, y, srand() < 0.22 ? T.FLOWER : (srand() < 0.2 ? T.GRASS2 : T.GRASS)); }
  rect(2, 24, 9, 32, T.GRASS); rect(2, 33, 3, 33, T.DARK);
  house(3, 24, 5, 3, { door: 2, name: 'Barnaby', to: 'v_cabin' });
  hline(3, 8, 31, T.BED); tset(8, 25, T.BED); tset(8, 26, T.BED); vline(5, 28, 29, T.PATH);
  rect(12, 31, 15, 33, T.GRASS);
  vline(4, 13, 20, T.DARK); hline(4, 9, 20, T.DARK); hline(9, 10, 20, T.DARK);
  hline(3, 6, 6, T.DARK); vline(3, 3, 6, T.DARK);
  hline(13, 15, 17, T.DARK); vline(13, 17, 22, T.DARK);
  for (x = 0; x < MAP_W; x++) { tset(x, 0, T.PINE); tset(x, 1, x < 17 ? T.PINE : T.TREE); tset(x, MAP_H - 1, T.PINE); tset(x, MAP_H - 2, x < 17 ? T.PINE : T.TREE); }
  for (y = 0; y < MAP_H; y++) { tset(0, y, T.PINE); tset(1, y, T.PINE); tset(MAP_W - 1, y, T.TREE); tset(MAP_W - 2, y, T.TREE); }
  for (y = 0; y < 2; y++) hline(17, 19, y, T.WATER);
  for (y = MAP_H - 2; y < MAP_H; y++) hline(17, 19, y, T.WATER);
  var groves = [[50, 2, 57, 4], [22, 2, 26, 4], [36, 2, 40, 3], [52, 38, 57, 41], [20, 40, 23, 41], [55, 17, 57, 20]];
  for (var g = 0; g < groves.length; g++) { var G = groves[g]; for (y = G[1]; y <= G[3]; y++) for (x = G[0]; x <= G[2]; x++) if (srand() < 0.6) tset(x, y, srand() < 0.75 ? T.TREE : T.BUSH); }
  tset(56, 3, T.GRASS); tset(55, 3, T.GRASS); tset(55, 4, T.GRASS); tset(55, 5, T.GRASS);
  tset(56, 40, T.GRASS); tset(55, 40, T.GRASS); tset(55, 39, T.GRASS); tset(55, 37, T.GRASS); tset(55, 38, T.GRASS);
  tset(21, 41, T.GRASS); tset(21, 40, T.GRASS); tset(21, 39, T.GRASS);
  hline(20, 57, 22, T.PATH); vline(30, 9, 41, T.PATH); hline(16, 20, 22, T.PATH);
  for (x = POI.bridgeX0; x <= POI.bridgeX1; x++) tset(x, POI.bridgeY, flag('bridgeFixed') ? T.BRIDGE : T.BROKEN);
  tset(16, POI.bridgeY, T.PATH); tset(20, POI.bridgeY, T.PATH);
  rect(25, 17, 35, 28, T.PLAZA);
  rect(POI.treeX, POI.treeY, POI.treeX + 2, POI.treeY + 2, T.BLOCK);
  for (var p = 0; p < POI.plots.length; p++) tset(POI.plots[p][0], POI.plots[p][1], T.PLOT);
  tset(25, 17, T.LAMP); tset(35, 17, T.LAMP); tset(25, 28, T.LAMP); tset(35, 28, T.LAMP);
  sign(26, 19, 'practice'); sign(27, 21, 'garden');
  rect(37, 24, 43, 28, T.PLAZA); tset(40, 26, T.FOUNTAIN); tset(37, 24, T.BUSH); tset(43, 28, T.BUSH);
  house(21, 13, 5, 1, { name: 'Home', to: 'v_home' }); vline(23, 17, 21, T.PATH);
  house(36, 13, 5, 2, { name: 'Ruth', to: 'v_ruth' }); vline(38, 17, 21, T.PATH);
  rect(41, 14, 44, 19, T.GRASS); hline(41, 44, 14, T.FENCE); vline(44, 14, 19, T.FENCE); tset(44, 17, T.GRASS);
  house(28, 4, 5, 4, { stone: true, wallRows: 3, name: 'Bell Tower', to: 'v_tower' });
  house(35, 6, 6, 5, { name: 'Library', to: 'v_library' }); hline(31, 38, 10, T.PATH);
  house(21, 31, 5, 0, { name: 'Bakery', to: 'v_bakery' });
  house(32, 31, 6, 3, { name: 'Inn', to: 'v_inn' });
  house(39, 31, 5, 5, { name: 'Shop', to: 'v_shop' });
  rect(21, 35, 44, 37, T.PLAZA);
  tset(21, 35, T.BUSH); tset(44, 37, T.BUSH); tset(28, 35, T.LAMP); tset(37, 37, T.LAMP);
  var pen = POI.pen;
  hline(pen.x0 - 1, pen.x1 + 1, pen.y0 - 1, T.FENCE); hline(pen.x0 - 1, pen.x1 + 1, pen.y1 + 1, T.FENCE);
  vline(pen.x0 - 1, pen.y0 - 1, pen.y1 + 1, T.FENCE); vline(pen.x1 + 1, pen.y0 - 1, pen.y1 + 1, T.FENCE);
  for (y = pen.y0; y <= pen.y1; y++) for (x = pen.x0; x <= pen.x1; x++) tset(x, y, srand() < 0.2 ? T.FLOWER : T.GRASS);
  tset(pen.x0 - 1, 11, T.PATH); vline(43, 11, 21, T.PATH); hline(43, 45, 11, T.PATH);
  for (y = 26; y <= 36; y += 2) for (x = 47; x <= 56; x += 3) tset(x, y, T.APPLE);
  vline(43, 23, 30, T.PATH);
  sign(42, 33, 'orchard'); sign(21, 24, 'bridge'); sign(16, 24, 'woods'); sign(29, 10, 'tower');
  var deco = [[24, 26], [37, 20], [45, 24], [52, 20], [48, 38], [33, 12], [26, 11], [54, 30], [41, 40]];
  for (var d2 = 0; d2 < deco.length; d2++) if (tget(deco[d2][0], deco[d2][1]) <= T.FLOWER) tset(deco[d2][0], deco[d2][1], d2 % 2 ? T.ROCK : T.BUSH);
}

function regionValley(x, y) {
  if (x <= 16) {
    var gx = x - POI.glade.x, gy = y - POI.glade.y;
    if (gx * gx + gy * gy < 30) return 'Firefly Glade';
    if (y >= 31) return 'Mirror Lake';
    if (y >= 23 && x <= 9) return "Barnaby's Cabin";
    return 'Whispering Woods';
  }
  if (x >= 42 && y <= 20) return 'Sunny Meadow';
  if (x >= 44 && y >= 24) return 'Apple Orchard';
  if (y <= 11 && x >= 20) return 'Bell Tower Hill';
  if (y >= 30) return 'Market Lane';
  return 'Hopewell Village';
}

var LOOKS = {
  tobias: { skin: 0, hair: 4, beard: true, glasses: true, shirtC: '#7a4fb0', pants: '#3a3a4a' },
  hosea: { skin: 2, hair: 2, hairStyle: 2, beard: true, beardC: '#2a2222', shirtC: '#9a6a3a', apron: true },
  mae: { skin: 3, hair: 2, hairStyle: 3, shirtC: '#f5f5f5', apron: true, hat: 'chef', dress: true },
  silas: { skin: 1, hair: 0, shirtC: '#f2a93b', hat: 'tophat' },
  lena: { skin: 3, hair: 2, hairStyle: 1, glasses: true, shirtC: '#9b59d0', dress: true },
  abe: { skin: 2, hair: 4, beard: true, shirtC: '#6b8e23', pants: '#4a3a2a', hat: 'straw' }
};
function wagonNPC(id, x, y, showIf) { return { id: id, name: 'Abe the Wagon Driver', x: x, y: y, dir: 'down', look: LOOKS.abe, talk: 'abe', showIf: showIf }; }

defineLevel({
  id: 'valley', chapter: 1, name: 'Hopewell Valley', w: 60, h: 44, build: buildValley, region: regionValley,
  start: { x: 23, y: 17 },
  darkFloor: function (x) { return x <= 16; },
  mapLabels: [['Woods', 8, 18], ['Glade', 9, 4], ['Lake', 9, 38], ['Village', 30, 15.5], ['Market', 33, 39.5], ['Meadow', 50, 4.8], ['Orchard', 51, 24.5], ['Tower', 30, 2.6]],
  npcs: [
    { id: 'ruth', name: 'Grandma Ruth', x: 33, y: 19, dir: 'down', look: { skin: 0, hairC: '#ececec', hairStyle: 3, shirtC: '#5aa05a', dress: true, apron: true } },
    { id: 'eli', name: 'Shepherd Eli', x: 44, y: 10, dir: 'down', look: { skin: 2, hair: 0, beard: true, shirtC: '#c9a66b', pants: '#6b5a3a', hat: 'kerchief' } },
    { id: 'miriam', name: 'Miriam', x: 41, y: 27, dir: 'left', look: { skin: 1, hair: 2, hairStyle: 1, shirtC: '#ff7fb0', dress: true }, anim: true },
    { id: 'benny', name: 'Benny', x: 39, y: 27, dir: 'right', look: { skin: 1, hair: 2, shirtC: '#f2c94c', pants: '#3a5a9a' }, anim: true },
    { id: 'caleb', name: 'Caleb', x: 44, y: 28, dir: 'down', look: { skin: 0, hair: 3, shirtC: '#3d7be0' } },
    { id: 'josh', name: 'Josh', x: 44, y: 31, dir: 'up', look: { skin: 0, hair: 3, shirtC: '#3cb371' } },
    { id: 'traveler', name: 'Jonah the Traveler', x: 52, y: 22, dir: 'down', look: { skin: 3, hair: 2, shirtC: '#20b2aa', pants: '#5a4a3a', lying: true }, showIf: function () { return !flag('innPaid'); } },
    { id: 'ezra', name: 'Ezra the Builder', x: 21, y: 21, dir: 'down', look: { skin: 2, hair: 0, shirtC: '#3d6fd0', pants: '#2c3e70', hat: 'hardhat' } },
    { id: 'barnaby', name: 'Mr. Barnaby', x: 6, y: 28, dir: 'down', look: { skin: 0, hair: 5, beard: true, shirtC: '#8a6a4a', pants: '#4a3a2a' } },
    { id: 'hannah', name: 'Hannah the Lamplighter', x: 11, y: 9, dir: 'down', look: { skin: 1, hair: 1, hairStyle: 1, shirtC: '#2c3e70', dress: true } },
    wagonNPC('abe', 56, 21, function () { return flag('ending'); })
  ],
  gems: [
    { x: 3, y: 3, fact: 'Snowflakes almost always have six sides. God made each one special!' },
    { x: 15, y: 17, fact: 'Owls can turn their heads much farther around than people can.' },
    { x: 4, y: 14, fact: 'A sunflower can grow taller than a grown-up!' },
    { x: 13, y: 33, fact: 'Ducks have waterproof feathers, so they stay dry while they swim.' },
    { x: 2, y: 33, fact: 'Frogs can drink water through their skin.' },
    { x: 56, y: 3, fact: 'Honeybees dance to tell their friends where flowers are.' },
    { x: 56, y: 40, fact: 'The sun is a star! It is the closest star to Earth.' },
    { x: 50, y: 19, fact: 'A group of sheep is called a flock.' },
    { x: 34, y: 2, fact: 'Hummingbirds can fly backwards!' },
    { x: 21, y: 41, fact: 'Some trees can live for thousands of years.' },
    { x: 57, y: 33, fact: 'Butterflies taste with their feet.' },
    { x: 24, y: 9, fact: 'Rainbows happen when sunlight shines through raindrops.' }
  ],
  items: [
    { id: 'pouch', x: POI.pouch.x, y: POI.pouch.y, spr: 'pouch', avail: function () { return !flag('pouchFound'); }, take: function () { return TALK.pouch(); }, stepOn: true }
  ],
  spawn: function () {
    var out = [], pen = POI.pen, b = { x0: pen.x0, y0: pen.y0, x1: pen.x1, y1: pen.y1 };
    out = out.concat(herd('sheep', flag('sheepFound') ? 7 : 6, b));
    out = out.concat(herd('chicken', 3, { x0: 41, y0: 15, x1: 43, y1: 19 }));
    out.push(makeCreature('cat', 41, 10, { x0: 40, y0: 10, x1: 43, y1: 12 }));
    if (!flag('sheepFound') && !(S.follower && S.follower.id === 'lostSheep')) {
      var lost = makeCreature('sheep', POI.lostSheep.x, POI.lostSheep.y, null);
      lost.lost = true; lost.id = 'lostSheep';
      out.push(lost);
    }
    return out;
  },
  extras: function (list) {
    for (var i = 0; i < POI.plots.length; i++) if (S.planted[FRUITS[i].id]) list.push({ y: POI.plots[i][1] * TILE, img: fruitBushSprite(i), x: POI.plots[i][0] * TILE, top: POI.plots[i][1] * TILE - 3 });
    list.push({ y: (POI.treeY + 2) * TILE + 15, img: greatTreeSprite(treeStage()), x: POI.treeX * TILE, top: POI.treeY * TILE - 16 });
  },
  onEnter: function () {
    if (flag('bridgeFixed')) for (var x = POI.bridgeX0; x <= POI.bridgeX1; x++) tset(x, POI.bridgeY, T.BRIDGE);
  }
});

// ---------- Chapter 1 interiors ----------
function furn(list) { for (var i = 0; i < list.length; i++) { var f = list[i]; if (f.length === 5) rect(f[0], f[1], f[2], f[3], f[4]); else tset(f[0], f[1], f[2]); } }

defineInterior('v_home', { chapter: 1, name: 'Your Home', parent: 'valley', door: { x: 23, y: 16 }, wallpaper: '#cfe3f5',
  furnish: function () { furn([[2, 2, T.IBED], [3, 2, T.IBED], [8, 2, T.BOOKS], [9, 2, T.BOOKS], [4, 4, 6, 5, T.RUG], [8, 4, T.TABLE], [8, 5, T.CHAIR], [1, 6, T.POT], [9, 6, T.POT]]); },
  gems: [{ x: 1, y: 2, fact: 'Your heart beats about 100,000 times every day!' }] });
defineInterior('v_ruth', { chapter: 1, name: "Grandma Ruth's Cottage", parent: 'valley', door: { x: 38, y: 16 }, wallpaper: '#f3d6d6',
  furnish: function () { furn([[5, 1, T.FIRE], [3, 3, 7, 5, T.RUG], [5, 4, T.TABLE], [4, 4, T.CHAIR], [6, 4, T.CHAIR], [1, 2, T.SHELF], [9, 2, T.POT], [9, 6, T.BARREL], [1, 6, T.POT]]); },
  spawn: function () { return [makeCreature('cat', 7, 5, { x0: 2, y0: 3, x1: 8, y1: 6 })]; },
  gems: [{ x: 9, y: 3, fact: 'Bread rises because tiny living yeast makes little bubbles in the dough.' }] });
defineInterior('v_tower', { chapter: 1, name: 'The Bell Tower', parent: 'valley', door: { x: 30, y: 8 }, wallpaper: '#d9d2c4', floor: T.TILEF,
  npcs: [{ id: 'tobias', name: 'Tobias the Clockmaker', x: 5, y: 3, dir: 'down', look: LOOKS.tobias }],
  furnish: function () { furn([[2, 1, T.CLOCKW], [5, 1, T.CLOCKW], [8, 1, T.CLOCKW], [3, 1, T.CLOCKW], [7, 1, T.CLOCKW], [9, 2, T.STAIRS], [9, 3, T.STAIRS], [2, 3, T.TABLE], [3, 3, T.TABLE], [1, 6, T.CRATE], [9, 6, T.BARREL]]); } });
defineInterior('v_library', { chapter: 1, name: 'Hopewell Library', parent: 'valley', door: { x: 38, y: 9 }, w: 13, h: 9, wallpaper: '#e3d3f0',
  npcs: [{ id: 'lena', name: 'Lena the Librarian', x: 6, y: 3, dir: 'down', look: LOOKS.lena }],
  furnish: function () { furn([[1, 2, 4, 2, T.BOOKS], [8, 2, 11, 2, T.BOOKS], [5, 4, 7, 4, T.COUNTER], [1, 5, T.BOOKS], [1, 6, T.BOOKS], [11, 5, T.BOOKS], [11, 6, T.BOOKS], [3, 6, T.TABLE], [9, 6, T.TABLE], [3, 7, T.CHAIR], [9, 7, T.CHAIR], [6, 6, T.RUG]]); },
  gems: [{ x: 11, y: 3, fact: 'The Bible is not one book. It is a library of 66 books!' }] });
defineInterior('v_bakery', { chapter: 1, name: "Mae's Bakery", parent: 'valley', door: { x: 23, y: 34 }, wallpaper: '#ffe7c2', floor: T.TILEF,
  npcs: [{ id: 'mae', name: 'Mae the Baker', x: 5, y: 2, dir: 'down', look: LOOKS.mae }],
  furnish: function () { furn([[1, 3, 9, 3, T.COUNTER], [2, 2, T.OVEN], [3, 2, T.OVEN], [7, 2, T.SHELF], [8, 2, T.SHELF], [2, 5, T.TABLE], [8, 5, T.TABLE], [2, 6, T.CHAIR], [8, 6, T.CHAIR], [1, 6, T.POT]]); } });
defineInterior('v_inn', { chapter: 1, name: 'The Hopewell Inn', parent: 'valley', door: { x: 35, y: 34 }, w: 13, h: 9, wallpaper: '#e8d2b0',
  npcs: [
    { id: 'hosea', name: 'Hosea the Innkeeper', x: 3, y: 2, dir: 'down', look: LOOKS.hosea },
    { id: 'traveler2', name: 'Jonah the Traveler', x: 9, y: 4, dir: 'down', talk: 'traveler', look: { skin: 3, hair: 2, shirtC: '#20b2aa', pants: '#5a4a3a', bandage: true }, showIf: function () { return flag('innPaid'); } }
  ],
  furnish: function () { furn([[1, 3, 5, 3, T.COUNTER], [1, 2, T.BARREL], [5, 2, T.SHELF], [8, 2, T.IBED], [10, 2, T.IBED], [6, 1, T.FIRE], [8, 6, 10, 6, T.RUG], [3, 6, T.TABLE], [2, 6, T.CHAIR], [4, 6, T.CHAIR], [11, 7, T.POT]]); } });
defineInterior('v_shop', { chapter: 1, name: "Silas's Shop", parent: 'valley', door: { x: 41, y: 34 }, wallpaper: '#d4ecd2',
  npcs: [{ id: 'silas', name: 'Silas the Shopkeeper', x: 5, y: 2, dir: 'down', look: LOOKS.silas }],
  furnish: function () { furn([[1, 3, 9, 3, T.COUNTER], [1, 2, 3, 2, T.SHELF], [7, 2, 9, 2, T.SHELF], [1, 6, T.BARREL], [2, 6, T.CRATE], [9, 6, T.CRATE], [8, 6, T.BARREL], [4, 5, 6, 5, T.RUG]]); } });
defineInterior('v_cabin', { chapter: 1, name: "Barnaby's Cabin", parent: 'valley', door: { x: 5, y: 27 }, w: 9, h: 7, exitX: 4, wallpaper: '#d8c09a',
  furnish: function () { furn([[4, 1, T.FIRE], [7, 2, T.IBED], [2, 3, T.TABLE], [2, 4, T.CHAIR], [1, 2, T.POT], [7, 5, T.POT], [4, 4, T.RUG]]); },
  spawn: function () { return [makeCreature('cat', 5, 4, { x0: 3, y0: 3, x1: 6, y1: 5 })]; },
  gems: [{ x: 1, y: 5, fact: 'A single tree can make enough oxygen for a whole family to breathe.' }] });
