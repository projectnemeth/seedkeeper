// ===== world.js — the valley map, NPCs, creatures, collision, pathfinding =====
var map = new Uint8Array(MAP_W * MAP_H);
function tget(x, y) { if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return T.TREE; return map[y * MAP_W + x]; }
function tset(x, y, t) { if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return; map[y * MAP_W + x] = t; }
function rect(x0, y0, x1, y1, t) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) tset(x, y, t); }
function hline(x0, x1, y, t) { var a = Math.min(x0, x1), b = Math.max(x0, x1); for (var x = a; x <= b; x++) tset(x, y, t); }
function vline(x, y0, y1, t) { var a = Math.min(y0, y1), b = Math.max(y0, y1); for (var y = a; y <= b; y++) tset(x, y, t); }

var houses = [];
function house(x, y, w, roof, opts) {
  opts = opts || {};
  var wallRows = opts.wallRows || 2, stone = !!opts.stone;
  var doorX = x + (opts.door != null ? opts.door : Math.floor(w / 2));
  for (var i = 0; i < w; i++) { tset(x + i, y, T.ROOF + roof); tset(x + i, y + 1, T.EAVE + roof); }
  for (var r = 0; r < wallRows; r++) for (var j = 0; j < w; j++) {
    var isWin = (j === 1 || j === w - 2) && r === 0 && (x + j) !== doorX;
    tset(x + j, y + 2 + r, stone ? (isWin ? T.SWIN : T.SWALL) : (isWin ? T.WINDOW : T.WALL));
  }
  var doorY = y + 1 + wallRows;
  tset(doorX, doorY, T.DOOR);
  houses.push({ x: x, y: y, w: w, doorX: doorX, doorY: doorY, name: opts.name || '' });
  return { doorX: doorX, doorY: doorY };
}

// Points of interest
var POI = {
  start: { x: 23, y: 17 },
  bridgeY: 22,
  bridgeX0: 17, bridgeX1: 19,
  treeX: 29, treeY: 18, // great tree top-left tile (3x3 footprint)
  plots: [[26, 24], [28, 24], [30, 24], [32, 24], [34, 24], [27, 26], [29, 26], [31, 26], [33, 26]],
  glade: { x: 9, y: 8 },
  pen: { x0: 46, y0: 7, x1: 55, y1: 15 },
  lostSheep: { x: 14, y: 32 },
  pouch: { x: 26, y: 39 }
};

var SIGNS = {}; // "x,y" -> text

function buildMap() {
  _seed = 4242;
  var x, y;
  for (y = 0; y < MAP_H; y++) for (x = 0; x < MAP_W; x++) {
    var r = srand();
    tset(x, y, r < 0.10 ? T.GRASS2 : (r < 0.135 ? T.FLOWER : T.GRASS));
  }
  // --- West: Whispering Woods (dense forest, carved trails)
  for (y = 0; y < MAP_H; y++) for (x = 0; x <= 16; x++) {
    var rr = srand();
    tset(x, y, rr < 0.62 ? (rr < 0.36 ? T.PINE : T.TREE) : (rr < 0.66 ? T.STUMP : (rr < 0.70 ? T.ROCK : T.DARK)));
  }
  // --- River (3 wide), gently winding but straight at the bridge
  for (y = 0; y < MAP_H; y++) {
    var cx = 18;
    if (y < 18) cx = 18 + Math.round(Math.sin(y * 0.45) * 0.9);
    if (y > 27) cx = 18 + Math.round(Math.sin(y * 0.4 + 1) * 0.9);
    hline(cx - 1, cx + 1, y, T.WATER);
    if (tget(cx + 2, y) !== T.WATER) tset(cx + 2, y, (y % 5 === 0 || y % 7 === 0) ? T.REEDS : T.SAND);
    tset(cx - 2, y, T.SAND);
  }
  // --- Mirror Lake (south-west)
  for (y = 30; y < 43; y++) for (x = 2; x < 17; x++) {
    var dx = (x - 9) / 6.2, dy = (y - 37.5) / 3.8, d = dx * dx + dy * dy;
    if (d < 1) tset(x, y, (srand() < 0.08) ? T.LILY : T.WATER);
    else if (d < 1.5) tset(x, y, T.SAND);
  }
  // --- Woods trails & clearings
  function clear(x0, y0, x1, y1, t) { rect(x0, y0, x1, y1, t || T.DARK); }
  hline(10, 16, 22, T.PATH);          // from bridge
  vline(10, 11, 22, T.PATH);          // north to glade
  vline(10, 22, 28, T.PATH);          // south
  hline(6, 10, 29, T.PATH);           // west to cabin
  vline(11, 28, 32, T.PATH); hline(10, 11, 28, T.PATH); // toward lake
  hline(11, 15, 32, T.PATH);
  // Firefly Glade
  for (y = 3; y <= 13; y++) for (x = 3; x <= 15; x++) {
    var gx = (x - 9) / 5.5, gy = (y - 8) / 4.5;
    if (gx * gx + gy * gy < 1) tset(x, y, srand() < 0.22 ? T.FLOWER : (srand() < 0.2 ? T.GRASS2 : T.GRASS));
  }
  // Barnaby's clearing & cabin
  clear(2, 24, 9, 32, T.GRASS);
  rect(2, 33, 3, 33, T.DARK);
  house(3, 24, 5, 3, { door: 2, name: 'Barnaby' }); // door (5,27)
  hline(3, 8, 31, T.BED);
  tset(8, 25, T.BED); tset(8, 26, T.BED);
  vline(5, 28, 29, T.PATH);
  // Lost sheep nook by the lake
  clear(12, 31, 15, 33, T.GRASS);
  // Hidden nooks for gems
  vline(4, 13, 20, T.DARK); hline(4, 9, 20, T.DARK); hline(9, 10, 20, T.DARK);  // gem at (4,14)
  hline(3, 6, 6, T.DARK); vline(3, 3, 6, T.DARK);                               // gem at (3,3)
  hline(13, 15, 17, T.DARK); vline(13, 17, 22, T.DARK);                          // gem at (15,17)
  // --- Border trees
  for (x = 0; x < MAP_W; x++) { tset(x, 0, T.PINE); tset(x, 1, x < 17 ? T.PINE : T.TREE); tset(x, MAP_H - 1, T.PINE); tset(x, MAP_H - 2, x < 17 ? T.PINE : T.TREE); }
  for (y = 0; y < MAP_H; y++) { tset(0, y, T.PINE); tset(1, y, T.PINE); tset(MAP_W - 1, y, T.TREE); tset(MAP_W - 2, y, T.TREE); }
  // river mouths through border
  for (y = 0; y < 2; y++) hline(17, 19, y, T.WATER);
  for (y = MAP_H - 2; y < MAP_H; y++) hline(17, 19, y, T.WATER);

  // --- East: scattered groves
  var groves = [[50, 2, 57, 4], [22, 2, 26, 4], [36, 2, 40, 3], [52, 38, 57, 41], [20, 40, 23, 41], [55, 17, 57, 20]];
  for (var g = 0; g < groves.length; g++) {
    var G = groves[g];
    for (y = G[1]; y <= G[3]; y++) for (x = G[0]; x <= G[2]; x++) if (srand() < 0.6) tset(x, y, srand() < 0.75 ? T.TREE : T.BUSH);
  }
  // nooks for gems inside groves
  tset(56, 3, T.GRASS); tset(55, 3, T.GRASS); tset(55, 4, T.GRASS); tset(55, 5, T.GRASS);
  tset(56, 40, T.GRASS); tset(55, 40, T.GRASS); tset(55, 39, T.GRASS); tset(55, 37, T.GRASS); tset(55, 38, T.GRASS);
  tset(21, 41, T.GRASS); tset(21, 40, T.GRASS); tset(21, 39, T.GRASS);

  // --- Roads
  hline(20, 57, 22, T.PATH);           // main east-west road
  vline(30, 9, 41, T.PATH);            // north-south road
  hline(16, 20, 22, T.PATH);

  // --- Bridge (broken until Ezra fixes it)
  for (x = POI.bridgeX0; x <= POI.bridgeX1; x++) tset(x, POI.bridgeY, flag('bridgeFixed') ? T.BRIDGE : T.BROKEN);
  tset(16, POI.bridgeY, T.PATH); tset(20, POI.bridgeY, T.PATH);

  // --- Village plaza & Great Garden
  rect(25, 17, 35, 28, T.PLAZA);
  rect(POI.treeX, POI.treeY, POI.treeX + 2, POI.treeY + 2, T.BLOCK);
  for (var p = 0; p < POI.plots.length; p++) tset(POI.plots[p][0], POI.plots[p][1], T.PLOT);
  tset(25, 17, T.LAMP); tset(35, 17, T.LAMP); tset(25, 28, T.LAMP); tset(35, 28, T.LAMP);
  tset(26, 19, T.SIGN); SIGNS['26,19'] = 'practice';
  tset(27, 21, T.SIGN); SIGNS['27,21'] = 'garden';

  // fountain square (Joy)
  rect(37, 24, 43, 28, T.PLAZA); tset(40, 26, T.FOUNTAIN);
  tset(37, 24, T.BUSH); tset(43, 28, T.BUSH);

  // --- Houses
  house(21, 13, 5, 1, { name: 'Home' });                    // door (23,16)
  vline(23, 17, 21, T.PATH);
  house(36, 13, 5, 2, { name: 'Ruth' });                    // door (38,16)
  vline(38, 17, 21, T.PATH);
  rect(41, 14, 44, 19, T.GRASS); hline(41, 44, 14, T.FENCE); vline(44, 14, 19, T.FENCE); // chicken yard
  tset(44, 17, T.GRASS); // yard gate
  house(28, 4, 5, 4, { stone: true, wallRows: 3, name: 'Bell Tower' }); // door (30,8)
  house(35, 6, 6, 5, { name: 'Library' });                  // door (38,9)
  hline(31, 38, 10, T.PATH);
  // market
  house(21, 31, 5, 0, { name: 'Bakery' });                  // door (23,34)
  house(32, 31, 6, 3, { name: 'Inn' });                     // door (35,34)
  house(39, 31, 5, 5, { name: 'Shop' });                    // door (41,34)
  rect(21, 35, 44, 37, T.PLAZA);
  tset(21, 35, T.BUSH); tset(44, 37, T.BUSH); tset(28, 35, T.LAMP); tset(37, 37, T.LAMP);

  // --- Meadow pasture (fenced) with gate on west side
  var pen = POI.pen;
  hline(pen.x0 - 1, pen.x1 + 1, pen.y0 - 1, T.FENCE); hline(pen.x0 - 1, pen.x1 + 1, pen.y1 + 1, T.FENCE);
  vline(pen.x0 - 1, pen.y0 - 1, pen.y1 + 1, T.FENCE); vline(pen.x1 + 1, pen.y0 - 1, pen.y1 + 1, T.FENCE);
  for (y = pen.y0; y <= pen.y1; y++) for (x = pen.x0; x <= pen.x1; x++) tset(x, y, srand() < 0.2 ? T.FLOWER : T.GRASS);
  tset(pen.x0 - 1, 11, T.PATH); // gate
  vline(43, 11, 21, T.PATH); hline(43, 45, 11, T.PATH);

  // --- Apple orchard
  for (y = 26; y <= 36; y += 2) for (x = 47; x <= 56; x += 3) tset(x, y, T.APPLE);
  vline(43, 23, 30, T.PATH);
  tset(42, 33, T.SIGN); SIGNS['42,33'] = 'orchard';

  // Bridge sign & a few signs
  tset(21, 24, T.SIGN); SIGNS['21,24'] = 'bridge';
  tset(16, 24, T.SIGN); SIGNS['16,24'] = 'woods';
  tset(29, 10, T.SIGN); SIGNS['29,10'] = 'tower';

  // decorative rocks / bushes in the east
  var deco = [[24, 26], [37, 20], [45, 24], [52, 20], [48, 38], [33, 12], [26, 11], [54, 30], [41, 40]];
  for (var d = 0; d < deco.length; d++) if (tget(deco[d][0], deco[d][1]) <= T.FLOWER) tset(deco[d][0], deco[d][1], d % 2 ? T.ROCK : T.BUSH);
}

// helper used by tile renderer for edges/auto-tiling
function tileQuery(x, y, what) {
  var t = tget(x, y);
  if (what === 'water') return t === T.WATER || t === T.LILY || t === T.BROKEN || t === T.BRIDGE || x < 0 || x >= MAP_W || y < 0 || y >= MAP_H;
  if (what === 'walkpath') return t === T.PATH || t === T.BRIDGE || t === T.PLAZA || t === T.DOOR || t === T.LAMP || t === T.SIGN;
  if (what === 'fence') return t === T.FENCE;
  if (what === 'dark') return x <= 16;
  if (what === 'plazaNear') return tget(x - 1, y) === T.PLAZA || tget(x + 1, y) === T.PLAZA;
  return false;
}

// ---------- Regions ----------
function regionAt(x, y) {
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

// ---------- NPCs ----------
var NPCS = [
  { id: 'ruth', name: 'Grandma Ruth', x: 33, y: 19, dir: 'down', look: { skin: 0, hairC: '#ececec', hairStyle: 3, shirtC: '#5aa05a', dress: true, apron: true } },
  { id: 'eli', name: 'Shepherd Eli', x: 44, y: 10, dir: 'down', look: { skin: 2, hair: 0, beard: true, shirtC: '#c9a66b', pants: '#6b5a3a', hat: 'kerchief' } },
  { id: 'miriam', name: 'Miriam', x: 41, y: 27, dir: 'left', look: { skin: 1, hair: 2, hairStyle: 1, shirtC: '#ff7fb0', dress: true } },
  { id: 'benny', name: 'Benny', x: 39, y: 27, dir: 'right', look: { skin: 1, hair: 2, shirtC: '#f2c94c', pants: '#3a5a9a' } },
  { id: 'caleb', name: 'Caleb', x: 44, y: 28, dir: 'down', look: { skin: 0, hair: 3, shirtC: '#3d7be0' } },
  { id: 'josh', name: 'Josh', x: 44, y: 31, dir: 'up', look: { skin: 0, hair: 3, shirtC: '#3cb371' } },
  { id: 'tobias', name: 'Tobias the Clockmaker', x: 31, y: 9, dir: 'down', look: { skin: 0, hair: 4, beard: true, glasses: true, shirtC: '#7a4fb0', pants: '#3a3a4a' } },
  { id: 'traveler', name: 'Jonah the Traveler', x: 52, y: 22, dir: 'down', look: { skin: 3, hair: 2, shirtC: '#20b2aa', pants: '#5a4a3a', lying: true } },
  { id: 'hosea', name: 'Hosea the Innkeeper', x: 36, y: 35, dir: 'down', look: { skin: 2, hair: 2, hairStyle: 2, beard: true, beardC: '#2a2222', shirtC: '#9a6a3a', apron: true } },
  { id: 'mae', name: 'Mae the Baker', x: 24, y: 35, dir: 'down', look: { skin: 3, hair: 2, hairStyle: 3, shirtC: '#f5f5f5', apron: true, hat: 'chef', dress: true } },
  { id: 'silas', name: 'Silas the Shopkeeper', x: 42, y: 35, dir: 'down', look: { skin: 1, hair: 0, shirtC: '#f2a93b', hat: 'tophat' } },
  { id: 'ezra', name: 'Ezra the Builder', x: 21, y: 21, dir: 'down', look: { skin: 2, hair: 0, shirtC: '#3d6fd0', pants: '#2c3e70', hat: 'hardhat' } },
  { id: 'lena', name: 'Lena the Librarian', x: 39, y: 10, dir: 'down', look: { skin: 3, hair: 2, hairStyle: 1, glasses: true, shirtC: '#9b59d0', dress: true } },
  { id: 'barnaby', name: 'Mr. Barnaby', x: 6, y: 28, dir: 'down', look: { skin: 0, hair: 5, beard: true, shirtC: '#8a6a4a', pants: '#4a3a2a' } },
  { id: 'hannah', name: 'Hannah the Lamplighter', x: 11, y: 9, dir: 'down', look: { skin: 1, hair: 1, hairStyle: 1, shirtC: '#2c3e70', dress: true } }
];
var NPC_BY_ID = {};
for (var _n = 0; _n < NPCS.length; _n++) NPC_BY_ID[NPCS[_n].id] = NPCS[_n];

// ---------- Creatures & items ----------
var creatures = [];
function spawnCreatures() {
  creatures = [];
  var pen = POI.pen;
  var nSheep = flag('sheepFound') ? 7 : 6;
  for (var i = 0; i < nSheep; i++) creatures.push(makeCreature('sheep', randInt(pen.x0, pen.x1), randInt(pen.y0, pen.y1), { x0: pen.x0, y0: pen.y0, x1: pen.x1, y1: pen.y1 }));
  for (var j = 0; j < 3; j++) creatures.push(makeCreature('chicken', randInt(41, 43), randInt(15, 19), { x0: 41, y0: 15, x1: 43, y1: 19 }));
  creatures.push(makeCreature('cat', 41, 10, { x0: 40, y0: 10, x1: 43, y1: 12 }));
  if (!flag('sheepFound')) {
    var lost = makeCreature('sheep', POI.lostSheep.x, POI.lostSheep.y, null);
    lost.lost = true; lost.id = 'lostSheep';
    if (flag('sheepFollowing')) { lost.x = S.px; lost.y = S.py + 1; lost.following = true; }
    creatures.push(lost);
  }
}
function makeCreature(kind, x, y, bounds) {
  return { kind: kind, x: x, y: y, fx: x * TILE, fy: y * TILE, tx: x, ty: y, dir: 'left', bounds: bounds, timer: Math.random() * 3, moving: false, frame: 0 };
}

var GEMS = [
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
];

// ---------- Collision & pathfinding ----------
function npcAt(x, y) {
  for (var i = 0; i < NPCS.length; i++) if (NPCS[i].x === x && NPCS[i].y === y && !NPCS[i].hidden) return NPCS[i];
  return null;
}
function walkable(x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return false;
  if (SOLID[tget(x, y)]) return false;
  if (npcAt(x, y)) return false;
  return true;
}
// BFS path from (sx,sy) to (gx,gy). If goal isn't walkable, path to a walkable neighbor.
function findPath(sx, sy, gx, gy) {
  var goals = {};
  if (walkable(gx, gy)) goals[gy * MAP_W + gx] = true;
  else {
    var nb = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (var k = 0; k < 4; k++) { var nx = gx + nb[k][0], ny = gy + nb[k][1]; if (walkable(nx, ny) || (nx === sx && ny === sy)) goals[ny * MAP_W + nx] = true; }
  }
  var start = sy * MAP_W + sx;
  if (goals[start]) return [];
  var prev = new Int32Array(MAP_W * MAP_H); for (var i = 0; i < prev.length; i++) prev[i] = -2;
  prev[start] = -1;
  var q = [start], qi = 0, found = -1;
  while (qi < q.length) {
    var cur = q[qi++];
    if (goals[cur]) { found = cur; break; }
    var cx = cur % MAP_W, cy = (cur - cx) / MAP_W;
    var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (var d = 0; d < 4; d++) {
      var ax = cx + dirs[d][0], ay = cy + dirs[d][1];
      if (!walkable(ax, ay)) continue;
      var ai = ay * MAP_W + ax;
      if (prev[ai] !== -2) continue;
      prev[ai] = cur; q.push(ai);
    }
  }
  if (found < 0) return null;
  var path = [];
  for (var n = found; n !== start; n = prev[n]) path.push({ x: n % MAP_W, y: Math.floor(n / MAP_W) });
  path.reverse();
  return path;
}
