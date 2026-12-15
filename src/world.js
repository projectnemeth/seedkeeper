// ===== world.js — maps, levels (outdoor areas + building interiors), collision, pathfinding =====
var map = new Uint8Array(MAP_W * MAP_H);
var LEVELS = {};      // id -> level definition
var LV = null;        // current level
var NPCS = [];        // NPCs of the current level
var GEMS = [];        // gems of the current level
var ITEMS = [];       // pick-up items of the current level
var NPC_BY_ID = {};
var SIGNS = {};       // "x,y" -> sign key/text (current level)
var DOORS = {};       // "x,y" -> interior level id (current level)
var houses = [];
var creatures = [];

function newMap(w, h) { MAP_W = w; MAP_H = h; map = new Uint8Array(w * h); SIGNS = {}; DOORS = {}; houses = []; }
function tget(x, y) { if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return LV && LV.interior ? T.IWALL : T.TREE; return map[y * MAP_W + x]; }
function tset(x, y, t) { if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return; map[y * MAP_W + x] = t; }
function rect(x0, y0, x1, y1, t) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) tset(x, y, t); }
function hline(x0, x1, y, t) { var a = Math.min(x0, x1), b = Math.max(x0, x1); for (var x = a; x <= b; x++) tset(x, y, t); }
function vline(x, y0, y1, t) { var a = Math.min(y0, y1), b = Math.max(y0, y1); for (var y = a; y <= b; y++) tset(x, y, t); }
function sign(x, y, key) { tset(x, y, T.SIGN); SIGNS[x + ',' + y] = key; }
function scatter(x0, y0, x1, y1, chance, tiles, onlyOn) {
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    if (onlyOn && onlyOn.indexOf(tget(x, y)) < 0) continue;
    if (srand() < chance) tset(x, y, tiles[Math.floor(srand() * tiles.length)]);
  }
}
function blob(cx, cy, rx, ry, t, edgeT, edgeK) {
  for (var y = Math.floor(cy - ry * 1.4); y <= Math.ceil(cy + ry * 1.4); y++) for (var x = Math.floor(cx - rx * 1.4); x <= Math.ceil(cx + rx * 1.4); x++) {
    var dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
    if (d < 1) tset(x, y, t); else if (edgeT != null && d < (edgeK || 1.5)) tset(x, y, edgeT);
  }
}

function house(x, y, w, roof, opts) {
  opts = opts || {};
  var wallRows = opts.wallRows || 2, stone = !!opts.stone, lh = !!opts.lighthouse;
  var doorX = x + (opts.door != null ? opts.door : Math.floor(w / 2));
  for (var i = 0; i < w; i++) { tset(x + i, y, T.ROOF + roof); tset(x + i, y + 1, T.EAVE + roof); }
  for (var r = 0; r < wallRows; r++) for (var j = 0; j < w; j++) {
    var isWin = (j === 1 || j === w - 2) && r === 0 && (x + j) !== doorX;
    tset(x + j, y + 2 + r, lh ? T.LHWALL : (stone ? (isWin ? T.SWIN : T.SWALL) : (isWin ? T.WINDOW : T.WALL)));
  }
  var doorY = y + 1 + wallRows;
  tset(doorX, doorY, T.DOOR);
  houses.push({ x: x, y: y, w: w, doorX: doorX, doorY: doorY, name: opts.name || '', to: opts.to });
  if (opts.to) DOORS[doorX + ',' + doorY] = opts.to;
  return { doorX: doorX, doorY: doorY };
}

// ---------- level registry ----------
function defineLevel(def) { LEVELS[def.id] = def; return def; }
// Interior rooms: walls around, floor inside, an exit mat at the bottom that returns to the parent's door.
function defineInterior(id, o) {
  var w = o.w || 11, h = o.h || 8, ex = o.exitX != null ? o.exitX : Math.floor(w / 2);
  return defineLevel({
    id: id, interior: true, chapter: o.chapter || 1, name: o.name, w: w, h: h, parent: o.parent, door: o.door,
    npcs: o.npcs || [], gems: o.gems || [], items: o.items || [], wallpaper: o.wallpaper || '#efdcb4', floor: o.floor || T.FLOOR,
    spawn: o.spawn, extras: o.extras, interactTile: o.interactTile, onEnter: o.onEnter, dark: o.dark,
    start: { x: ex, y: h - 2 }, exitX: ex,
    build: function () {
      newMap(w, h);
      rect(0, 0, w - 1, h - 1, this.floor);
      hline(0, w - 1, 0, T.IWALL); hline(0, w - 1, 1, T.IWALLF);
      vline(0, 0, h - 1, T.IWALL); vline(w - 1, 0, h - 1, T.IWALL); hline(0, w - 1, h - 1, T.IWALL);
      for (var i = 2; i < w - 2; i += 3) tset(i, 1, T.IWIN);
      tset(ex, h - 1, T.MAT);
      if (o.furnish) o.furnish();
    }
  });
}
function indexNPCs() {
  NPC_BY_ID = {};
  for (var id in LEVELS) { var L = LEVELS[id]; for (var i = 0; i < L.npcs.length; i++) { NPC_BY_ID[L.npcs[i].id] = L.npcs[i]; L.npcs[i].level = id; } }
}
function gemKey(levelId, i) { return levelId === 'valley' ? String(i) : levelId + ':' + i; }
function chapterGems(ch) {
  var list = [];
  for (var id in LEVELS) { var L = LEVELS[id]; if (L.chapter !== ch) continue; for (var i = 0; i < L.gems.length; i++) list.push({ key: gemKey(id, i), level: id, gem: L.gems[i] }); }
  return list;
}
function gemsFound(ch) { var n = 0, l = chapterGems(ch); for (var i = 0; i < l.length; i++) if (S.gems[l[i].key]) n++; return n; }
function refreshNPCs() { for (var i = 0; i < NPCS.length; i++) { var n = NPCS[i]; n.hidden = !!(n.showIf && !n.showIf()); } }

// helper used by tile renderer for edges/auto-tiling
function tileQuery(x, y, what) {
  var t = tget(x, y);
  if (what === 'water') return t === T.WATER || t === T.LILY || t === T.BROKEN || t === T.BRIDGE || t === T.DEEP || t === T.DOCK || t === T.BOAT || t === T.FALLS || x < 0 || x >= MAP_W || y < 0 || y >= MAP_H;
  if (what === 'walkpath') return t === T.PATH || t === T.BRIDGE || t === T.PLAZA || t === T.DOOR || t === T.LAMP || t === T.SIGN || t === T.DOCK || t === T.STAIRS;
  if (what === 'fence') return t === T.FENCE;
  if (what === 'dark') return LV && LV.darkFloor ? LV.darkFloor(x, y) : false;
  if (what === 'plazaNear') return tget(x - 1, y) === T.PLAZA || tget(x + 1, y) === T.PLAZA;
  if (what === 'snowy') return t === T.SNOW || t === T.SPINE || t === T.SNOWDRIFT || t === T.ICE;
  if (what === 'wallpaper') return LV && LV.wallpaper;
  return false;
}
function regionAt(x, y) { return LV.region ? LV.region(x, y) : LV.name; }

// ---------- creatures ----------
function makeCreature(kind, x, y, bounds) {
  return { kind: kind, x: x, y: y, fx: x * TILE, fy: y * TILE, tx: x, ty: y, dir: 'left', bounds: bounds, timer: Math.random() * 3, moving: false, frame: 0 };
}
function herd(kind, n, b) { var out = []; for (var i = 0; i < n; i++) out.push(makeCreature(kind, randInt(b.x0, b.x1), randInt(b.y0, b.y1), b)); return out; }

// ---------- collision & pathfinding ----------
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
// BFS path from (sx,sy) to (gx,gy). If goal isn't walkable, path to a spot next to it —
// or across a shop counter from it, so you can talk to a shopkeeper.
function findPath(sx, sy, gx, gy) {
  var goals = {}, any = false;
  if (walkable(gx, gy)) { goals[gy * MAP_W + gx] = true; any = true; }
  else {
    var nb = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (var k = 0; k < 4; k++) {
      var nx = gx + nb[k][0], ny = gy + nb[k][1];
      if (walkable(nx, ny) || (nx === sx && ny === sy)) { goals[ny * MAP_W + nx] = true; any = true; }
      else if (tget(nx, ny) === T.COUNTER) { var fx = nx + nb[k][0], fy = ny + nb[k][1]; if (walkable(fx, fy) || (fx === sx && fy === sy)) { goals[fy * MAP_W + fx] = true; any = true; } }
    }
  }
  if (!any) return null;
  var start = sy * MAP_W + sx;
  if (goals[start]) return [];
  var prev = new Int32Array(MAP_W * MAP_H); for (var i = 0; i < prev.length; i++) prev[i] = -2;
  prev[start] = -1;
  var q = [start], qi = 0, found = -1;
  var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  while (qi < q.length) {
    var cur = q[qi++];
    if (goals[cur]) { found = cur; break; }
    var cx = cur % MAP_W, cy = (cur - cx) / MAP_W;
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

// ---------- chapter progress (ch1 uses S.seeds/S.planted; later chapters use S.prog) ----------
function prog(ch) { if (!S.prog) S.prog = {}; if (!S.prog[ch]) S.prog[ch] = { got: {}, placed: {} }; return S.prog[ch]; }
function chHas(ch, id) { if (ch === 1) return !!(S.seeds[id] || S.planted[id]); var p = prog(ch); return !!(p.got[id] || p.placed[id]); }
function chPlaced(ch, id) { return ch === 1 ? !!S.planted[id] : !!prog(ch).placed[id]; }
function chPlacedCount(ch) { var n = 0; for (var i = 0; i < FRUITS.length; i++) if (chPlaced(ch, FRUITS[i].id)) n++; return n; }
function chEarnedCount(ch) { var n = 0; for (var i = 0; i < FRUITS.length; i++) if (chHas(ch, FRUITS[i].id)) n++; return n; }
function chUnplaced(ch) { var out = []; for (var i = 0; i < FRUITS.length; i++) { var id = FRUITS[i].id; if (chHas(ch, id) && !chPlaced(ch, id)) out.push(i); } return out; }
