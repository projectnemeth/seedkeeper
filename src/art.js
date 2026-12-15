// ===== art.js — procedural pixel art (no image files needed) =====
var T = {
  GRASS: 0, GRASS2: 1, FLOWER: 2, PATH: 3, WATER: 4, SAND: 5, TREE: 6, PINE: 7, APPLE: 8, BUSH: 9,
  ROCK: 10, FENCE: 11, BRIDGE: 12, BROKEN: 13, PLOT: 14, FOUNTAIN: 15, PLAZA: 16, REEDS: 17, SIGN: 18, LAMP: 19,
  WALL: 20, WINDOW: 21, DOOR: 22, SWALL: 23, SWIN: 24, BLOCK: 25, STUMP: 26, LILY: 27, DARK: 28, BED: 29,
  ROOF: 30, EAVE: 40
};
var ROOF_COLORS = [['#d65a42', '#a8402e'], ['#4f7fd0', '#365fa6'], ['#55a04c', '#3b7a35'], ['#a5713e', '#7b522a'], ['#80838f', '#5d606b'], ['#9160c0', '#6b4396']];
var SOLID = {};
(function () {
  var s = [T.WATER, T.TREE, T.PINE, T.APPLE, T.BUSH, T.ROCK, T.FENCE, T.BROKEN, T.PLOT, T.FOUNTAIN, T.SIGN, T.LAMP, T.WALL, T.WINDOW, T.DOOR, T.SWALL, T.SWIN, T.BLOCK, T.STUMP, T.LILY, T.BED];
  for (var i = 0; i < s.length; i++) SOLID[s[i]] = true;
  for (var r = 0; r < 6; r++) { SOLID[T.ROOF + r] = true; SOLID[T.EAVE + r] = true; }
})();

function h2(x, y) { var n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n = n ^ (n >>> 16); return (n >>> 0) / 4294967295; }
function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function disc(c, col, cx, cy, r) {
  c.fillStyle = col;
  for (var dy = -r; dy <= r; dy++) {
    var w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.4);
    c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
  }
}
function newCanvas(w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
function noSmooth(c) { c.imageSmoothingEnabled = false; c.webkitImageSmoothingEnabled = false; }

// ---------- tiles ----------
function grassBase(c, x, y, tx, ty, base, dot) {
  R(c, base || '#7fc650', x, y, 16, 16);
  for (var i = 0; i < 4; i++) {
    var px = Math.floor(h2(tx * 7 + i, ty * 13 + i * 3) * 15), py = Math.floor(h2(ty * 5 + i * 7, tx * 3 + i) * 14);
    R(c, dot || '#6cb443', x + px, y + py, 1, 2);
  }
}
function drawTile(c, id, x, y, tx, ty, at) {
  var r = h2(tx, ty), i;
  if (id >= T.ROOF && id < T.ROOF + 6) {
    var rc = ROOF_COLORS[id - T.ROOF];
    R(c, rc[0], x, y, 16, 16);
    for (i = 0; i < 4; i++) { R(c, rc[1], x, y + i * 4 + 3, 16, 1); R(c, rc[1], x + ((i % 2) ? 4 : 12), y + i * 4, 1, 3); }
    return;
  }
  if (id >= T.EAVE && id < T.EAVE + 6) {
    var ec = ROOF_COLORS[id - T.EAVE];
    R(c, ec[0], x, y, 16, 16);
    R(c, ec[1], x, y + 3, 16, 1); R(c, ec[1], x + 8, y, 1, 3);
    R(c, ec[1], x, y + 7, 16, 1);
    R(c, ec[1], x, y + 11, 16, 5); R(c, 'rgba(0,0,0,0.25)', x, y + 14, 16, 2);
    return;
  }
  switch (id) {
    case T.GRASS: grassBase(c, x, y, tx, ty); break;
    case T.GRASS2:
      grassBase(c, x, y, tx, ty);
      R(c, '#5ea83a', x + 3, y + 9, 1, 3); R(c, '#5ea83a', x + 5, y + 8, 1, 4); R(c, '#5ea83a', x + 7, y + 10, 1, 2);
      R(c, '#5ea83a', x + 10, y + 3, 1, 3); R(c, '#5ea83a', x + 12, y + 2, 1, 4);
      break;
    case T.FLOWER:
      grassBase(c, x, y, tx, ty);
      var fc = ['#ff6b8a', '#ffd93b', '#ffffff', '#b98cff', '#ff9e3b'];
      for (i = 0; i < 3; i++) {
        var fx = 2 + Math.floor(h2(tx + i * 11, ty) * 11), fy = 2 + Math.floor(h2(ty + i * 7, tx) * 11);
        var col = fc[Math.floor(h2(tx * 3 + i, ty * 2) * fc.length)];
        R(c, col, x + fx - 1, y + fy, 3, 1); R(c, col, x + fx, y + fy - 1, 1, 3); R(c, '#ffe066', x + fx, y + fy, 1, 1);
      }
      break;
    case T.DARK: grassBase(c, x, y, tx, ty, '#64a646', '#558f3b'); break;
    case T.PATH:
      R(c, '#e0c084', x, y, 16, 16);
      for (i = 0; i < 4; i++) R(c, '#cfa96a', x + Math.floor(h2(tx + i, ty * 3) * 15), y + Math.floor(h2(ty + i * 5, tx) * 15), 2, 1);
      // soft grassy edges
      if (at && !at(tx, ty - 1, 'walkpath')) R(c, 'rgba(110,170,70,0.55)', x, y, 16, 1);
      if (at && !at(tx, ty + 1, 'walkpath')) R(c, 'rgba(110,170,70,0.55)', x, y + 15, 16, 1);
      if (at && !at(tx - 1, ty, 'walkpath')) R(c, 'rgba(110,170,70,0.55)', x, y, 1, 16);
      if (at && !at(tx + 1, ty, 'walkpath')) R(c, 'rgba(110,170,70,0.55)', x + 15, y, 1, 16);
      break;
    case T.SAND:
      R(c, '#f0dca0', x, y, 16, 16);
      for (i = 0; i < 5; i++) R(c, '#dcc282', x + Math.floor(h2(tx + i * 9, ty) * 15), y + Math.floor(h2(ty + i, tx * 7) * 15), 1, 1);
      break;
    case T.WATER: case T.LILY:
      R(c, '#4aa6e0', x, y, 16, 16);
      R(c, '#6cc0ee', x + Math.floor(r * 8), y + 4 + Math.floor(r * 4), 5, 1);
      R(c, '#6cc0ee', x + 6 + Math.floor(h2(ty, tx) * 6), y + 11, 4, 1);
      if (at) {
        if (!at(tx, ty - 1, 'water')) R(c, '#bfe6fb', x, y, 16, 2);
        if (!at(tx, ty + 1, 'water')) R(c, '#3a8cc6', x, y + 14, 16, 2);
        if (!at(tx - 1, ty, 'water')) R(c, '#bfe6fb', x, y, 2, 16);
        if (!at(tx + 1, ty, 'water')) R(c, '#bfe6fb', x + 14, y, 2, 16);
      }
      if (id === T.LILY) { disc(c, '#3f9a45', x + 8, y + 8, 4); R(c, '#4aa6e0', x + 8, y + 5, 4, 3); R(c, '#ff9ccc', x + 6, y + 7, 2, 2); }
      break;
    case T.TREE: case T.APPLE:
      grassBase(c, x, y, tx, ty, at && at(tx, ty, 'dark') ? '#64a646' : null);
      R(c, 'rgba(0,0,0,0.18)', x + 3, y + 13, 10, 3);
      R(c, '#7a5230', x + 7, y + 11, 3, 5);
      disc(c, '#2f7a2e', x + 8, y + 7, 7);
      disc(c, '#3f9b3b', x + 8, y + 6, 6);
      disc(c, '#5cb84a', x + 6, y + 4, 2);
      if (id === T.APPLE) { R(c, '#e8383c', x + 4, y + 7, 2, 2); R(c, '#e8383c', x + 10, y + 5, 2, 2); R(c, '#e8383c', x + 8, y + 10, 2, 2); R(c, '#e8383c', x + 11, y + 9, 2, 2); }
      break;
    case T.PINE:
      grassBase(c, x, y, tx, ty, '#64a646', '#558f3b');
      R(c, 'rgba(0,0,0,0.18)', x + 3, y + 13, 10, 3);
      R(c, '#6b4526', x + 7, y + 12, 2, 4);
      for (i = 0; i < 12; i++) { var w = Math.floor((i % 4) * 1.5 + i * 0.5) + 1; R(c, i % 4 === 3 ? '#1f5f3a' : '#2b7a4a', x + 8 - w, y + 1 + i, w * 2, 1); }
      R(c, '#3f9a5c', x + 6, y + 4, 1, 2); R(c, '#3f9a5c', x + 5, y + 8, 1, 2);
      break;
    case T.BUSH:
      grassBase(c, x, y, tx, ty);
      R(c, 'rgba(0,0,0,0.15)', x + 3, y + 13, 10, 2);
      disc(c, '#3b8f37', x + 8, y + 9, 6); disc(c, '#4fae46', x + 8, y + 8, 5);
      R(c, '#7fd16a', x + 5, y + 6, 2, 1);
      if (r > 0.5) { R(c, '#5b6cff', x + 10, y + 9, 2, 2); R(c, '#5b6cff', x + 6, y + 10, 2, 2); }
      break;
    case T.ROCK:
      grassBase(c, x, y, tx, ty, at && at(tx, ty, 'dark') ? '#64a646' : null);
      disc(c, '#7d7d86', x + 8, y + 10, 5); disc(c, '#a3a3ad', x + 8, y + 9, 4); R(c, '#c8c8d0', x + 6, y + 7, 2, 1);
      break;
    case T.STUMP:
      grassBase(c, x, y, tx, ty, '#64a646', '#558f3b');
      disc(c, '#7a5230', x + 8, y + 10, 4); disc(c, '#c9a06a', x + 8, y + 9, 3); R(c, '#9a7040', x + 7, y + 9, 2, 1);
      break;
    case T.FENCE:
      grassBase(c, x, y, tx, ty);
      var hz = at && (at(tx - 1, ty, 'fence') || at(tx + 1, ty, 'fence'));
      var vt = at && (at(tx, ty - 1, 'fence') || at(tx, ty + 1, 'fence'));
      if (hz || !vt) { R(c, '#a06a3a', x, y + 6, 16, 2); R(c, '#a06a3a', x, y + 10, 16, 2); }
      if (vt) { R(c, '#a06a3a', x + 6, y, 2, 16); R(c, '#a06a3a', x + 9, y, 2, 16); }
      R(c, '#7a4d26', x + 6, y + 3, 4, 11); R(c, '#c58a50', x + 6, y + 3, 4, 1);
      break;
    case T.BRIDGE:
      R(c, '#4aa6e0', x, y, 16, 16);
      R(c, '#b07a40', x, y + 1, 16, 14);
      for (i = 0; i < 4; i++) R(c, '#8a5a2c', x + i * 4, y + 1, 1, 14);
      R(c, '#6e451f', x, y, 16, 2); R(c, '#6e451f', x, y + 14, 16, 2);
      break;
    case T.BROKEN:
      R(c, '#4aa6e0', x, y, 16, 16);
      R(c, '#6cc0ee', x + 2, y + 6, 5, 1); R(c, '#6cc0ee', x + 9, y + 11, 4, 1);
      R(c, '#8a5a2c', x + (r > 0.5 ? 1 : 9), y + 3, 5, 3);
      R(c, '#6e451f', x + 3, y + 12, 2, 4); R(c, '#6e451f', x + 11, y + 12, 2, 4);
      break;
    case T.PLOT:
      R(c, '#d8d0bf', x, y, 16, 16);
      R(c, '#7a4e2c', x + 1, y + 1, 14, 14);
      for (i = 0; i < 3; i++) R(c, '#5e3a1e', x + 2, y + 3 + i * 4, 12, 1);
      R(c, '#9c6a40', x + 1, y + 1, 14, 1);
      break;
    case T.PLAZA: case T.BLOCK:
      R(c, '#ddd5c4', x, y, 16, 16);
      R(c, '#c6bca8', x, y + 7, 16, 1); R(c, '#c6bca8', x, y + 15, 16, 1);
      R(c, '#c6bca8', x + ((ty % 2) ? 4 : 11), y, 1, 7); R(c, '#c6bca8', x + ((ty % 2) ? 11 : 4), y + 8, 1, 7);
      break;
    case T.FOUNTAIN:
      R(c, '#ddd5c4', x, y, 16, 16);
      disc(c, '#8f8f99', x + 8, y + 8, 8); disc(c, '#b8b8c2', x + 8, y + 8, 7); disc(c, '#4aa6e0', x + 8, y + 8, 5);
      R(c, '#e8f6ff', x + 7, y + 4, 2, 6);
      break;
    case T.REEDS:
      grassBase(c, x, y, tx, ty);
      for (i = 0; i < 4; i++) { var rx = 2 + i * 3 + Math.floor(r * 2); R(c, '#3f8a34', x + rx, y + 5 + (i % 2) * 2, 1, 10); R(c, '#8a5a2c', x + rx, y + 3 + (i % 2) * 2, 1, 3); }
      break;
    case T.SIGN:
      if (at && at(tx, ty, 'plazaNear')) { R(c, '#ddd5c4', x, y, 16, 16); R(c, '#c6bca8', x, y + 7, 16, 1); R(c, '#c6bca8', x, y + 15, 16, 1); } else grassBase(c, x, y, tx, ty);
      R(c, '#7a4d26', x + 7, y + 8, 2, 8);
      R(c, '#5e3a1e', x + 2, y + 2, 12, 8); R(c, '#c99256', x + 3, y + 3, 10, 6);
      R(c, '#7a4d26', x + 4, y + 5, 8, 1); R(c, '#7a4d26', x + 4, y + 7, 6, 1);
      break;
    case T.LAMP:
      R(c, '#ddd5c4', x, y, 16, 16);
      R(c, '#c6bca8', x, y + 7, 16, 1);
      R(c, '#2e2e38', x + 7, y + 5, 2, 11); R(c, '#2e2e38', x + 5, y + 14, 6, 2);
      R(c, '#2e2e38', x + 5, y + 1, 6, 5); R(c, '#ffe27a', x + 6, y + 2, 4, 3);
      break;
    case T.WALL: case T.WINDOW: case T.DOOR:
      R(c, '#f3e4c6', x, y, 16, 16);
      R(c, '#e2cfa8', x, y + 5, 16, 1); R(c, '#e2cfa8', x, y + 10, 16, 1);
      R(c, '#9a6a3a', x, y, 1, 16); R(c, '#9a6a3a', x + 15, y, 1, 16);
      if (id === T.WINDOW) { R(c, '#7a4d26', x + 3, y + 3, 10, 9); R(c, '#9ad4f5', x + 4, y + 4, 8, 7); R(c, '#7a4d26', x + 7, y + 4, 2, 7); R(c, '#7a4d26', x + 4, y + 7, 8, 1); R(c, '#d6eefc', x + 4, y + 4, 2, 2); }
      if (id === T.DOOR) { R(c, '#5e3a1e', x + 3, y + 2, 10, 14); R(c, '#9a6236', x + 4, y + 3, 8, 13); R(c, '#7a4d26', x + 8, y + 3, 1, 13); R(c, '#ffd84a', x + 10, y + 9, 1, 2); }
      break;
    case T.SWALL: case T.SWIN:
      R(c, '#b9b2a6', x, y, 16, 16);
      for (i = 0; i < 4; i++) { R(c, '#9a9488', x, y + i * 4 + 3, 16, 1); R(c, '#9a9488', x + ((i % 2) ? 3 : 10), y + i * 4, 1, 3); }
      if (id === T.SWIN) { R(c, '#5a5650', x + 4, y + 2, 8, 11); R(c, '#ffe9a0', x + 5, y + 3, 6, 9); R(c, '#5a5650', x + 7, y + 3, 2, 9); }
      break;
    case T.BED:
      R(c, '#6e4428', x, y, 16, 16); R(c, '#8a5a35', x + 1, y + 1, 14, 14);
      var bc = ['#ff6b8a', '#ffd93b', '#b98cff', '#ffffff'];
      for (i = 0; i < 6; i++) { var bx = 2 + (i % 3) * 5, by = 3 + Math.floor(i / 3) * 6; R(c, '#3f8a34', x + bx + 1, y + by + 2, 1, 3); R(c, bc[(i + tx) % 4], x + bx, y + by, 3, 3); }
      break;
    default: drawTile2(c, id, x, y, tx, ty, at);
  }
}

// ---------- people ----------
var SKINS = ['#ffdcc0', '#f1c27d', '#c68642', '#8d5524'];
var HAIRS = ['#5a3a1e', '#e8c060', '#1e1a18', '#b5522a', '#9a9a9a', '#ececec', '#ff8fc8'];
var SHIRTS = ['#e04848', '#3d7be0', '#3cb371', '#f2a93b', '#9b59d0', '#ff7fb0', '#20b2aa', '#f5f5f5'];
var HATS = [
  { id: 'straw', name: 'Straw Hat', cost: 5 },
  { id: 'cap', name: 'Red Cap', cost: 8 },
  { id: 'flowers', name: 'Flower Crown', cost: 12 },
  { id: 'beanie', name: 'Cozy Beanie', cost: 15 },
  { id: 'bow', name: 'Big Bow', cost: 15 },
  { id: 'crown', name: 'Golden Crown', cost: 30 }
];

var _spriteCache = {};
function personSprite(look, dir, frame) {
  var key = JSON.stringify(look) + dir + frame;
  if (_spriteCache[key]) return _spriteCache[key];
  var cv = newCanvas(16, 18), c = cv.getContext('2d');
  c.translate(0, 2); // 2px headroom for hats
  drawPerson(c, look, dir, frame);
  _spriteCache[key] = cv;
  return cv;
}
function drawPerson(c, L, dir, frame) {
  var skin = L.skinC || SKINS[L.skin || 0], hair = L.hairC || HAIRS[L.hair || 0], shirt = L.shirtC || SHIRTS[L.shirt || 0];
  var pants = L.pants || '#3a4a6a', side = (dir === 'left' || dir === 'right');
  if (L.lying) { // hurt traveler lying down
    R(c, 'rgba(0,0,0,0.18)', 1, 12, 14, 3);
    R(c, pants, 1, 9, 5, 3); R(c, shirt, 6, 8, 5, 4); R(c, skin, 11, 7, 4, 5); R(c, hair, 13, 7, 2, 5);
    R(c, '#ffffff', 2, 9, 3, 1); R(c, '#e04848', 3, 9, 1, 1);
    return;
  }
  R(c, 'rgba(0,0,0,0.2)', 4, 14, 8, 2);
  // legs
  var lf = frame % 2;
  if (L.dress) {
    R(c, shirt, 4, 10, 8, 3); R(c, shirt, 3, 12, 10, 1);
    R(c, '#4a3a2a', 5 + (lf ? 0 : 1), 13, 2, 2); R(c, '#4a3a2a', 9 - (lf ? 0 : 1), 13, 2, 2);
  } else if (side) {
    R(c, pants, 6, 11, 2, 3 - lf); R(c, pants, 8, 11, 2, 2 + lf);
    R(c, '#3a2a1a', 6, 14 - lf, 2, 1); R(c, '#3a2a1a', 8, 13 + lf, 2, 1);
  } else {
    R(c, pants, 5, 11, 2, 3 - lf); R(c, pants, 9, 11, 2, 2 + lf);
    R(c, '#3a2a1a', 5, 14 - lf, 2, 1); R(c, '#3a2a1a', 9, 13 + lf, 2, 1);
  }
  // body
  R(c, shirt, 4, 8, 8, 4);
  if (L.apron) { R(c, '#ffffff', 5, 9, 6, 4); }
  if (side) {
    var ax = dir === 'left' ? 7 : 7;
    R(c, shirt, ax + (lf ? -1 : 1), 8, 2, 3); R(c, skin, ax + (lf ? -1 : 1), 11, 2, 1);
  } else {
    R(c, shirt, 3, 8, 1, 3); R(c, shirt, 12, 8, 1, 3); R(c, skin, 3, 11, 1, 1); R(c, skin, 12, 11, 1, 1);
  }
  // head
  R(c, skin, 4, 2, 8, 6);
  var hs = L.hairStyle || 0; // 0 short, 1 long, 2 bald, 3 bun
  if (dir === 'up') {
    if (hs !== 2) { R(c, hair, 4, 1, 8, 7); if (hs === 1) R(c, hair, 4, 7, 8, 3); if (hs === 3) R(c, hair, 6, 0, 4, 2); }
    else { R(c, hair, 4, 5, 8, 2); }
  } else {
    if (hs !== 2) {
      R(c, hair, 4, 1, 8, 2);
      if (side) {
        if (dir === 'left') { R(c, hair, 9, 2, 3, 4); R(c, hair, 4, 2, 2, 1); } else { R(c, hair, 4, 2, 3, 4); R(c, hair, 10, 2, 2, 1); }
        if (hs === 1) { if (dir === 'left') R(c, hair, 9, 5, 3, 4); else R(c, hair, 4, 5, 3, 4); }
      } else {
        R(c, hair, 4, 2, 1, 3); R(c, hair, 11, 2, 1, 3); R(c, hair, 5, 2, 2, 1);
        if (hs === 1) { R(c, hair, 3, 3, 2, 6); R(c, hair, 11, 3, 2, 6); }
      }
      if (hs === 3) R(c, hair, 6, 0, 4, 2);
    } else { R(c, hair, 4, 4, 1, 2); R(c, hair, 11, 4, 1, 2); }
    // face
    if (dir === 'down') {
      R(c, '#2a2222', 6, 4, 1, 2); R(c, '#2a2222', 9, 4, 1, 2);
      R(c, 'rgba(255,120,130,0.55)', 5, 6, 1, 1); R(c, 'rgba(255,120,130,0.55)', 10, 6, 1, 1);
      if (L.glasses) { R(c, '#333', 5, 4, 3, 1); R(c, '#333', 8, 4, 3, 1); }
      if (L.beard) R(c, L.beardC || hair, 5, 6, 6, 2);
    } else if (side) {
      var ex = dir === 'left' ? 5 : 10;
      R(c, '#2a2222', ex, 4, 1, 2);
      if (L.glasses) R(c, '#333', dir === 'left' ? 4 : 9, 4, 3, 1);
      if (L.beard) R(c, L.beardC || hair, dir === 'left' ? 4 : 8, 6, 4, 2);
    }
  }
  if (L.bandage) { R(c, '#ffffff', 4, 3, 8, 1); }
  drawHat(c, L.hat, dir);
}
function drawHat(c, hat, dir) {
  if (hat == null || hat === -1) return;
  var id = typeof hat === 'number' ? (HATS[hat] && HATS[hat].id) : hat;
  switch (id) {
    case 'straw': R(c, '#c9a24a', 2, 2, 12, 1); R(c, '#e8c96a', 2, 1, 12, 1); R(c, '#e8c96a', 5, -1, 6, 2); R(c, '#e04848', 5, 0, 6, 1); break;
    case 'cap': R(c, '#e04848', 4, 0, 8, 2); if (dir !== 'up') R(c, '#b83030', dir === 'left' ? 2 : (dir === 'right' ? 8 : 4), 2, 6, 1); break;
    case 'flowers': R(c, '#3f9a45', 4, 1, 8, 1); R(c, '#ff6b8a', 4, 0, 2, 2); R(c, '#ffd93b', 7, 0, 2, 2); R(c, '#b98cff', 10, 0, 2, 2); break;
    case 'beanie': R(c, '#3d7be0', 4, 0, 8, 3); R(c, '#2a5cb0', 4, 2, 8, 1); R(c, '#ffffff', 7, -1, 2, 1); break;
    case 'bow': R(c, '#ff5fa2', 9, 0, 2, 2); R(c, '#ff5fa2', 12, 0, 2, 2); R(c, '#d63d80', 11, 0, 1, 2); break;
    case 'crown': R(c, '#ffcf3b', 4, 0, 8, 2); R(c, '#ffcf3b', 4, -1, 1, 1); R(c, '#ffcf3b', 7, -1, 2, 1); R(c, '#ffcf3b', 11, -1, 1, 1); R(c, '#e04848', 7, 0, 2, 1); break;
    case 'kerchief': R(c, '#e8dcc0', 3, 0, 10, 3); R(c, '#8a5a2c', 3, 2, 10, 1); if (dir !== 'up') { R(c, '#e8dcc0', 3, 3, 1, 4); R(c, '#e8dcc0', 12, 3, 1, 4); } break;
    case 'chef': R(c, '#ffffff', 4, -2, 8, 4); R(c, '#e6e6e6', 4, 1, 8, 1); break;
    case 'hardhat': R(c, '#ffcc33', 4, 0, 8, 2); R(c, '#e0a800', 3, 2, 10, 1); break;
    case 'tophat': R(c, '#2e2e38', 5, -2, 6, 3); R(c, '#2e2e38', 3, 1, 10, 1); break;
  }
}

// ---------- animals ----------
function sheepSprite(dir, frame, lost) {
  var key = 'sheep' + dir + frame + (lost ? 'l' : '');
  if (_spriteCache[key]) return _spriteCache[key];
  var cv = newCanvas(16, 16), c = cv.getContext('2d');
  R(c, 'rgba(0,0,0,0.2)', 3, 13, 10, 2);
  var lf = frame % 2;
  R(c, '#333', 4, 11, 1, 3 - lf); R(c, '#333', 7, 11, 1, 2 + lf); R(c, '#333', 9, 11, 1, 3 - lf); R(c, '#333', 11, 11, 1, 2 + lf);
  disc(c, '#e8e8e8', 8, 8, 5); disc(c, '#ffffff', 8, 7, 4); disc(c, '#ffffff', 5, 6, 2); disc(c, '#ffffff', 10, 5, 2);
  var hx = dir === 'left' ? 1 : (dir === 'right' ? 11 : 6);
  if (dir !== 'up') { R(c, '#2a2a2a', hx, 6, 4, 4); R(c, '#fff', hx + (dir === 'left' ? 1 : 2), 7, 1, 1); R(c, '#2a2a2a', hx - (dir === 'left' ? 0 : 0), 5, 1, 1); }
  if (lost) { R(c, '#ff5fa2', 6, 3, 2, 2); }
  _spriteCache[key] = cv; return cv;
}
function chickenSprite(dir, frame) {
  var key = 'chick' + dir + frame;
  if (_spriteCache[key]) return _spriteCache[key];
  var cv = newCanvas(16, 16), c = cv.getContext('2d');
  R(c, 'rgba(0,0,0,0.2)', 5, 13, 7, 2);
  var f = dir === 'left';
  R(c, '#f2a93b', f ? 7 : 8, 12, 1, 2 - frame % 2); R(c, '#f2a93b', f ? 9 : 6, 12, 1, 1 + frame % 2);
  disc(c, '#ffffff', 8, 9, 4); R(c, '#ffffff', f ? 4 : 9, 4, 3, 5);
  R(c, '#e04848', f ? 5 : 10, 3, 2, 1); R(c, '#ffb020', f ? 3 : 12, 6, 1, 1); R(c, '#222', f ? 5 : 10, 5, 1, 1);
  R(c, '#e6e6e6', f ? 9 : 4, 8, 3, 2);
  _spriteCache[key] = cv; return cv;
}
function catSprite(frame) {
  var key = 'cat' + frame;
  if (_spriteCache[key]) return _spriteCache[key];
  var cv = newCanvas(16, 16), c = cv.getContext('2d');
  R(c, 'rgba(0,0,0,0.2)', 3, 13, 10, 2);
  R(c, '#f0923a', 4, 9, 8, 4); R(c, '#f0923a', 9, 5, 5, 5); R(c, '#f0923a', 9, 4, 1, 1); R(c, '#f0923a', 13, 4, 1, 1);
  R(c, '#222', 10, 7, 1, 1); R(c, '#222', 12, 7, 1, 1); R(c, '#ffb0b0', 11, 8, 1, 1);
  R(c, '#c86f22', 5, 10, 1, 2); R(c, '#c86f22', 7, 10, 1, 2);
  R(c, '#f0923a', 2, frame % 2 ? 6 : 7, 2, 4);
  _spriteCache[key] = cv; return cv;
}

// ---------- the Great Tree (3x3 tiles) ----------
var FRUITS = [
  { id: 'love', name: 'Love', emoji: '🍓', color: '#ff3b5c' },
  { id: 'joy', name: 'Joy', emoji: '🍋', color: '#ffd93b' },
  { id: 'peace', name: 'Peace', emoji: '🍐', color: '#9be15d' },
  { id: 'patience', name: 'Patience', emoji: '🍇', color: '#8e5bd6' },
  { id: 'kindness', name: 'Kindness', emoji: '🍑', color: '#ffa58a' },
  { id: 'goodness', name: 'Goodness', emoji: '🍎', color: '#e8383c' },
  { id: 'faithfulness', name: 'Faithfulness', emoji: '🍊', color: '#ff9b2f' },
  { id: 'gentleness', name: 'Gentleness', emoji: '🍒', color: '#c2185b' },
  { id: 'selfcontrol', name: 'Self-Control', emoji: '🍍', color: '#e6b422' }
];
var _treeCache = {};
function greatTreeSprite(stage) {
  if (_treeCache[stage]) return _treeCache[stage];
  var cv = newCanvas(48, 64), c = cv.getContext('2d');
  // drawn 48 wide x 64 tall; base sits on bottom 3 tiles
  R(c, 'rgba(0,0,0,0.2)', 6, 58, 36, 5);
  // roots & trunk
  R(c, '#6b4526', 19, 34, 10, 26); R(c, '#6b4526', 14, 55, 20, 4); R(c, '#6b4526', 11, 58, 6, 2); R(c, '#6b4526', 31, 58, 6, 2);
  R(c, '#8a5a35', 21, 34, 3, 24);
  // branches
  var bc = stage === 0 ? '#7d6a5a' : '#6b4526';
  R(c, bc, 12, 26, 12, 3); R(c, bc, 26, 22, 12, 3); R(c, bc, 10, 18, 3, 10); R(c, bc, 36, 14, 3, 10); R(c, bc, 22, 12, 4, 24);
  R(c, bc, 16, 16, 3, 10); R(c, bc, 30, 8, 3, 16);
  if (stage === 0) {
    R(c, bc, 6, 14, 6, 2); R(c, bc, 38, 10, 6, 2); R(c, bc, 20, 6, 3, 8);
  }
  if (stage >= 1) {
    var leaf = stage === 1 ? '#8fd16a' : '#3f9b3b', dark = stage === 1 ? '#6cb84a' : '#2f7a2e';
    var blobs = stage === 1 ? [[11, 16, 4], [37, 12, 4], [24, 9, 5], [17, 14, 3], [31, 8, 3]] :
      [[24, 18, 16], [12, 22, 10], [36, 20, 10], [24, 8, 10], [16, 12, 8], [33, 10, 8]];
    var i;
    for (i = 0; i < blobs.length; i++) disc(c, dark, blobs[i][0], blobs[i][1] + 1, blobs[i][2]);
    for (i = 0; i < blobs.length; i++) disc(c, leaf, blobs[i][0], blobs[i][1], blobs[i][2] - 1);
    if (stage >= 2) { disc(c, '#5cb84a', 18, 8, 4); disc(c, '#5cb84a', 30, 12, 3); disc(c, '#5cb84a', 12, 18, 3); }
    if (stage >= 3) {
      var spots = [[10, 18], [16, 10], [22, 5], [30, 7], [37, 15], [40, 24], [30, 25], [20, 24], [12, 28], [26, 15], [34, 30], [18, 32], [8, 24], [44, 20]];
      for (i = 0; i < spots.length; i++) {
        var fcol = FRUITS[i % 9].color;
        R(c, '#ffd1e8', spots[i][0] + 2, spots[i][1] - 2, 2, 2);
        R(c, fcol, spots[i][0], spots[i][1], 3, 3); R(c, 'rgba(255,255,255,0.7)', spots[i][0], spots[i][1], 1, 1);
      }
    }
  }
  _treeCache[stage] = cv; return cv;
}
function fruitBushSprite(fi) {
  var key = 'fb' + fi;
  if (_spriteCache[key]) return _spriteCache[key];
  var cv = newCanvas(16, 16), c = cv.getContext('2d');
  disc(c, '#2f7a2e', 8, 8, 6); disc(c, '#4fae46', 8, 7, 5);
  var col = FRUITS[fi].color;
  R(c, col, 4, 6, 3, 3); R(c, col, 9, 4, 3, 3); R(c, col, 8, 9, 3, 3);
  R(c, 'rgba(255,255,255,0.7)', 4, 6, 1, 1); R(c, 'rgba(255,255,255,0.7)', 9, 4, 1, 1);
  _spriteCache[key] = cv; return cv;
}
function gemSprite(t) {
  var cv = _spriteCache['gem'];
  if (!cv) {
    cv = newCanvas(16, 16); var c = cv.getContext('2d');
    R(c, '#7be3ff', 6, 4, 4, 1); R(c, '#4fc3f7', 5, 5, 6, 2); R(c, '#29a8e0', 6, 7, 4, 2); R(c, '#1b8ac2', 7, 9, 2, 2); R(c, '#ffffff', 6, 5, 1, 1);
    _spriteCache['gem'] = cv;
  }
  return cv;
}
function pouchSprite() {
  var cv = _spriteCache['pouch'];
  if (!cv) {
    cv = newCanvas(16, 16); var c = cv.getContext('2d');
    R(c, 'rgba(0,0,0,0.2)', 4, 13, 8, 2);
    disc(c, '#8a5a2c', 8, 10, 4); R(c, '#8a5a2c', 6, 5, 4, 3); R(c, '#e8c060', 6, 6, 4, 1); R(c, '#ffd84a', 9, 9, 2, 2);
    _spriteCache['pouch'] = cv;
  }
  return cv;
}
