// ===== art2.js — interiors, seaside, mountain & cave tiles, new creatures and items =====
(function () {
  var add = { FLOOR: 50, TILEF: 51, IWALL: 52, IWALLF: 53, IWIN: 54, COUNTER: 55, SHELF: 56, BOOKS: 57, TABLE: 58, CHAIR: 59, IBED: 60, RUG: 61, MAT: 62, OVEN: 63, BARREL: 64, FIRE: 65,
    POT: 66, CLOCKW: 67, CRATE: 68, STAIRS: 69, DESK: 70, BOARD: 71, FEAST: 72, DOCK: 73, PALM: 74, CLIFF: 75, SNOW: 76, CAVE: 77, WHEAT: 78, PUMPKIN: 79, DEEP: 80, BOAT: 81,
    LHWALL: 82, LANTERN: 83, CRYST: 84, CAVEF: 85, CAVEW: 86, CDOOR: 87, HIVE: 88, WELL: 89, STALL: 90, FALLS: 91, SPINE: 92, SOIL: 93, ICE: 94, SNOWDRIFT: 95, LOGPILE: 96, NETS: 97, TIDE: 98, CHEST: 99 };
  for (var k in add) T[k] = add[k];
  var solid = ['IWALL', 'IWALLF', 'IWIN', 'COUNTER', 'SHELF', 'BOOKS', 'TABLE', 'IBED', 'OVEN', 'BARREL', 'FIRE', 'POT', 'CLOCKW', 'CRATE', 'DESK', 'BOARD', 'FEAST', 'PALM', 'CLIFF', 'CAVE',
    'PUMPKIN', 'DEEP', 'BOAT', 'LHWALL', 'LANTERN', 'CRYST', 'CAVEW', 'CDOOR', 'HIVE', 'WELL', 'STALL', 'FALLS', 'SPINE', 'SNOWDRIFT', 'LOGPILE', 'TIDE', 'CHEST'];
  for (var i = 0; i < solid.length; i++) SOLID[T[solid[i]]] = true;
})();

function woodFloor(c, x, y, tx, ty) {
  R(c, '#c8955a', x, y, 16, 16);
  for (var i = 0; i < 4; i++) R(c, '#b07d45', x, y + i * 4 + 3, 16, 1);
  R(c, '#b07d45', x + ((ty % 2) ? 5 : 11), y, 1, 16);
  R(c, '#d6a56a', x + Math.floor(h2(tx, ty) * 12), y + 1 + Math.floor(h2(ty, tx) * 3) * 4, 3, 1);
}
function tileFloor(c, x, y, tx, ty) { R(c, ((tx + ty) % 2) ? '#e9e2d0' : '#cfc6b0', x, y, 16, 16); R(c, 'rgba(0,0,0,0.06)', x, y + 15, 16, 1); }
function wallFace(c, x, y, at, tx, ty) {
  var wp = (at && at(tx, ty, 'wallpaper')) || '#efdcb4';
  R(c, wp, x, y, 16, 16);
  R(c, 'rgba(255,255,255,0.25)', x + 3, y, 2, 11); R(c, 'rgba(255,255,255,0.25)', x + 11, y, 2, 11);
  R(c, '#8a5a35', x, y + 11, 16, 5); R(c, '#6e4428', x, y + 11, 16, 1); R(c, 'rgba(0,0,0,0.25)', x, y + 15, 16, 1);
}
function caveFloor(c, x, y, tx, ty) {
  R(c, '#5a5266', x, y, 16, 16);
  for (var i = 0; i < 4; i++) R(c, '#4a4356', x + Math.floor(h2(tx + i, ty) * 14), y + Math.floor(h2(ty + i, tx) * 14), 2, 1);
}
function snowBase(c, x, y, tx, ty) {
  R(c, '#eef4fb', x, y, 16, 16);
  for (var i = 0; i < 3; i++) R(c, '#d6e4f2', x + Math.floor(h2(tx + i * 3, ty) * 14), y + Math.floor(h2(ty, tx + i) * 14), 2, 1);
}
function drawTile2(c, id, x, y, tx, ty, at) {
  var i, r = h2(tx, ty);
  switch (id) {
    case T.FLOOR: woodFloor(c, x, y, tx, ty); break;
    case T.TILEF: tileFloor(c, x, y, tx, ty); break;
    case T.MAT: woodFloor(c, x, y, tx, ty); R(c, '#2a2222', x, y + 12, 16, 4); R(c, '#b83a3a', x + 2, y + 2, 12, 12); R(c, '#e8c060', x + 4, y + 4, 8, 8); R(c, '#b83a3a', x + 6, y + 6, 4, 4); break;
    case T.IWALL: R(c, '#5a3a22', x, y, 16, 16); R(c, '#6e4a2c', x, y, 16, 2); R(c, '#4a2e1a', x, y + 14, 16, 2); break;
    case T.IWALLF: wallFace(c, x, y, at, tx, ty); break;
    case T.IWIN: wallFace(c, x, y, at, tx, ty); R(c, '#6e4428', x + 3, y + 1, 10, 9); R(c, '#9ad4f5', x + 4, y + 2, 8, 7); R(c, '#6e4428', x + 7, y + 2, 2, 7); R(c, '#d6eefc', x + 4, y + 2, 2, 2); break;
    case T.CLOCKW: wallFace(c, x, y, at, tx, ty); disc(c, '#5e3a1e', x + 8, y + 5, 5); disc(c, '#fffdf5', x + 8, y + 5, 4); R(c, '#333', x + 8, y + 2, 1, 4); R(c, '#e04848', x + 8, y + 5, 3, 1); break;
    case T.FIRE: wallFace(c, x, y, at, tx, ty); R(c, '#7d7d86', x + 1, y + 2, 14, 14); R(c, '#2a2222', x + 3, y + 6, 10, 10); R(c, '#ff9b2f', x + 5, y + 10, 6, 5); R(c, '#ffd93b', x + 6, y + 12, 4, 3); R(c, '#a3a3ad', x, y + 1, 16, 2); break;
    case T.BOARD: wallFace(c, x, y, at, tx, ty); R(c, '#8a5a2c', x, y + 1, 16, 10); R(c, '#2f5a3a', x + 1, y + 2, 14, 8); R(c, '#e8f0e8', x + 3, y + 4, 5, 1); R(c, '#e8f0e8', x + 3, y + 6, 8, 1); break;
    case T.COUNTER: woodFloor(c, x, y, tx, ty); R(c, '#7a4d26', x, y + 3, 16, 13); R(c, '#a8703c', x, y + 2, 16, 4); R(c, '#c08850', x, y + 2, 16, 1); R(c, 'rgba(0,0,0,0.2)', x, y + 14, 16, 2); break;
    case T.SHELF: woodFloor(c, x, y, tx, ty); R(c, '#6e4428', x + 1, y, 14, 15); R(c, '#9a6a3a', x + 2, y + 1, 12, 13); R(c, '#6e4428', x + 2, y + 5, 12, 1); R(c, '#6e4428', x + 2, y + 10, 12, 1);
      R(c, '#e8b04a', x + 3, y + 2, 3, 3); R(c, '#e04848', x + 7, y + 2, 3, 3); R(c, '#f5f5f5', x + 4, y + 7, 4, 3); R(c, '#3cb371', x + 9, y + 7, 3, 3); R(c, '#d08a4a', x + 3, y + 11, 8, 2); break;
    case T.BOOKS: woodFloor(c, x, y, tx, ty); R(c, '#5e3a1e', x + 1, y, 14, 15); for (i = 0; i < 3; i++) { var by = y + 1 + i * 5; R(c, '#3a2412', x + 2, by + 4, 12, 1);
      for (var b = 0; b < 5; b++) R(c, ['#c0392b', '#2c6fbb', '#27ae60', '#f39c12', '#8e44ad'][(b + i + tx) % 5], x + 2 + b * 2 + (b > 2 ? 1 : 0), by + (b % 2), 2, 4 - (b % 2)); } break;
    case T.TABLE: woodFloor(c, x, y, tx, ty); R(c, 'rgba(0,0,0,0.18)', x + 2, y + 12, 12, 3); R(c, '#8a5a2c', x + 1, y + 3, 14, 9); R(c, '#b07a40', x + 1, y + 3, 14, 2); R(c, '#6e4428', x + 2, y + 11, 2, 4); R(c, '#6e4428', x + 12, y + 11, 2, 4);
      if (r > 0.5) { R(c, '#ffffff', x + 4, y + 5, 4, 3); R(c, '#d08a4a', x + 5, y + 5, 2, 2); } break;
    case T.CHAIR: woodFloor(c, x, y, tx, ty); R(c, '#7a4d26', x + 4, y + 4, 8, 3); R(c, '#9a6236', x + 4, y + 7, 8, 5); R(c, '#6e4428', x + 4, y + 12, 2, 3); R(c, '#6e4428', x + 10, y + 12, 2, 3); break;
    case T.IBED: woodFloor(c, x, y, tx, ty); R(c, '#6e4428', x + 1, y, 14, 16); R(c, '#f5f5f5', x + 2, y + 1, 12, 4); R(c, '#4f7fd0', x + 2, y + 5, 12, 10); R(c, '#6f9ae0', x + 2, y + 5, 12, 2); break;
    case T.RUG: (at && at(tx, ty, 'wallpaper') && LV && LV.floor === T.TILEF ? tileFloor : woodFloor)(c, x, y, tx, ty); R(c, '#b83a3a', x, y + 1, 16, 14); R(c, '#e8c060', x, y + 3, 16, 1); R(c, '#e8c060', x, y + 12, 16, 1); R(c, '#7a2a6a', x + 6, y + 6, 4, 4); break;
    case T.OVEN: tileFloor(c, x, y, tx, ty); R(c, '#7d6a5a', x + 1, y, 14, 15); R(c, '#5a4a3a', x + 1, y, 14, 3); R(c, '#2a2222', x + 3, y + 6, 10, 7); R(c, '#ff9b2f', x + 4, y + 10, 8, 3); R(c, '#a3a3ad', x + 3, y + 5, 10, 1); break;
    case T.BARREL: woodFloor(c, x, y, tx, ty); R(c, 'rgba(0,0,0,0.18)', x + 3, y + 13, 10, 3); R(c, '#8a5a2c', x + 3, y + 2, 10, 12); R(c, '#6e4428', x + 3, y + 4, 10, 1); R(c, '#6e4428', x + 3, y + 11, 10, 1); R(c, '#a8703c', x + 5, y + 2, 2, 12); break;
    case T.CRATE: woodFloor(c, x, y, tx, ty); R(c, '#a8703c', x + 2, y + 2, 12, 12); R(c, '#7a4d26', x + 2, y + 2, 12, 1); R(c, '#7a4d26', x + 2, y + 13, 12, 1); R(c, '#7a4d26', x + 2, y + 7, 12, 1); R(c, '#7a4d26', x + 7, y + 2, 1, 12); break;
    case T.POT: (LV && LV.floor === T.TILEF ? tileFloor : woodFloor)(c, x, y, tx, ty); R(c, '#b0552a', x + 5, y + 10, 6, 5); disc(c, '#3f9b3b', x + 8, y + 7, 4); disc(c, '#5cb84a', x + 7, y + 6, 2); break;
    case T.STAIRS: for (i = 0; i < 4; i++) { R(c, i % 2 ? '#a8a29a' : '#c8c2b8', x, y + i * 4, 16, 4); R(c, '#8a847c', x, y + i * 4 + 3, 16, 1); } break;
    case T.DESK: woodFloor(c, x, y, tx, ty); R(c, '#9a6a3a', x + 2, y + 4, 12, 7); R(c, '#b07a40', x + 2, y + 4, 12, 2); R(c, '#6e4428', x + 3, y + 11, 2, 4); R(c, '#6e4428', x + 11, y + 11, 2, 4); R(c, '#ffffff', x + 5, y + 6, 4, 3); break;
    case T.FEAST: woodFloor(c, x, y, tx, ty); R(c, '#7a4d26', x, y + 2, 16, 12); R(c, '#f3ead4', x, y + 3, 16, 9); R(c, '#d8c9a8', x, y + 10, 16, 2); break;
    case T.DOCK: R(c, '#4aa6e0', x, y, 16, 16); R(c, '#b98a52', x, y, 16, 16); for (i = 0; i < 4; i++) R(c, '#94683a', x, y + i * 4 + 3, 16, 1); R(c, '#7a5230', x + 1, y + 1, 1, 1); R(c, '#7a5230', x + 14, y + 9, 1, 1); break;
    case T.NETS: R(c, '#b98a52', x, y, 16, 16); for (i = 0; i < 4; i++) R(c, '#94683a', x, y + i * 4 + 3, 16, 1); R(c, '#4a7a6a', x + 2, y + 3, 11, 9); for (i = 0; i < 4; i++) { R(c, '#2f5a4a', x + 2, y + 4 + i * 2, 11, 1); R(c, '#2f5a4a', x + 3 + i * 3, y + 3, 1, 9); } break;
    case T.DEEP: case T.TIDE: R(c, '#2f7fc4', x, y, 16, 16); R(c, '#4a9ad8', x + Math.floor(r * 8), y + 5, 6, 1); R(c, '#4a9ad8', x + 4 + Math.floor(h2(ty, tx) * 6), y + 12, 5, 1);
      if (id === T.TIDE) { disc(c, '#7d7d86', x + 8, y + 9, 5); R(c, '#a3a3ad', x + 6, y + 6, 3, 2); R(c, '#ff6b5a', x + 9, y + 10, 2, 2); } break;
    case T.BOAT: R(c, '#2f7fc4', x, y, 16, 16); R(c, '#8a4a22', x + 1, y + 6, 14, 7); R(c, '#b06a32', x + 1, y + 6, 14, 2); R(c, '#e8e8e8', x + 7, y, 1, 7); R(c, '#ffffff', x + 8, y + 1, 5, 5); R(c, '#e04848', x + 3, y + 10, 10, 1); break;
    case T.PALM: R(c, '#f0dca0', x, y, 16, 16); R(c, 'rgba(0,0,0,0.15)', x + 4, y + 13, 9, 3); R(c, '#9a6a3a', x + 7, y + 6, 2, 9); R(c, '#7a5230', x + 7, y + 9, 2, 1); R(c, '#7a5230', x + 7, y + 12, 2, 1);
      R(c, '#3f9b3b', x + 2, y + 3, 6, 2); R(c, '#3f9b3b', x + 9, y + 3, 6, 2); R(c, '#3f9b3b', x + 1, y + 5, 3, 2); R(c, '#3f9b3b', x + 12, y + 5, 3, 2); R(c, '#5cb84a', x + 5, y + 1, 6, 3); R(c, '#8a5a2c', x + 7, y + 5, 3, 2); break;
    case T.CLIFF: R(c, '#8a7058', x, y, 16, 16); R(c, '#a08468', x, y, 16, 4); R(c, '#6e5640', x + Math.floor(r * 10), y + 6, 5, 1); R(c, '#6e5640', x + 2, y + 11, 6, 1); R(c, '#6e5640', x + 10, y + 13, 4, 1);
      if (at && !at(tx, ty - 1, 'cliff')) { R(c, '#7fc650', x, y, 16, 2); } break;
    case T.SNOW: snowBase(c, x, y, tx, ty); break;
    case T.ICE: R(c, '#bfe2f5', x, y, 16, 16); R(c, '#e6f6ff', x + 2, y + 3, 6, 1); R(c, '#e6f6ff', x + 8, y + 10, 5, 1); break;
    case T.SNOWDRIFT: snowBase(c, x, y, tx, ty); disc(c, '#d6e4f2', x + 8, y + 10, 7); disc(c, '#ffffff', x + 8, y + 8, 6); R(c, '#eef4fb', x + 4, y + 5, 4, 2); break;
    case T.SPINE: snowBase(c, x, y, tx, ty); R(c, '#6b4526', x + 7, y + 12, 2, 4);
      for (i = 0; i < 12; i++) { var w = Math.floor((i % 4) * 1.5 + i * 0.5) + 1; R(c, i % 4 === 3 ? '#1f5f3a' : '#2b7a4a', x + 8 - w, y + 1 + i, w * 2, 1); if (i % 4 === 0) R(c, '#ffffff', x + 8 - w, y + 1 + i, w * 2, 1); } break;
    case T.CAVE: R(c, '#8a7058', x, y, 16, 16); R(c, '#a08468', x, y, 16, 3); R(c, '#2a2230', x + 2, y + 4, 12, 12); R(c, '#2a2230', x + 4, y + 2, 8, 3); R(c, '#4a4356', x + 3, y + 13, 10, 3); break;
    case T.CAVEF: caveFloor(c, x, y, tx, ty); break;
    case T.CAVEW: R(c, '#3a3446', x, y, 16, 16); R(c, '#4a4356', x + Math.floor(r * 9), y + 3, 6, 2); R(c, '#2a2432', x + 3, y + 10, 8, 2); if (at && !at(tx, ty + 1, 'cavewall')) R(c, '#2a2432', x, y + 13, 16, 3); break;
    case T.CRYST: caveFloor(c, x, y, tx, ty); R(c, '#5ad2ff', x + 4, y + 4, 3, 10); R(c, '#9ae8ff', x + 7, y + 2, 3, 12); R(c, '#5ad2ff', x + 10, y + 6, 3, 8); R(c, '#ffffff', x + 8, y + 3, 1, 4); break;
    case T.CDOOR: caveFloor(c, x, y, tx, ty); R(c, '#b98cff', x + 1, y, 14, 16); R(c, '#d9c2ff', x + 3, y + 2, 10, 12); R(c, '#8e5bd6', x + 7, y + 4, 2, 8); R(c, '#ffffff', x + 4, y + 3, 2, 3); break;
    case T.WHEAT: grassBase(c, x, y, tx, ty); for (i = 0; i < 5; i++) { var wx = 1 + i * 3; R(c, '#c9a24a', x + wx, y + 4 + (i % 2), 1, 11); R(c, '#e8c96a', x + wx - 1, y + 2 + (i % 2), 3, 4); } break;
    case T.SOIL: R(c, '#8a5a35', x, y, 16, 16); for (i = 0; i < 4; i++) R(c, '#6e4428', x, y + i * 4 + 2, 16, 1); R(c, '#4fae46', x + 3, y + 5, 2, 2); R(c, '#4fae46', x + 10, y + 9, 2, 2); break;
    case T.PUMPKIN: grassBase(c, x, y, tx, ty); disc(c, '#e8761c', x + 8, y + 10, 5); R(c, '#c8600c', x + 7, y + 6, 1, 9); R(c, '#c8600c', x + 4, y + 8, 1, 5); R(c, '#c8600c', x + 11, y + 8, 1, 5); R(c, '#3f8a34', x + 7, y + 3, 2, 3); break;
    case T.LHWALL: R(c, (ty % 2) ? '#f5f5f5' : '#d8433a', x, y, 16, 16); R(c, 'rgba(0,0,0,0.12)', x + 12, y, 4, 16); R(c, 'rgba(255,255,255,0.25)', x + 2, y, 2, 16); break;
    case T.LANTERN: R(c, '#b98a52', x, y, 16, 16); for (i = 0; i < 4; i++) R(c, '#94683a', x, y + i * 4 + 3, 16, 1);
      R(c, '#2e2e38', x + 7, y + 6, 2, 10); R(c, '#2e2e38', x + 4, y + 1, 8, 6); R(c, '#4a4a58', x + 5, y + 2, 6, 4); break;
    case T.HIVE: grassBase(c, x, y, tx, ty); R(c, '#e8b04a', x + 3, y + 4, 10, 11); R(c, '#c8902a', x + 3, y + 7, 10, 1); R(c, '#c8902a', x + 3, y + 10, 10, 1); R(c, '#7a5230', x + 2, y + 2, 12, 2); R(c, '#2a2222', x + 7, y + 12, 2, 2); break;
    case T.WELL: grassBase(c, x, y, tx, ty); disc(c, '#7d7d86', x + 8, y + 10, 6); disc(c, '#2f5a8a', x + 8, y + 10, 4); R(c, '#6e4428', x + 2, y + 1, 2, 10); R(c, '#6e4428', x + 12, y + 1, 2, 10); R(c, '#a5713e', x + 1, y, 14, 3); break;
    case T.STALL: R(c, '#ddd5c4', x, y, 16, 16); R(c, '#8a5a2c', x + 1, y + 8, 14, 7); R(c, (tx % 2) ? '#e04848' : '#ffffff', x, y + 1, 16, 5); R(c, '#e8c060', x + 3, y + 9, 3, 3); R(c, '#e04848', x + 8, y + 9, 3, 3); break;
    case T.FALLS: R(c, '#6cc0ee', x, y, 16, 16); for (i = 0; i < 4; i++) R(c, '#ffffff', x + i * 4 + Math.floor(r * 2), y, 1, 16); R(c, '#bfe6fb', x, y + 12, 16, 4); break;
    case T.LOGPILE: grassBase(c, x, y, tx, ty, at && at(tx, ty, 'dark') ? '#64a646' : null); for (i = 0; i < 3; i++) { disc(c, '#8a5a2c', x + 4 + i * 4, y + 11, 2); disc(c, '#c9a06a', x + 4 + i * 4, y + 11, 1); } disc(c, '#8a5a2c', x + 6, y + 7, 2); disc(c, '#8a5a2c', x + 10, y + 7, 2); break;
    case T.CHEST: R(c, '#f0dca0', x, y, 16, 16); R(c, 'rgba(0,0,0,0.18)', x + 2, y + 13, 12, 3); R(c, '#8a4a22', x + 2, y + 6, 12, 8); R(c, '#a8602e', x + 2, y + 3, 12, 4); R(c, '#e8c060', x + 2, y + 6, 12, 1); R(c, '#e8c060', x + 7, y + 6, 2, 4); R(c, '#e8c060', x + 2, y + 3, 1, 11); R(c, '#e8c060', x + 13, y + 3, 1, 11); break;
    default: R(c, '#f0f', x, y, 16, 16);
  }
}
// extend tileQuery for new auto-tiling checks
var _tq = tileQuery;
tileQuery = function (x, y, what) {
  if (what === 'cliff') return tget(x, y) === T.CLIFF || tget(x, y) === T.CAVE;
  if (what === 'cavewall') return tget(x, y) === T.CAVEW;
  return _tq(x, y, what);
};

// ---------- new creatures ----------
function simpleSprite(key, draw) { if (_spriteCache[key]) return _spriteCache[key]; var cv = newCanvas(16, 16); draw(cv.getContext('2d')); _spriteCache[key] = cv; return cv; }
function goatSprite(dir, frame, special) {
  return simpleSprite('goat' + dir + frame + (special ? 's' : ''), function (c) {
    var f = dir === 'left', lf = frame % 2;
    R(c, 'rgba(0,0,0,0.2)', 3, 13, 10, 2);
    R(c, '#4a3a2a', 4, 11, 1, 3 - lf); R(c, '#4a3a2a', 7, 11, 1, 2 + lf); R(c, '#4a3a2a', 9, 11, 1, 3 - lf); R(c, '#4a3a2a', 11, 11, 1, 2 + lf);
    R(c, special ? '#8a5a35' : '#f0eadc', 4, 6, 9, 6); R(c, special ? '#a5713e' : '#ffffff', 5, 6, 7, 2);
    var hx = f ? 1 : 11; R(c, special ? '#8a5a35' : '#f0eadc', hx, 4, 4, 5); R(c, '#222', hx + (f ? 1 : 2), 5, 1, 1); R(c, '#9a9a9a', hx + (f ? 2 : 1), 2, 1, 2); R(c, '#9a9a9a', hx + (f ? 0 : 3), 2, 1, 2);
    R(c, special ? '#a5713e' : '#e0dacc', hx + (f ? 0 : 3), 9, 1, 2);
    if (special) R(c, '#ff5fa2', 7, 5, 3, 1);
  });
}
function crabSprite(frame) {
  return simpleSprite('crab' + frame, function (c) {
    R(c, 'rgba(0,0,0,0.2)', 4, 12, 8, 2); R(c, '#e8503c', 4, 8, 8, 4); R(c, '#ff6b5a', 5, 8, 6, 1);
    R(c, '#e8503c', 2, 6 + frame % 2, 2, 2); R(c, '#e8503c', 12, 6 + (frame + 1) % 2, 2, 2); R(c, '#222', 6, 7, 1, 1); R(c, '#222', 9, 7, 1, 1);
    R(c, '#c83a2a', 4, 12, 1, 1); R(c, '#c83a2a', 6, 12, 1, 1); R(c, '#c83a2a', 9, 12, 1, 1); R(c, '#c83a2a', 11, 12, 1, 1);
  });
}
function pelicanSprite(frame, hurt) {
  return simpleSprite('peli' + frame + (hurt ? 'h' : ''), function (c) {
    R(c, 'rgba(0,0,0,0.2)', 3, 13, 10, 2); disc(c, '#f5f5f5', 7, 9, 4); R(c, '#d8d8d8', 4, 9, 4, 3);
    R(c, '#f5f5f5', 9, 3, 3, 6); R(c, '#222', 10, 4, 1, 1); R(c, '#f2a93b', 12, 4, 4, 2); R(c, '#e8903b', 12, 6, 3, 2);
    R(c, '#f2a93b', 6, 13, 1, 2); R(c, '#f2a93b', 8, 13, 1, 2);
    if (hurt) { R(c, '#ffffff', 3, 8, 3, 1); R(c, '#e04848', 4, 8, 1, 1); }
  });
}
function horseSprite(frame) {
  return simpleSprite('horse' + frame, function (c) {
    R(c, 'rgba(0,0,0,0.2)', 2, 13, 12, 2); R(c, '#8a5a35', 3, 6, 10, 5); R(c, '#a5713e', 4, 6, 8, 2);
    R(c, '#5e3a1e', 3, 11, 2, 3); R(c, '#5e3a1e', 11, 11, 2, 3); R(c, '#5e3a1e', 6, 11, 1, 3 - frame % 2); R(c, '#5e3a1e', 9, 11, 1, 2 + frame % 2);
    R(c, '#8a5a35', 11, 2, 4, 6); R(c, '#2a1a10', 11, 1, 2, 6); R(c, '#222', 13, 3, 1, 1); R(c, '#2a1a10', 1, 6, 2, 5);
  });
}
function dogSprite(frame) {
  return simpleSprite('dog' + frame, function (c) {
    R(c, 'rgba(0,0,0,0.2)', 3, 13, 10, 2); R(c, '#c9a06a', 4, 8, 8, 4); R(c, '#c9a06a', 10, 4, 5, 5); R(c, '#8a5a35', 10, 4, 2, 3); R(c, '#222', 13, 6, 1, 1); R(c, '#222', 14, 7, 1, 1);
    R(c, '#c9a06a', 4, 12, 1, 2); R(c, '#c9a06a', 11, 12, 1, 2); R(c, '#c9a06a', 2, frame % 2 ? 6 : 7, 2, 2);
  });
}
// pick-up items drawn on the ground
function itemSprite(kind) {
  return simpleSprite('item_' + kind, function (c) {
    R(c, 'rgba(0,0,0,0.18)', 4, 12, 8, 2);
    switch (kind) {
      case 'pouch': disc(c, '#8a5a2c', 8, 10, 4); R(c, '#8a5a2c', 6, 5, 4, 3); R(c, '#e8c060', 6, 6, 4, 1); R(c, '#ffd84a', 9, 9, 2, 2); break;
      case 'shell': R(c, '#ffc0cb', 4, 7, 8, 5); R(c, '#ffe0e6', 5, 6, 6, 2); R(c, '#e89aa8', 6, 7, 1, 5); R(c, '#e89aa8', 9, 7, 1, 5); break;
      case 'wood': R(c, '#8a5a2c', 2, 8, 12, 3); R(c, '#a5713e', 2, 6, 12, 2); disc(c, '#c9a06a', 3, 8, 1); break;
      case 'firewood': R(c, '#8a5a2c', 3, 9, 10, 2); R(c, '#7a4d26', 4, 6, 10, 2); R(c, '#a5713e', 2, 7, 10, 2); R(c, '#c0392b', 7, 5, 2, 7); break;
      case 'fish': R(c, '#7fb3d5', 3, 8, 8, 3); R(c, '#7fb3d5', 11, 7, 3, 5); R(c, '#222', 5, 8, 1, 1); break;
      case 'scarf': R(c, '#e04848', 3, 7, 10, 3); R(c, '#e04848', 10, 7, 3, 6); R(c, '#ffffff', 5, 8, 1, 1); R(c, '#ffffff', 8, 8, 1, 1); break;
      case 'bell': R(c, '#e8c060', 5, 5, 6, 6); R(c, '#c9a24a', 4, 10, 8, 2); R(c, '#8a6a2a', 7, 12, 2, 1); break;
      case 'flower': R(c, '#3f8a34', 7, 7, 1, 6); R(c, '#ff6b8a', 5, 4, 5, 4); R(c, '#ffd93b', 7, 5, 1, 2); break;
      default: disc(c, '#ffd93b', 8, 9, 4);
    }
  });
}
function lanternPostTop(lit, fi) {
  return simpleSprite('lpost' + (lit ? fi : 'x'), function (c) {
    R(c, '#2e2e38', 4, 1, 8, 6); R(c, lit ? FRUITS[fi].color : '#4a4a58', 5, 2, 6, 4);
    if (lit) { R(c, '#ffffff', 6, 3, 2, 1); }
  });
}
function basketSprite(fi) {
  return simpleSprite('basket' + fi, function (c) {
    R(c, '#a5713e', 3, 8, 10, 6); R(c, '#8a5a2c', 3, 10, 10, 1); R(c, '#8a5a2c', 3, 12, 10, 1); R(c, '#8a5a2c', 2, 7, 12, 2);
    var col = FRUITS[fi].color; disc(c, col, 6, 6, 2); disc(c, col, 10, 6, 2); disc(c, col, 8, 4, 2); R(c, 'rgba(255,255,255,0.6)', 7, 3, 1, 1);
  });
}
