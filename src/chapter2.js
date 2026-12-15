// ===== chapter2.js — Harbor Light: light the nine Fruit Lanterns so the lighthouse can shine =====
var VERSES2 = {
  love: { ref: '1 John 4:19', text: 'We love him, because he first loved us.', lesson: 'God loved us first, so we can love others first too, especially someone who feels left out.' },
  joy: { ref: 'Nehemiah 8:10', text: 'The joy of the LORD is your strength.', lesson: 'Real joy is not just a happy feeling. It is strength from God that stays with us even when things go wrong.' },
  peace: { ref: 'Romans 12:18', text: 'If it is possible, as much as it is up to you, be at peace with all men.', lesson: 'We can be peacemakers by listening to both sides and finding a way that is fair for everyone.' },
  patience: { ref: 'Isaiah 40:31', text: 'But those who wait for the LORD will renew their strength. They will mount up with wings like eagles.', lesson: 'Waiting is hard! But patient people find that good things come at the right time, like low tide.' },
  kindness: { ref: 'Luke 6:31', text: 'As you would like people to do to you, do exactly so to them.', lesson: 'Kindness means noticing when someone is in need and helping, the way we would want to be helped.' },
  goodness: { ref: 'Micah 6:8', text: 'He has shown you, O man, what is good. What does the LORD require of you, but to act justly, to love mercy, and to walk humbly with your God?', lesson: 'Goodness means doing the right thing, like telling the truth when you make a mistake.' },
  faithfulness: { ref: 'Luke 16:10', text: 'He who is faithful in a very little is faithful also in much.', lesson: 'When we keep our small promises, people learn they can trust us with big things.' },
  gentleness: { ref: 'Philippians 4:5', text: 'Let your gentleness be known to all men. The Lord is at hand.', lesson: 'Gentle hands and soft words help scared and hurting creatures feel safe.' },
  selfcontrol: { ref: 'Proverbs 16:32', text: 'One who is slow to anger is better than the mighty; one who rules his spirit, than he who takes a city.', lesson: 'Saying "no" to yourself when nobody is watching takes more strength than winning a battle!' }
};
var H2 = {
  posts: [[37, 45], [41, 45], [37, 47], [41, 47], [37, 49], [41, 49], [37, 51], [41, 51], [39, 53]],
  light: { x: 73, y: 22 }, shells: [[5, 43], [63, 38], [45, 42]],
  ferryWest: { x: 26, y: 49, stand: { x: 27, y: 49 } }, ferryIsland: { x: 58, y: 52, stand: { x: 59, y: 52 } }
};
function seaY(x) { return 44 + Math.round(1.2 * Math.sin(x * 0.23)); }
function seaX(y) { return 70 + Math.round(1.2 * Math.sin(y * 0.3)); }
function c2Lit() { return chPlacedCount(2); }

function buildHarbor() {
  newMap(80, 56);
  _seed = 909;
  var x, y;
  for (y = 0; y < MAP_H; y++) for (x = 0; x < MAP_W; x++) { var r = srand(); tset(x, y, r < 0.09 ? T.GRASS2 : (r < 0.12 ? T.FLOWER : T.GRASS)); }
  // sea & beach
  for (y = 0; y < MAP_H; y++) for (x = 0; x < MAP_W; x++) {
    var d = Math.max(y - seaY(x), x - seaX(y));
    if (d >= 2) tset(x, y, T.DEEP); else if (d >= 0) tset(x, y, T.WATER); else if (d >= -2) tset(x, y, srand() < 0.06 ? T.PALM : T.SAND);
  }
  // lighthouse point
  blob(74, 27, 4.6, 5.4, T.GRASS, T.SAND, 1.7);
  house(72, 22, 3, 0, { lighthouse: true, wallRows: 4, name: 'Lighthouse', to: 'h_light' }); // door (73,27)
  hline(66, 73, 29, T.PATH); vline(73, 28, 29, T.PATH);
  tset(76, 25, T.ROCK); tset(70, 32, T.ROCK); tset(77, 31, T.ROCK);
  // borders
  for (x = 0; x < MAP_W; x++) { if (tget(x, 0) <= T.FLOWER) tset(x, 0, T.TREE); if (tget(x, 1) <= T.FLOWER) tset(x, 1, T.TREE); }
  for (y = 0; y < MAP_H; y++) { if (tget(0, y) <= T.FLOWER || tget(0, y) === T.SAND) tset(0, y, T.TREE); if (tget(1, y) <= T.FLOWER || tget(1, y) === T.SAND) tset(1, y, T.TREE); }
  // river with bridge
  for (y = 0; y < 44; y++) { hline(14, 16, y, T.WATER); if (y % 4 === 0) tset(17, y, T.REEDS); }
  // scattered trees in the west and north
  scatter(2, 2, 13, 26, 0.18, [T.TREE, T.TREE, T.BUSH], [T.GRASS, T.GRASS2, T.FLOWER]);
  scatter(18, 2, 40, 9, 0.12, [T.TREE, T.BUSH], [T.GRASS, T.GRASS2, T.FLOWER]);
  scatter(60, 12, 68, 22, 0.12, [T.TREE, T.BUSH], [T.GRASS, T.GRASS2, T.FLOWER]);
  // main roads
  hline(2, 69, 30, T.PATH); hline(14, 16, 30, T.BRIDGE);
  vline(39, 8, 41, T.PATH); hline(39, 59, 8, T.PATH); vline(59, 7, 8, T.PATH);
  vline(10, 11, 29, T.PATH); hline(8, 10, 11, T.PATH);
  // town square
  rect(31, 23, 47, 35, T.PLAZA); tset(39, 29, T.FOUNTAIN);
  tset(31, 23, T.LAMP); tset(47, 23, T.LAMP); tset(31, 35, T.LAMP); tset(47, 35, T.LAMP);
  sign(36, 24, 'Harbor Square. Lantern Pier is to the south. The lighthouse is east.');
  sign(35, 34, 'practice');
  // buildings
  house(31, 19, 6, 1, { name: 'General Store', to: 'h_store' });   // door (34,22)
  house(42, 19, 5, 0, { name: 'Bakery', to: 'h_bakery' });          // door (44,22)
  house(23, 11, 7, 3, { name: 'Schoolhouse', to: 'h_school' });     // door (26,14)
  vline(26, 15, 23, T.PATH); hline(26, 31, 23, T.PATH);
  house(48, 11, 6, 4, { name: 'The Anchor Inn', to: 'h_inn' });     // door (51,14)
  vline(51, 15, 23, T.PATH); hline(47, 51, 23, T.PATH);
  house(18, 25, 5, 2, { name: 'Penny', to: 'h_penny' });           // door (20,28)
  vline(20, 29, 29, T.PATH);
  house(55, 23, 5, 5, { name: 'Nora', to: 'h_nora' });              // door (57,26)
  vline(57, 27, 29, T.PATH);
  house(48, 37, 5, 1, { name: 'Fish Market', to: 'h_fish' });       // door (50,40)
  vline(50, 41, 41, T.PATH); vline(47, 36, 41, T.PATH); hline(47, 50, 41, T.PATH);
  house(23, 37, 6, 3, { name: 'Shipwright', to: 'h_ship' });        // door (26,40)
  vline(26, 41, 41, T.PATH); hline(26, 39, 41, T.PATH);
  house(5, 7, 6, 3, { name: 'Old Mill', to: 'h_mill' });            // door (8,10)
  tset(4, 9, T.LOGPILE); tset(12, 9, T.LOGPILE); tset(11, 8, T.ROCK);
  // farm
  house(56, 3, 6, 0, { name: 'Farmhouse', to: 'h_farm' });          // door (59,6)
  for (y = 3; y <= 8; y++) for (x = 42; x <= 52; x++) if (y !== 8) tset(x, y, T.WHEAT);
  hline(62, 69, 1, T.FENCE); hline(62, 69, 10, T.FENCE); vline(62, 1, 10, T.FENCE); vline(69, 1, 10, T.FENCE);
  rect(63, 2, 68, 9, T.GRASS); tset(62, 7, T.GRASS); hline(60, 62, 7, T.PATH);
  tset(55, 9, T.WELL);
  // docks & lantern pier
  rect(37, 42, 41, 53, T.DOCK);
  for (var i = 0; i < H2.posts.length; i++) tset(H2.posts[i][0], H2.posts[i][1], T.LANTERN);
  sign(36, 40, 'Lantern Pier. Nine lanterns wait for nine fruits.');
  rect(27, 42, 29, 49, T.DOCK); tset(H2.ferryWest.x, H2.ferryWest.y, T.BOAT); tset(30, 45, T.BOAT);
  rect(51, 42, 53, 49, T.DOCK); tset(50, 46, T.BOAT); tset(54, 48, T.BOAT); tset(52, 49, T.NETS); tset(51, 43, T.NETS);
  // tide pools: low tide reveals more beach
  for (x = 3; x <= 21; x++) {
    var sy = seaY(x);
    if (flag('c2_lowTide')) { tset(x, sy, T.SAND); tset(x, sy + 1, T.SAND); if (x % 4 === 1) tset(x, sy + 1, T.TIDE); tset(x, sy + 2, T.WATER); }
    else if (x % 4 === 1) tset(x, sy, T.TIDE);
  }
  sign(12, 39, 'Tide Pools. Look, but please do not touch the sea creatures!');
  // sandy cove
  blob(63, 39, 5, 3, T.SAND); tset(59, 37, T.ROCK); tset(67, 37, T.ROCK); tset(66, 42, T.SAND);
  // gull island
  blob(64, 52, 4.6, 2.4, T.SAND);
  tset(61, 51, T.PALM); tset(67, 53, T.PALM); tset(66, 51, T.CHEST);
  tset(59, 52, T.DOCK); tset(H2.ferryIsland.x, H2.ferryIsland.y, T.BOAT);
  // signs, decorations, nooks
  sign(68, 31, 'Lighthouse Point'); sign(12, 31, 'Old Mill: follow the path north.'); sign(40, 9, 'Cliffside Farm');
  rect(2, 2, 4, 4, T.GRASS); vline(4, 4, 6, T.GRASS); tset(5, 6, T.GRASS);
  tset(12, 20, T.GRASS); tset(13, 20, T.GRASS); tset(12, 21, T.GRASS);
  var deco = [[30, 27], [48, 27], [22, 22], [60, 28], [35, 16], [44, 15], [7, 20], [20, 34], [56, 33]];
  for (var k = 0; k < deco.length; k++) if (tget(deco[k][0], deco[k][1]) <= T.FLOWER) tset(deco[k][0], deco[k][1], k % 2 ? T.BUSH : T.ROCK);
}

function regionHarbor(x, y) {
  if (x >= 58 && y >= 48) return 'Gull Island';
  if (x >= 67 && y >= 20 && y <= 34) return 'Lighthouse Point';
  if (x >= 36 && x <= 42 && y >= 40) return 'Lantern Pier';
  if (x <= 22 && y >= 36) return 'Tide Pools';
  if (x >= 56 && y >= 34) return 'Sandy Cove';
  if (x >= 41 && y <= 10) return 'Cliffside Farm';
  if (x <= 13 && y <= 18) return 'Old Mill';
  if (y >= 36 && x >= 44 && x <= 55) return 'Fisher Docks';
  if (y >= 36 && x >= 22 && x <= 33) return 'Shipwright Docks';
  if (x >= 30 && x <= 48 && y >= 18 && y <= 36) return 'Harbor Square';
  return 'Harbor Light';
}

var L2 = {
  elias: { skin: 1, hair: 5, beard: true, shirtC: '#2c3e70', pants: '#2a2a3a', hat: 'cap' },
  nora: { skin: 2, hair: 1, hairStyle: 1, shirtC: '#ffb3c8', dress: true },
  gus: { skin: 0, hair: 4, beard: true, shirtC: '#e8e0c8', pants: '#3a4a6a', hat: 'beanie' },
  marla: { skin: 3, hair: 2, hairStyle: 3, shirtC: '#c0392b', pants: '#2a2a3a' },
  finn: { skin: 0, hair: 3, beard: true, shirtC: '#27ae60', pants: '#3a3a2a' },
  coral: { skin: 1, hair: 0, hairStyle: 1, glasses: true, shirtC: '#20b2aa', dress: true },
  penny: { skin: 2, hair: 0, hairStyle: 3, shirtC: '#8e7cc3', dress: true },
  pip: { skin: 2, hair: 0, shirtC: '#f2c94c' },
  rosa: { skin: 2, hair: 2, hairStyle: 3, shirtC: '#ffffff', apron: true, hat: 'chef', dress: true },
  hank: { skin: 0, hair: 3, shirtC: '#3d7be0', pants: '#5a4a3a', hat: 'straw' },
  theo: { skin: 1, hair: 0, shirtC: '#e04848' },
  hale: { skin: 3, hair: 4, hairStyle: 3, glasses: true, shirtC: '#5a8a5a', dress: true },
  wren: { skin: 0, hair: 1, hairStyle: 1, shirtC: '#9b59d0', apron: true, dress: true },
  jonas: { skin: 2, hair: 2, beard: true, shirtC: '#a5713e', pants: '#3a3a3a', apron: true },
  otto: { skin: 0, hair: 5, beard: true, shirtC: '#e8e0c8', pants: '#6b5a3a', hat: 'straw' },
  sam: { skin: 3, hair: 2, shirtC: '#3cb371', pants: '#3a5a9a' },
  salty: { skin: 1, hair: 5, beard: true, shirtC: '#2c3e70', pants: '#5a4a3a', hat: 'tophat' },
  marlin: { skin: 2, hair: 2, hairStyle: 2, beard: true, shirtC: '#20b2aa', apron: true }
};
function allLit2() { return c2Lit() >= 9; }

defineLevel({
  id: 'harbor', chapter: 2, name: 'Harbor Light', w: 80, h: 56, build: buildHarbor, region: regionHarbor,
  start: { x: 3, y: 30 }, arrive: { x: 3, y: 30 }, ambient: 'gulls', edgeColor: '#2f7fc4',
  mapLabels: [['Square', 39, 21.5], ['Pier', 39, 55], ['Tide Pools', 10, 47], ['Cove', 63, 35.5], ['Lighthouse', 74, 20.5], ['Farm', 47, 2.4], ['Mill', 8, 5], ['Gull Island', 64, 48.5]],
  npcs: [
    wagonNPC('abe2', 3, 29, null),
    { id: 'elias', name: 'Keeper Elias', x: 74, y: 28, dir: 'down', look: L2.elias, showIf: function () { return !allLit2() || flag('c2_lamp'); } },
    { id: 'nora', name: 'Nora', x: 59, y: 27, dir: 'down', look: L2.nora },
    { id: 'marla', name: 'Captain Marla', x: 52, y: 46, dir: 'down', look: L2.marla },
    { id: 'finn', name: 'Captain Finn', x: 29, y: 46, dir: 'down', look: L2.finn },
    { id: 'sam', name: 'Sam', x: 27, y: 44, dir: 'down', look: L2.sam },
    { id: 'coral', name: 'Dr. Coral', x: 11, y: 41, dir: 'down', look: L2.coral },
    { id: 'theo', name: 'Theo', x: 28, y: 15, dir: 'down', look: L2.theo },
    { id: 'hank', name: 'Farmer Hank', x: 61, y: 8, dir: 'down', look: L2.hank },
    { id: 'salty', name: 'Old Salty', x: 64, y: 51, dir: 'down', look: L2.salty }
  ],
  gems: [
    { x: 3, y: 3, fact: 'A lighthouse light can be seen by ships more than 20 miles away!' },
    { x: 12, y: 20, fact: 'Rivers always flow downhill, and many of them end at the sea.' },
    { x: 21, y: 8, fact: 'Seahorse dads carry the babies until they hatch!' },
    { x: 46, y: 3, fact: 'Bread is made from wheat that grows from tiny seeds.' },
    { x: 67, y: 3, fact: 'Goats have rectangle-shaped pupils in their eyes.' },
    { x: 77, y: 28, fact: 'Ocean waves are made mostly by the wind.' },
    { x: 66, y: 42, fact: 'Hermit crabs move into bigger shells as they grow.' },
    { x: 62, y: 53, fact: 'Coconuts can float across the ocean and grow on a new island.' },
    { x: 68, y: 52, fact: 'Sea stars can grow back a lost arm!' },
    { x: 10, y: seaY(10) + 1, fact: 'The moon\'s pull on the ocean makes the tides go in and out.' },
    { x: 34, y: 43, fact: 'Sand is made of tiny bits of rock and shell worn down by waves.' },
    { x: 60, y: 33, fact: 'Pelicans scoop up fish with the big stretchy pouch under their beak.' }
  ],
  items: [0, 1, 2].map(function (i) {
    return { id: 'shell' + i, x: H2.shells[i][0], y: H2.shells[i][1], spr: 'shell', avail: function () { return flag('c2_noraAsked') && !flag('c2_shell' + i) && !chHas(2, 'love'); },
      take: function () { setFlag('c2_shell' + i); Sound.gem(); var n = 0; for (var j = 0; j < 3; j++) if (flag('c2_shell' + j)) n++; return narrate('🐚 You found a pretty seashell! (' + n + ' of 3)' + (n === 3 ? ' Bring them to Nora!' : '')); } };
  }),
  spawn: function () {
    var out = [];
    out = out.concat(herd('goat', 4, { x0: 63, y0: 2, x1: 68, y1: 9 }));
    out = out.concat(herd('crab', 3, { x0: 4, y0: 40, x1: 20, y1: 42 }));
    out = out.concat(herd('crab', 2, { x0: 58, y0: 37, x1: 66, y1: 41 }));
    var p = makeCreature('pelican', 65, 39, null); p.hurt = true; p.still = true; p.onTalk = function () { return TALK.pelly(); }; out.push(p);
    out.push(makeCreature('dog', 60, 10, { x0: 57, y0: 9, x1: 61, y1: 11 }));
    return out;
  },
  extras: function (list, time) {
    for (var i = 0; i < H2.posts.length; i++) {
      var p = H2.posts[i], lit = chPlaced(2, FRUITS[i].id);
      list.push({ y: p[1] * TILE + 2, img: lanternPostTop(lit, i), x: p[0] * TILE, top: p[1] * TILE });
    }
  },
  overlay: function (vc, camX, camY, time, VW, VH) {
    if (!flag('c2_night')) return;
    vc.fillStyle = 'rgba(10,20,60,0.55)'; vc.fillRect(0, 0, VW, VH);
    for (var i = 0; i < H2.posts.length; i++) { var p = H2.posts[i]; vc.fillStyle = 'rgba(255,230,140,0.35)'; vc.beginPath(); vc.arc(p[0] * TILE + 8 - camX, p[1] * TILE + 4 - camY, 12, 0, Math.PI * 2); vc.fill(); }
    var lx = H2.light.x * TILE + 8 - camX, ly = H2.light.y * TILE + 4 - camY, a = time * 1.1;
    for (var k = 0; k < 2; k++) {
      var ang = a + k * Math.PI;
      vc.fillStyle = 'rgba(255,240,160,0.33)'; vc.beginPath(); vc.moveTo(lx, ly);
      vc.lineTo(lx + Math.cos(ang - 0.18) * 600, ly + Math.sin(ang - 0.18) * 600); vc.lineTo(lx + Math.cos(ang + 0.18) * 600, ly + Math.sin(ang + 0.18) * 600); vc.closePath(); vc.fill();
    }
    vc.fillStyle = '#fff6b0'; vc.beginPath(); vc.arc(lx, ly, 6, 0, Math.PI * 2); vc.fill();
    for (var b = 0; b < 3; b++) {
      var bx = ((time * 14 + b * 180) % 900) - 100 - camX + 200, by = (50 + b) * TILE - camY;
      vc.fillStyle = '#5a3a22'; vc.fillRect(bx, by + 6, 18, 6); vc.fillStyle = '#ffffff'; vc.fillRect(bx + 8, by - 6, 7, 10); vc.fillStyle = '#ffd93b'; vc.fillRect(bx + 3, by + 7, 2, 2);
    }
  },
  interactTile: function (x, y, t) {
    if (t === T.LANTERN) return lanternInteract(x, y).then(function () { return true; });
    if (t === T.BOAT && x === H2.ferryWest.x && y === H2.ferryWest.y) return ferry(true).then(function () { return true; });
    if (t === T.BOAT && x === H2.ferryIsland.x && y === H2.ferryIsland.y) return ferry(false).then(function () { return true; });
    if (t === T.CHEST) return narrate(chHas(2, 'selfcontrol') ? 'The Festival Treasure chest. Salty will open it at the Harbor Festival!' : 'A treasure chest with a sign: "DO NOT OPEN until the Harbor Festival!"').then(function () { return true; });
    return Promise.resolve(false);
  },
  firstVisit: async function () {
    await narrate('Clip-clop... Abe\'s wagon rolls into the seaside town of Harbor Light. Seagulls call. Waves splash.');
    await narrate('Far to the east, a tall striped lighthouse stands on the point. Its great lamp is dark.');
    await narrate('Find Keeper Elias at Lighthouse Point. Follow the road east!');
  }
});

async function ferry(toIsland) {
  if (!flag('c2_boatDone')) { await narrate('A little sailboat. It isn\'t finished yet. Maybe Jonas the shipwright can help.'); return; }
  var c = await ask(null, toIsland ? '⛵ Sail Sam\'s boat to Gull Island?' : '⛵ Sail back to the harbor?', ['Yes, let\'s sail!', 'Not now']);
  if (c !== 0) return;
  hideDialog(); Sound.tap();
  var fade = $('fade'); fade.className = 'on'; await wait(300);
  if (toIsland) Game.teleport(H2.ferryIsland.stand.x, H2.ferryIsland.stand.y, 'right'); else Game.teleport(H2.ferryWest.stand.x, H2.ferryWest.stand.y, 'up');
  fade.className = ''; await wait(250);
  banner(toIsland ? 'Gull Island' : 'Shipwright Docks');
}

async function lanternInteract(x, y) {
  var idx = -1; for (var i = 0; i < H2.posts.length; i++) if (H2.posts[i][0] === x && H2.posts[i][1] === y) idx = i;
  var un = chUnplaced(2);
  if (un.length) {
    hideDialog(); Sound.bloom();
    for (var j = 0; j < un.length; j++) { prog(2).placed[FRUITS[un[j]].id] = true; Game.burst(H2.posts[un[j]][0], H2.posts[un[j]][1], FRUITS[un[j]].color); }
    saveGame(); updateHUD();
    await wait(800);
    await narrate('You lit the Lantern' + (un.length > 1 ? 's' : '') + ' of ' + un.map(function (k) { return FRUITS[k].name; }).join(', ') + '! 🏮');
    if (allLit2()) { await narrate('All nine lanterns are glowing! Hurry to the top of the lighthouse. Keeper Elias is waiting!'); }
    else await narrate(c2Lit() + ' of 9 lanterns are lit.');
    return;
  }
  var f = FRUITS[idx];
  await narrate(chPlaced(2, f.id) ? 'The Lantern of ' + f.name + ' ' + f.emoji + ' glows brightly.' : 'This lantern is waiting for the Lantern of ' + f.name + '.');
}

// ---------- Chapter 2 interiors ----------
defineInterior('h_light', { chapter: 2, name: 'Inside the Lighthouse', parent: 'harbor', door: { x: 73, y: 27 }, w: 9, h: 8, exitX: 4, wallpaper: '#dfe7ef', floor: T.TILEF,
  npcs: [{ id: 'elias2', name: 'Keeper Elias', x: 4, y: 3, dir: 'down', talk: 'elias', look: L2.elias, showIf: function () { return allLit2() && !flag('c2_lamp'); } }],
  furnish: function () { furn([[1, 2, T.STAIRS], [1, 3, T.STAIRS], [1, 4, T.STAIRS], [7, 2, T.STAIRS], [7, 3, T.STAIRS], [4, 2, T.LANTERN], [6, 6, T.BARREL], [2, 6, T.CRATE]]); },
  gems: [{ x: 7, y: 5, fact: 'Some lighthouses use special glass lenses that make a small flame look like a giant beam.' }],
  interactTile: function (x, y, t) { if (t === T.LANTERN) return narrate(flag('c2_end') ? 'The great lamp shines out over the sea.' : 'The great lamp of Harbor Light. It is dark... for now.').then(function () { return true; }); return Promise.resolve(false); } });
defineInterior('h_store', { chapter: 2, name: "Wren's General Store", parent: 'harbor', door: { x: 34, y: 22 }, wallpaper: '#d8ecf0',
  npcs: [{ id: 'wren', name: 'Wren the Storekeeper', x: 5, y: 2, dir: 'down', look: L2.wren }],
  furnish: function () { furn([[1, 3, 9, 3, T.COUNTER], [1, 2, 3, 2, T.SHELF], [7, 2, 9, 2, T.SHELF], [1, 6, T.BARREL], [9, 6, T.CRATE], [2, 6, T.CRATE], [4, 5, 6, 5, T.RUG]]); },
  gems: [{ x: 9, y: 5, fact: 'Long ago, people traded salt, shells, and beads instead of using coins.' }] });
defineInterior('h_bakery', { chapter: 2, name: "Rosa's Bakery", parent: 'harbor', door: { x: 44, y: 22 }, wallpaper: '#ffe1cc', floor: T.TILEF,
  npcs: [{ id: 'rosa', name: 'Rosa the Baker', x: 5, y: 2, dir: 'down', look: L2.rosa }],
  furnish: function () { furn([[1, 3, 9, 3, T.COUNTER], [2, 2, T.OVEN], [3, 2, T.OVEN], [7, 2, T.SHELF], [8, 2, T.SHELF], [2, 5, T.TABLE], [8, 5, T.TABLE], [1, 6, T.POT]]); } });
defineInterior('h_school', { chapter: 2, name: 'The Schoolhouse', parent: 'harbor', door: { x: 26, y: 14 }, w: 13, h: 9, wallpaper: '#f3eac8',
  npcs: [{ id: 'hale', name: 'Mrs. Hale', x: 6, y: 2, dir: 'down', look: L2.hale }],
  furnish: function () { furn([[4, 1, 8, 1, T.BOARD], [2, 4, T.DESK], [4, 4, T.DESK], [8, 4, T.DESK], [10, 4, T.DESK], [2, 6, T.DESK], [4, 6, T.DESK], [8, 6, T.DESK], [10, 6, T.DESK], [1, 2, T.BOOKS], [11, 2, T.BOOKS], [11, 7, T.POT]]); },
  interactTile: function (x, y, t) { if (t === T.BOARD) { return narrate('📋 The chalkboard is a Practice Board! Pick anything to practice.').then(function () { hideDialog(); return openPractice(); }).then(function () { return true; }); } return Promise.resolve(false); } });
defineInterior('h_inn', { chapter: 2, name: 'The Anchor Inn', parent: 'harbor', door: { x: 51, y: 14 }, w: 13, h: 9, wallpaper: '#d6e4ea',
  npcs: [{ id: 'marlin', name: 'Marlin the Innkeeper', x: 3, y: 2, dir: 'down', look: L2.marlin }],
  furnish: function () { furn([[1, 3, 5, 3, T.COUNTER], [1, 2, T.BARREL], [5, 2, T.SHELF], [8, 2, T.IBED], [10, 2, T.IBED], [7, 1, T.FIRE], [3, 6, T.TABLE], [9, 6, T.TABLE], [11, 7, T.POT]]); } });
defineInterior('h_penny', { chapter: 2, name: "Penny's Cottage", parent: 'harbor', door: { x: 20, y: 28 }, w: 9, h: 7, exitX: 4, wallpaper: '#e6dcf0',
  npcs: [{ id: 'penny', name: 'Mrs. Penny', x: 3, y: 3, dir: 'down', look: L2.penny }, { id: 'pip', name: 'Pip', x: 6, y: 4, dir: 'left', look: L2.pip }],
  furnish: function () { furn([[4, 1, T.FIRE], [7, 2, T.IBED], [1, 2, T.SHELF], [2, 4, T.TABLE], [1, 5, T.POT]]); } });
defineInterior('h_nora', { chapter: 2, name: "Nora's House", parent: 'harbor', door: { x: 57, y: 26 }, w: 9, h: 7, exitX: 4, wallpaper: '#ffe0ec',
  furnish: function () { furn([[2, 2, T.IBED], [6, 2, T.BOOKS], [7, 2, T.BOOKS], [4, 1, T.FIRE], [3, 4, 5, 4, T.RUG], [7, 5, T.POT]]); },
  spawn: function () { return [makeCreature('cat', 5, 4, { x0: 2, y0: 3, x1: 6, y1: 5 })]; },
  gems: [{ x: 1, y: 5, fact: 'Every snowflake, seashell, and person is one of a kind!' }] });
defineInterior('h_fish', { chapter: 2, name: 'The Fish Market', parent: 'harbor', door: { x: 50, y: 40 }, wallpaper: '#d0e6e0', floor: T.TILEF,
  npcs: [{ id: 'gus', name: 'Captain Gus', x: 5, y: 3, dir: 'down', look: L2.gus }],
  furnish: function () { furn([[1, 2, 3, 2, T.BARREL], [7, 2, T.CRATE], [8, 2, T.CRATE], [9, 2, T.BARREL], [2, 5, T.TABLE], [8, 5, T.TABLE], [1, 6, T.CRATE]]); } });
defineInterior('h_ship', { chapter: 2, name: "Jonas's Workshop", parent: 'harbor', door: { x: 26, y: 40 }, w: 11, h: 8, wallpaper: '#e0cfb0',
  npcs: [{ id: 'jonas', name: 'Jonas the Shipwright', x: 5, y: 3, dir: 'down', look: L2.jonas }],
  furnish: function () { furn([[1, 2, T.CRATE], [2, 2, T.CRATE], [8, 2, T.BARREL], [9, 2, T.BARREL], [3, 4, T.TABLE], [7, 4, T.TABLE], [1, 6, T.CRATE], [9, 6, T.CRATE]]); } });
defineInterior('h_mill', { chapter: 2, name: 'The Old Mill', parent: 'harbor', door: { x: 8, y: 10 }, wallpaper: '#e8dcc0',
  npcs: [{ id: 'otto', name: 'Otto the Miller', x: 5, y: 3, dir: 'down', look: L2.otto }],
  furnish: function () { furn([[1, 2, 3, 2, T.CRATE], [7, 2, 9, 2, T.BARREL], [2, 5, T.CRATE], [8, 5, T.CRATE], [9, 6, T.BARREL]]); },
  gems: [{ x: 1, y: 6, fact: 'Old mills used the power of moving water to grind wheat into flour.' }] });
defineInterior('h_farm', { chapter: 2, name: 'The Farmhouse', parent: 'harbor', door: { x: 59, y: 6 }, wallpaper: '#f0e0c0',
  furnish: function () { furn([[5, 1, T.FIRE], [4, 4, T.TABLE], [5, 4, T.TABLE], [3, 4, T.CHAIR], [6, 4, T.CHAIR], [1, 2, T.SHELF], [9, 2, T.IBED], [9, 6, T.BARREL]]); },
  spawn: function () { return [makeCreature('cat', 7, 5, { x0: 2, y0: 3, x1: 8, y1: 6 })]; } });

// ---------- quests ----------
function q2(id) { return chHas(2, id); }
CH_QUESTS[2] = [
  { fruit: 0, title: 'A Friend for Nora', status: function () { return q2('love') ? 'done' : (flag('c2_noraAsked') ? 'active' : 'new'); },
    hint: function () { if (!flag('c2_noraAsked')) return 'Say hello to Nora, near her purple house east of the square.'; var n = 0; for (var j = 0; j < 3; j++) if (flag('c2_shell' + j)) n++; return n < 3 ? 'Find 3 pretty seashells on the beaches (' + n + ' of 3). Try the tide pools, the cove, and near the pier.' : 'Bring the shells to Nora!'; } },
  { fruit: 1, title: 'A Sea Shanty', status: function () { return q2('joy') ? 'done' : 'new'; }, hint: function () { return 'Cheer up Captain Gus inside the Fish Market (by the east docks).'; } },
  { fruit: 2, title: 'The Dock Dispute', status: function () { return q2('peace') ? 'done' : (flag('c2_marla') || flag('c2_finn') ? 'active' : 'new'); },
    hint: function () { if (!flag('c2_marla')) return 'Listen to Captain Marla on the east docks.'; if (!flag('c2_finn')) return 'Now listen to Captain Finn on the west docks.'; return 'Talk to either captain to make a fair schedule.'; } },
  { fruit: 3, title: 'Waiting for Low Tide', status: function () { return q2('patience') ? 'done' : (flag('c2_coralAsked') ? 'active' : 'new'); },
    hint: function () { return flag('c2_coralAsked') ? 'Be patient! Help others, then return to Dr. Coral at the Tide Pools.' : 'Meet Dr. Coral at the Tide Pools (south-west beach).'; } },
  { fruit: 4, title: 'A Basket for the Pennys', status: function () { return q2('kindness') ? 'done' : (flag('c2_pennyAsked') ? 'active' : 'new'); },
    hint: function () { if (!flag('c2_pennyAsked')) return 'Visit Mrs. Penny in her cottage (west, by the river).'; var need = []; if (!flag('c2_bread')) need.push('bread from Rosa'); if (!flag('c2_fish')) need.push('fish from Gus'); if (!flag('c2_eggs')) need.push('eggs from Farmer Hank'); return need.length ? 'Gather ' + need.join(', ') + '.' : 'Bring everything to Mrs. Penny!'; } },
  { fruit: 5, title: 'The Broken Window', status: function () { return q2('goodness') ? 'done' : (flag('c2_theo') ? 'active' : 'new'); },
    hint: function () { if (!flag('c2_theo')) return 'Theo looks worried outside the Schoolhouse.'; if (!flag('c2_hale')) return 'Go inside the Schoolhouse with Theo to see Mrs. Hale.'; if (!flag('c2_wren')) return 'Help at Wren\'s General Store to earn money for the window.'; return 'Bring the money to Mrs. Hale.'; } },
  { fruit: 6, title: 'A Promise to Sam', status: function () { return q2('faithfulness') ? 'done' : (flag('c2_jonasAsked') ? 'active' : 'new'); },
    hint: function () { if (!flag('c2_jonasAsked')) return 'Visit Jonas in the Shipwright\'s workshop (west docks).'; if (!flag('c2_planks')) return 'Get planks from Otto at the Old Mill (north-west).'; if (!flag('c2_boatDone')) return 'Bring the planks to Jonas.'; return 'Tell Sam on the west docks his boat is ready!'; } },
  { fruit: 7, title: 'Pelly the Pelican', status: function () { return q2('gentleness') ? 'done' : (flag('c2_pelly') ? 'active' : 'new'); },
    hint: function () { if (!flag('c2_pelly')) return 'Someone needs help at Sandy Cove (south-east beach).'; if (!flag('c2_pellyFish')) return 'Ask Captain Gus at the Fish Market for a fish.'; return 'Bring the fish to Pelly at Sandy Cove.'; } },
  { fruit: 8, title: 'The Festival Treasure', status: function () { return q2('selfcontrol') ? 'done' : 'new'; }, hint: function () { return flag('c2_boatDone') ? 'Sail Sam\'s boat to Gull Island and meet Old Salty.' : 'Old Salty lives on Gull Island. You will need a boat!'; } }
];
CH_IND.elias = function () { if (flag('c2_end')) return null; if (!flag('c2_met')) return '!'; if (chUnplaced(2).length) return '!'; return allLit2() ? '!' : null; };
CH_IND.nora = function () { if (q2('love')) return null; if (!flag('c2_noraAsked')) return '!'; return (flag('c2_shell0') && flag('c2_shell1') && flag('c2_shell2')) ? '!' : '…'; };
CH_IND.gus = function () { if (flag('c2_pelly') && !flag('c2_pellyFish')) return '!'; if (flag('c2_pennyAsked') && !flag('c2_fish')) return '!'; return q2('joy') ? null : '!'; };
CH_IND.marla = function () { return q2('peace') ? null : '!'; };
CH_IND.finn = function () { return q2('peace') ? null : '!'; };
CH_IND.coral = function () { if (q2('patience')) return null; if (!flag('c2_coralAsked')) return '!'; return (S.playTime - (S.flags.c2_coralT || 0) >= 90) ? '!' : '…'; };
CH_IND.penny = function () { if (q2('kindness')) return null; if (!flag('c2_pennyAsked')) return '!'; return (flag('c2_bread') && flag('c2_fish') && flag('c2_eggs')) ? '!' : '…'; };
CH_IND.rosa = function () { return (flag('c2_pennyAsked') && !flag('c2_bread')) ? '!' : null; };
CH_IND.hank = function () { return (flag('c2_pennyAsked') && !flag('c2_eggs')) ? '!' : null; };
CH_IND.theo = function () { return q2('goodness') ? null : (!flag('c2_theo') ? '!' : null); };
CH_IND.hale = function () { if (q2('goodness')) return null; if (flag('c2_theo') && !flag('c2_hale')) return '!'; if (flag('c2_wren')) return '!'; return null; };
CH_IND.wren = function () { return (flag('c2_hale') && !flag('c2_wren')) ? '!' : null; };
CH_IND.sam = function () { if (q2('faithfulness')) return null; if (flag('c2_boatDone')) return '!'; return flag('c2_sam') ? null : '!'; };
CH_IND.jonas = function () { if (flag('c2_boatDone')) return null; if (!flag('c2_jonasAsked')) return '!'; return flag('c2_planks') ? '!' : '…'; };
CH_IND.otto = function () { return (flag('c2_jonasAsked') && !flag('c2_planks')) ? '!' : null; };
CH_IND.salty = function () { return q2('selfcontrol') ? null : '!'; };
CH_IND.pip = function () { return null; };

function readStory(st, who) {
  var qs = st.qs.map(function (q) { return wordMC('read', q[0], q[1], q[2].slice(), { say: q[0], hint: 'Look back at the story. The answer is in there!' }); });
  return challenge({ who: who, title: 'Story Time', questions: qs, need: qs.length, intro: '<div class="story"><h3>📖 ' + esc(st.title) + '</h3><p>' + esc(st.text) + '</p></div>', introBtn: 'I read it!', introSay: st.title + '. ' + st.text });
}
var PELICAN_STORY = { title: 'Caring for a Hurt Bird', text: 'When a bird is hurt, it feels scared. Move slowly and speak in a quiet voice. Never chase it or grab it. Give it food and water, and let it rest in a calm place. With gentle care and time, many birds heal and fly again!',
  qs: [['How should you move near a hurt bird?', 'slowly', ['fast', 'jumping', 'running']], ['What should you NOT do?', 'chase or grab it', ['give it water', 'speak quietly', 'let it rest']], ['What helps a bird heal?', 'gentle care and time', ['loud noises', 'lots of running', 'a big crowd']]] };

// ---------- talk scripts ----------
TALK.abe = async function (n) {
  var opts = ['Hopewell Valley'], ids = ['valley'];
  if (flag('ending')) { opts.push('Harbor Light'); ids.push('harbor'); }
  if (flag('c2_end')) { opts.push('Cedar Heights'); ids.push('cedar'); }
  if (opts.length === 1) { await say(n, 'Howdy! The roads are muddy right now. Come back after you help Grandma Ruth!'); return; }
  await say(n, 'Howdy, {name}! Abe\'s wagon, at your service. Where to?');
  var labels = opts.map(function (o, i) { return (ids[i] === LV.id ? '(here) ' : '') + o; }).concat(['Stay here']);
  var c = await ask(n, 'Where should we go?', labels);
  if (c >= ids.length || ids[c] === LV.id) { await say(n, 'Alright! I\'ll be right here when you need me.'); return; }
  hideDialog();
  var L = LEVELS[ids[c]], a = L.arrive || L.start;
  if (ids[c] === 'valley') a = { x: 55, y: 22 };
  await Game.goLevel(ids[c], a.x, a.y, 'right');
};

TALK.elias = async function (n) {
  if (flag('c2_end')) { await say(n, pick(['Look at that light shine, {name}! Ships come home safely every night now.', 'Jesus said, "You are the light of the world." You sure lit up Harbor Light!', 'Abe\'s wagon can take you up to Cedar Heights. They\'re getting ready for a great harvest festival!'])); return; }
  if (!flag('c2_met')) {
    await say(n, 'Ahoy there! You must be {name}. Grandma Ruth wrote to me all about you!');
    await say(n, 'I\'m Elias, keeper of the Harbor Light lighthouse. For a hundred years, its great lamp has guided ships safely home.');
    await say(n, 'But the lamp only shines when the nine Fruit Lanterns on Lantern Pier are lit. And one by one, they went dark.');
    await say(n, 'Each lantern is lit by a heart that shows one fruit of the Spirit: love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.');
    await say(n, 'Jesus said, "You are the light of the world." People in Harbor Light need help. When you help them, you will earn the lanterns.');
    await say(n, 'Light them on the pier south of the square. When all nine are glowing, meet me at the top of the lighthouse!');
    await say(n, 'Check your journal 📖 for who needs help. These quests are bigger than the ones in Hopewell, so take your time!');
    setFlag('c2_met'); return;
  }
  if (allLit2() && n.id === 'elias2') { await c2Ending(n); return; }
  if (chUnplaced(2).length) { await say(n, 'You have lanterns, {name}! Light them on Lantern Pier, south of the town square.'); return; }
  if (allLit2()) { await say(n, 'All nine are lit! Come up to the top of the lighthouse!'); return; }
  await say(n, c2Lit() + ' of 9 lanterns are lit. Keep shining, {name}!');
  await say(n, 'Here\'s a hint: ' + (function () { for (var i = 0; i < CH_QUESTS[2].length; i++) if (CH_QUESTS[2][i].status() !== 'done') return CH_QUESTS[2][i].hint(); return ''; })());
};

TALK.nora = async function (n) {
  if (q2('love')) { await say(n, pick(['Look, I\'m wearing our friendship bracelet!', 'Pip and Theo played tag with me today! I have so many friends now.', 'Thank you for being my first friend here, {name}.'])); return; }
  if (!flag('c2_noraAsked')) {
    await say(n, '...hi.');
    await narrate('Nora looks down at her shoes. She just moved to Harbor Light, and she hasn\'t made any friends yet.');
    var c = await ask('me', 'What should I say?', ['"Hi! Do you want to be friends?"', '"Bye!" and walk away']);
    if (c === 1) { await narrate('Hmm... Nora looks even lonelier. God loved us first, so we can love others first too. Let\'s try again.'); c = 0; }
    await say(n, 'Really? You want to be MY friend?');
    await say(n, 'I wanted to make friendship bracelets with seashells, but I couldn\'t find any pretty ones by myself.');
    await say(n, 'Will you help me find 3 pretty shells? I think there are some on the beaches.');
    setFlag('c2_noraAsked'); return;
  }
  if (!(flag('c2_shell0') && flag('c2_shell1') && flag('c2_shell2'))) { await say(n, 'Did you find the shells yet? Try the tide pools, Sandy Cove, and the beach by the pier!'); return; }
  await say(n, 'You found three! They\'re so pretty! Now let\'s make a pattern for the bracelets.');
  var r = await challenge({ title: 'Friendship Bracelet', skill: 'pattern', need: 4 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'One for you, and one for me. Now we\'re friends forever!');
  await narrate('Nora smiles the biggest smile. Being the first to love someone can change their whole day.');
  await giveFruit(2, 'love');
};

TALK.gus = async function (n) {
  if (flag('c2_pelly') && !flag('c2_pellyFish')) {
    await say(n, 'A hurt pelican at the cove? Poor thing! Take my freshest fish.');
    await say(n, 'Help me cut it into fair pieces so Pelly can eat it. Which piece is bigger?');
    var r0 = await challenge({ title: 'Fish Fractions', skill: 'fraccompare', need: 3 });
    if (!r0.done) { await say(n, LATER); return; }
    setFlag('c2_pellyFish'); await say(n, 'Here you go! Be gentle with that bird.'); return;
  }
  if (flag('c2_pennyAsked') && !flag('c2_fish')) {
    await say(n, 'For the Pennys? Of course! Help me count out a fair share.');
    var r1 = await challenge({ title: 'Packing Fish', skill: 'twostep', need: 2 });
    if (!r1.done) { await say(n, LATER); return; }
    setFlag('c2_fish'); await say(n, 'There. A good catch for a good family!'); return;
  }
  if (q2('joy')) { await say(n, pick(['Yo ho, heave ho! ♪ The crew sings while we work now!', 'Even on stormy days, the joy of the Lord is our strength!'])); await replay(n, 'Clap syllables', function () { return challenge({ title: 'Count the Beats', skill: 'syllable', need: 4 }); }); return; }
  await say(n, 'Arrr... Hello, little one. I\'m Captain Gus.');
  await say(n, 'A storm tore up all our nets last week. My crew is so glum, they stopped singing our sea shanties.');
  await say(n, 'A sea shanty is a sailor\'s song. The beats help everyone pull the ropes together!');
  var c = await ask(n, 'Will you help me write a new shanty?', ['Yes, let\'s sing!', 'Not now']);
  if (c === 1) { await say(n, LATER); return; }
  var r = await challenge({ title: 'Count the Beats', skill: 'syllable', need: 4, intro: 'Every line of a shanty needs the right number of beats. Clap each word and count its <b>syllables</b>!', introSay: 'Clap each word and count its syllables!' });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Good beats! Now the chorus needs rhymes.');
  var r2 = await challenge({ title: 'Shanty Rhymes', skill: 'rhyme', need: 3 });
  if (!r2.done) { await say(n, LATER); return; }
  await say(n, 'All together now, crew!');
  hideDialog(); var dur = Sound.song() || 4; Game.notes(n.x, n.y, dur); await wait(dur * 1000 + 300);
  await say(n, 'Ha ha! The nets are still torn, but our hearts are mended. The joy of the Lord is our strength!');
  await giveFruit(2, 'joy');
};

async function peaceScript2(n) {
  var marla = NPC_BY_ID.marla, finn = NPC_BY_ID.finn;
  if (q2('peace')) { await say(n, n.id === 'marla' ? 'Finn and I trade turns now. And sometimes we fish together!' : 'Turns out Marla makes great fish stew. Who knew?'); await replay(n, 'Schedules', function () { return mixChallenge({ title: 'Dock Schedule', skills: ['time', 'calendar'], need: 4 }); }); return; }
  if (n.id === 'marla' && !flag('c2_marla')) { await say(n, 'Hmph! Finn\'s crew keeps taking MY morning fishing time at the big dock!'); await say(n, 'Mornings are the best time to catch fish. It isn\'t fair!'); setFlag('c2_marla'); if (!flag('c2_finn')) { await narrate('Maybe you should hear what Captain Finn thinks, over on the west docks.'); return; } }
  else if (n.id === 'finn' && !flag('c2_finn')) { await say(n, 'Marla\'s crew never shares the dock! They\'re out there every single morning.'); setFlag('c2_finn'); if (!flag('c2_marla')) { await narrate('Maybe you should hear what Captain Marla thinks, over on the east docks.'); return; } }
  await narrate('Both captains want mornings at the dock. A peacemaker listens to both sides and finds what is fair.');
  var c = await ask('me', 'What should I do?', ['Help them make a fair schedule', 'Tell them to stop being silly']);
  if (c === 1) { await narrate('Hmm... that might make them both angry. Let\'s help them find a fair way instead.'); }
  await say(n, 'A schedule? That could work. Will you help us plan the days and times?');
  var r = await mixChallenge({ title: 'Dock Schedule', skills: ['time', 'calendar'], need: 4 });
  if (!r.done) { await say(n, LATER); return; }
  await say(marla, 'So I fish Monday, Wednesday, and Friday mornings...');
  await say(finn, '...and my crew gets Tuesday, Thursday, and Saturday. And on Sunday we all rest!');
  await say(marla, 'Finn... I\'m sorry I yelled.');
  await say(finn, 'Me too, Marla. Shake on it?');
  await narrate('The two captains shake hands. Peace on the docks at last!');
  await giveFruit(2, 'peace');
}
TALK.marla = peaceScript2; TALK.finn = peaceScript2;

TALK.coral = async function (n) {
  if (q2('patience')) { await say(n, 'My notebook is full of tide pool data, thanks to you!'); await replay(n, 'Measure & graph', function () { return mixChallenge({ title: 'Tide Pool Science', skills: ['measure', 'graph'], need: 4 }); }); return; }
  if (!flag('c2_coralAsked')) {
    await say(n, 'Oh, hello! I\'m Dr. Coral. I study the little creatures that live in the tide pools.');
    await say(n, 'But look: the tide is high right now. The tide pools are covered with water! We can\'t study them yet.');
    await say(n, 'The tide will go out, but it takes time. We have to be patient.');
    await say(n, 'Why don\'t you go help someone else in town, and come back later? Good things come to those who wait!');
    S.flags.c2_coralT = S.playTime; setFlag('c2_coralAsked'); return;
  }
  if (!flag('c2_lowTide') && S.playTime - (S.flags.c2_coralT || 0) < 90) {
    await say(n, pick(['Not yet! The water is still going out. Patience, {name}!', 'Waiting is hard, isn\'t it? Go explore a little and come back soon.', 'The tide moves slowly, like the hour hand on a clock. Try again in a little while!']));
    return;
  }
  if (!flag('c2_lowTide')) {
    await say(n, 'Look! The tide went out! Your patience paid off!');
    setFlag('c2_lowTide');
    for (var x = 3; x <= 21; x++) { var sy = seaY(x); Game.setTile(x, sy, T.SAND); Game.setTile(x, sy + 1, x % 4 === 1 ? T.TIDE : T.SAND); Game.setTile(x, sy + 2, T.WATER); }
    hideDialog(); Sound.bloom(); await wait(700);
    await say(n, 'Now we can measure the creatures. Grab a ruler!');
  }
  var r = await challenge({ title: 'Measure the Creatures', skill: 'measure', need: 3 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Great measuring! Now let\'s make a graph of everything we counted.');
  var r2 = await challenge({ title: 'Tide Pool Graph', skill: 'graph', need: 3 });
  if (!r2.done) { await say(n, LATER); return; }
  await say(n, 'Wonderful science! We waited for the right time, and look how much we learned.');
  await giveFruit(2, 'patience');
};

TALK.penny = async function (n) {
  if (q2('kindness')) { await say(n, 'Our pantry is full and our hearts are fuller. God bless you, dear!'); return; }
  if (!flag('c2_pennyAsked')) {
    await say(n, 'Oh, hello, dear. Come in, come in.');
    await say(n, 'Since my husband\'s fishing boat was damaged in the storm, things have been hard. Our pantry is almost empty.');
    await say(NPC_BY_ID.pip, 'My tummy is rumbling...');
    var c = await ask('me', 'What should I do?', ['"I\'ll help! I\'ll ask around town."', '"Oh. Bye!"']);
    if (c === 1) { await narrate('Hmm... how would you want to be treated if your pantry were empty? Let\'s help.'); }
    await say(n, 'You would do that for us? Thank you, dear.');
    await narrate('Maybe Rosa the baker, Captain Gus at the Fish Market, and Farmer Hank up on the farm could each share something.');
    setFlag('c2_pennyAsked'); return;
  }
  if (!(flag('c2_bread') && flag('c2_fish') && flag('c2_eggs'))) { await say(n, 'Bless your heart for trying, dear. Have you visited Rosa, Gus, and Farmer Hank?'); return; }
  await narrate('You bring in fresh bread, fish, and a basket of eggs.');
  await say(n, 'Oh my! All of this, for us? Let\'s put it away. Will you help me sort it?');
  var r = await challenge({ title: 'Fill the Pantry', skill: 'twostep', need: 3 });
  if (!r.done) { await say(n, LATER); return; }
  await say(NPC_BY_ID.pip, 'Yay! Thank you, thank you!');
  await say(n, 'You treated us just the way Jesus taught: the way you would want to be treated. Thank you.');
  await giveFruit(2, 'kindness');
};
TALK.pip = async function (n) { await say(n, q2('kindness') ? 'I had TWO eggs for breakfast! Thank you!' : pick(['Hi! I\'m Pip. Wanna see my rock collection? ...Maybe later.', 'Mama says things will get better.'])); };
TALK.rosa = async function (n) {
  if (flag('c2_pennyAsked') && !flag('c2_bread')) {
    await say(n, 'For Mrs. Penny and Pip? I\'d love to help! Help me count out loaves for the basket.');
    var r = await challenge({ title: 'Counting Loaves', skill: 'mult', need: 2 });
    if (!r.done) { await say(n, LATER); return; }
    setFlag('c2_bread'); await say(n, 'Here, two warm loaves and some muffins too!'); return;
  }
  await say(n, pick(['Welcome to Rosa\'s! Smell that sourdough!', 'Bread tastes best when you share it.']));
  var c = await ask(n, 'Want to help me with a baking puzzle?', ['Yes! (⭐ stars)', 'No, thanks']);
  if (c === 0) await challenge({ title: 'Baking Puzzles', skill: 'twostep', need: 3 });
};
TALK.hank = async function (n) {
  if (flag('c2_pennyAsked') && !flag('c2_eggs')) {
    await say(n, 'Eggs for the Penny family? Sure thing! Help me count how many eggs fit in the cartons.');
    var r = await challenge({ title: 'Egg Cartons', skill: 'array', need: 2 });
    if (!r.done) { await say(n, LATER); return; }
    setFlag('c2_eggs'); await say(n, 'A whole basket full. Tell Penny we\'re praying for her family!'); return;
  }
  await say(n, pick(['Howdy! My goats keep eating my hat. Keep an eye on yours!', 'The wheat is getting tall. Harvest is coming!', 'Up in Cedar Heights they have a big harvest festival every year.']));
};
TALK.theo = async function (n) {
  if (q2('goodness')) { await say(n, 'The new window looks great! And I feel so much better since I told the truth.'); return; }
  if (flag('c2_theo')) { await say(n, 'Let\'s go talk to Mrs. Hale inside the Schoolhouse. I\'m nervous...'); return; }
  await say(n, 'Psst! Can you keep a secret? I was playing ball and... I broke the Schoolhouse window. Nobody saw me.');
  await say(n, 'Maybe I just won\'t tell anyone...');
  while (true) {
    var c = await ask('me', 'What should I say?', ['"You should tell the truth."', '"Okay, I\'ll keep it secret."']);
    if (c === 0) break;
    await narrate('Hmm... hiding it would make Theo\'s heart feel heavy. Goodness means doing what\'s right even when nobody is watching.');
  }
  await say(n, 'You\'re right. Telling the truth is the right thing to do. Will you come with me to tell Mrs. Hale?');
  setFlag('c2_theo');
};
TALK.hale = async function (n) {
  if (q2('goodness')) { await say(n, 'Class is in session! Use the chalkboard to practice anytime.'); return; }
  if (flag('c2_wren')) {
    await say(n, 'Theo earned enough to fix the window? Splendid!');
    await say(n, 'Theo, I\'m proud of you. Telling the truth was brave. That is real goodness.');
    await giveFruit(2, 'goodness'); return;
  }
  if (flag('c2_theo') && !flag('c2_hale')) {
    await say(NPC_BY_ID.theo, 'M-Mrs. Hale... I broke the window. I\'m really sorry.');
    await say(n, 'Theo, thank you for telling me the truth. I forgive you.');
    await say(n, 'Fixing the window will cost money. Theo can earn it by helping at Wren\'s General Store. And perhaps {name} will help too?');
    setFlag('c2_hale'); return;
  }
  await say(n, pick(['Good day! Reading and math are tools for doing good in the world.', 'The chalkboard is a Practice Board. Try it!']));
};
TALK.wren = async function (n) {
  if (flag('c2_hale') && !flag('c2_wren')) {
    await say(n, 'Theo needs to earn money for a window? Then let\'s run the store! Help me count money and make change for customers.');
    var r = await mixChallenge({ title: 'Running the Store', skills: ['money', 'twostep'], need: 4 });
    if (!r.done) { await say(n, LATER); return; }
    setFlag('c2_wren'); await say(n, 'You both worked hard! Here is the money for the window. Take it to Mrs. Hale.'); return;
  }
  await say(n, pick(['Welcome to Wren\'s! We have rope, buckets, and candy sticks.', 'An honest day\'s work is a happy day.']));
  var c = await ask(n, 'Want to help me make change? (⭐ stars)', ['Sure!', 'No, thanks']);
  if (c === 0) await challenge({ title: 'Making Change', skill: 'money', need: 3 });
};
TALK.sam = async function (n) {
  if (q2('faithfulness')) { await say(n, 'My boat is the best boat in the harbor! Use it to sail to Gull Island anytime. It\'s tied up at the end of this dock.'); return; }
  if (flag('c2_boatDone')) {
    await say(n, 'My boat! It\'s finished! Jonas really kept his promise!');
    await say(n, 'And YOU helped him. You were faithful too! Thank you!');
    await giveFruit(2, 'faithfulness');
    await say(n, 'Want to sail to Gull Island? Use my boat at the end of the dock anytime!'); return;
  }
  await say(n, 'Jonas the shipwright promised he\'d build me a sailboat for the Harbor Regatta.');
  await say(n, 'It\'s been forever... Do you think he forgot? His workshop is right over there.');
  setFlag('c2_sam');
};
TALK.jonas = async function (n) {
  if (flag('c2_boatDone')) { await say(n, 'Sam\'s boat is sailing! A promise is a promise.'); await replay(n, 'Board grids', function () { return challenge({ title: 'Boat Boards', skill: 'array', need: 3 }); }); return; }
  if (!flag('c2_jonasAsked')) {
    await say(n, 'Sam? Oh yes, I promised that boy a sailboat, and I keep my promises!');
    await say(n, 'But I ran out of good wood planks. Could you fetch some from Otto at the Old Mill? It\'s up the river, north-west of town.');
    setFlag('c2_jonasAsked'); return;
  }
  if (!flag('c2_planks')) { await say(n, 'Otto at the Old Mill has the planks. Follow the path north from the bridge!'); return; }
  await say(n, 'Beautiful planks! Now let\'s build. Each part of the hull is a grid of boards.');
  var r = await challenge({ title: 'Build the Boat', skill: 'array', need: 3 });
  if (!r.done) { await say(n, LATER); return; }
  hideDialog(); await narrate('Saw, saw... tap, tap... Jonas and you build a little sailboat!');
  setFlag('c2_boatDone');
  await say(n, 'There! Go tell Sam his boat is ready at the end of the west dock.');
};
TALK.otto = async function (n) {
  if (flag('c2_jonasAsked') && !flag('c2_planks')) {
    await say(n, 'Planks for Jonas? He\'s a good man. But I need help measuring them first!');
    var r = await challenge({ title: 'Measure the Planks', skill: 'measure', need: 3 });
    if (!r.done) { await say(n, LATER); return; }
    setFlag('c2_planks'); await say(n, 'Perfect lengths! Take these planks to Jonas.'); return;
  }
  await say(n, pick(['The water turns the wheel, and the wheel grinds the wheat. Clever, eh?', 'Flour, flour, everywhere!']));
};
TALK.marlin = async function (n) {
  await say(n, pick(['Welcome to the Anchor Inn! Sailors come from far away to rest here.', 'When the lighthouse shines again, the ships will come home safe.']));
  var c = await ask(n, 'Want a sailor\'s riddle? (⭐ stars)', ['Yes!', 'No, thanks']);
  if (c === 0) await challenge({ title: 'Sailor Riddles', skill: 'units', need: 3 });
};
TALK.pelly = async function () {
  if (q2('gentleness')) { await narrate('Pelly flaps her healed wing and gives a happy squawk!'); return; }
  if (!flag('c2_pelly')) {
    await narrate('A pelican with a hurt wing is sitting on the sand. She looks scared.');
    while (true) {
      var c = await ask('me', 'What should I do?', ['Run over and grab her', 'Move slowly and speak softly']);
      if (c === 1) break;
      await narrate('The pelican flaps and hisses! Rushing scared her. Let\'s try being gentle.');
    }
    await narrate('You tiptoe closer. "It\'s okay, little one," you whisper. The pelican calms down.');
    await me('I\'ll call you Pelly. You look hungry, Pelly. I\'ll find you a fish!');
    setFlag('c2_pelly'); return;
  }
  if (!flag('c2_pellyFish')) { await narrate('Pelly looks hungry. Captain Gus at the Fish Market might have a fish.'); return; }
  await narrate('You gently set the fish down. Pelly gobbles it up! Gulp!');
  var r = await readStory(PELICAN_STORY, null);
  if (!r.done) { await narrate(LATER); return; }
  await narrate('Day by day, with gentle care, Pelly\'s wing gets stronger. Flap, flap, FLAP! She can fly again!');
  await giveFruit(2, 'gentleness');
};
TALK.salty = async function (n) {
  if (q2('selfcontrol')) { await say(n, 'That treasure will make a fine festival! And you, matey, have the strongest kind of strength.'); await replay(n, 'Bubble Pop', function () { return fireflyGame({ need: 8, theme: 'bubble' }); }); return; }
  await say(n, 'Ahoy, young sailor! I\'m Old Salty. I guard the Festival Treasure, prizes for the Harbor Festival!');
  await say(n, 'Nobody may open that chest until the festival. That\'s the rule.');
  await say(n, 'I\'m awful sleepy... Will you guard it while I take a nap?');
  hideDialog(); await narrate('Salty yawns, leans against a palm tree, and starts to snore. Zzzz...');
  await narrate('The treasure chest sparkles in the sunshine. Nobody is watching...');
  while (true) {
    var c = await ask('me', 'What should I do?', ['Peek inside, just a little', 'Wait, like I promised']);
    if (c === 1) break;
    await narrate('You stop yourself. Self-control means saying "no" to yourself, even when nobody would know.');
  }
  await narrate('You sit by the chest and wait. Waves splash. A seagull lands nearby.');
  await say(n, '*Yaaawn!* You didn\'t peek? Not even once? That takes real self-control!');
  await say(n, 'Now let\'s play Bubble Pop, a sailor\'s game. Pop only the bubble with the right answer. No rushing!');
  var r = await fireflyGame({ need: 8, theme: 'bubble' });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Ha! Calm and careful, just like a good captain.');
  await giveFruit(2, 'selfcontrol');
};

async function c2Ending(n) {
  await say(n, '{name}! All nine lanterns are glowing on the pier! Now, let\'s light the great lamp together!');
  hideDialog(); Sound.bloom(); await wait(600);
  setFlag('c2_night'); setFlag('c2_lamp');
  await Game.goLevel('harbor', 73, 29, 'down');
  Sound.bell();
  await wait(1200);
  await narrate('The great lamp blazes to life! Its beam sweeps across the dark sea...');
  await narrate('...and far away, little boats turn toward the light and sail safely home.');
  await say(NPC_BY_ID.elias, 'Jesus said, "You are the light of the world... let your light shine before men, that they may see your good works, and glorify your Father who is in heaven." (Matthew 5:14,16)');
  await say(NPC_BY_ID.elias, 'Love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control. When those shine in you, everyone around you can find their way.');
  setFlag('c2_end');
  Game.confetti(73, 26);
  var card = openModal('seed');
  card.innerHTML = '<div class="seedreveal"><div class="glow">🏮</div><h2>Chapter 2 Complete!</h2><p>' + esc(S.name) + ' lit all nine lanterns, and the lighthouse of Harbor Light shines again!</p>' +
    '<p class="big">' + FRUITS.map(function (f) { return f.emoji; }).join(' ') + '</p><p>Stars: <b>⭐ ' + S.stars + '</b> · Gems in this chapter: <b>' + gemsFound(2) + '/' + chapterGems(2).length + '</b></p>' +
    '<p class="small">Chapter 3 is unlocked! Abe\'s wagon by the west road can take you up the mountain to Cedar Heights.</p><button class="btn big ok">Keep playing!</button></div>';
  Sound.fanfare(); Voice.speak('Chapter 2 complete! The lighthouse shines again!');
  await new Promise(function (res) { onPress(card.querySelector('.ok'), function () { closeModal(); res(); }); });
  S.flags.c2_night = false; saveGame();
  await say(NPC_BY_ID.elias, 'A letter came from Cedar Heights, up in the mountains. They need help getting ready for the great Harvest Festival! Abe can take you there.');
}
