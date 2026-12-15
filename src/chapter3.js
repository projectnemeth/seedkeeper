// ===== chapter3.js — Cedar Heights: fill nine harvest baskets for the great Harvest Festival =====
var VERSES3 = {
  love: { ref: 'Luke 6:27', text: 'But I tell you who hear: love your enemies, do good to those who hate you.', lesson: 'Jesus asks us to love even people who are unkind to us. Love can turn an enemy into a friend!' },
  joy: { ref: 'Philippians 4:4', text: 'Rejoice in the Lord always! Again I will say, Rejoice!', lesson: 'Paul and Silas sang even in jail! Joy can stay with us on stormy days, because God is always with us.' },
  peace: { ref: 'John 14:27', text: 'Peace I leave with you. My peace I give to you; not as the world gives, I give to you. Don\'t let your heart be troubled, neither let it be fearful.', lesson: 'When people share fairly and forgive, God\'s peace can fill a whole town.' },
  patience: { ref: 'Romans 12:12', text: 'rejoicing in hope; enduring in troubles; continuing steadfastly in prayer;', lesson: 'Patience means waiting calmly and keeping on, even when it takes a long time.' },
  kindness: { ref: 'Proverbs 3:27', text: 'Don\'t withhold good from those to whom it is due, when it is in the power of your hand to do it.', lesson: 'If you can help someone, do it! Small kind acts can keep someone warm all winter.' },
  goodness: { ref: 'Psalm 34:8', text: 'Oh taste and see that the LORD is good.', lesson: 'Because God is good, we can be good too, like being honest even when it costs us something.' },
  faithfulness: { ref: 'Proverbs 17:17', text: 'A friend loves at all times; and a brother is born for adversity.', lesson: 'A faithful friend keeps their promises and sticks with you, even in dark and scary places.' },
  gentleness: { ref: 'Matthew 11:29', text: 'Take my yoke upon you, and learn from me, for I am gentle and lowly in heart; and you will find rest for your souls.', lesson: 'Jesus is gentle with us. Being gentle helps nervous animals and scared friends feel safe.' },
  selfcontrol: { ref: '1 Corinthians 9:25', text: 'Every man who strives in the games exercises self-control in all things.', lesson: 'Like athletes in training, we grow strong by choosing what is right, not just what we want right now.' }
};
var C3 = {
  pass: [46, 47, 48], passY: 19, cave: { x: 86, y: 20 }, gate: { x: 66, y: 41 },
  wood: [[5, 33], [20, 25], [14, 41], [25, 30]]
};
function c3Placed() { return chPlacedCount(3); }
function q3(id) { return chHas(3, id); }

function buildCedar() {
  newMap(96, 68);
  _seed = 3131;
  var x, y, i;
  for (y = 0; y < MAP_H; y++) for (x = 0; x < MAP_W; x++) { var r = srand(); tset(x, y, r < 0.09 ? T.GRASS2 : (r < 0.12 ? T.FLOWER : T.GRASS)); }
  // snowy north
  for (y = 0; y < 18; y++) for (x = 0; x < MAP_W; x++) tset(x, y, srand() < 0.14 ? T.SPINE : T.SNOW);
  // the ridge with Whistle Pass
  for (x = 0; x < MAP_W; x++) for (y = 18; y <= 20; y++) tset(x, y, T.CLIFF);
  for (i = 0; i < C3.pass.length; i++) { tset(C3.pass[i], 18, T.SNOW); tset(C3.pass[i], 19, flag('c3_dug') ? T.SNOW : T.SNOWDRIFT); tset(C3.pass[i], 20, T.PATH); }
  tset(C3.cave.x, C3.cave.y, T.CAVE); DOORS[C3.cave.x + ',' + C3.cave.y] = 'c_cave';
  // borders
  for (x = 0; x < MAP_W; x++) { tset(x, 0, T.SPINE); tset(x, 1, T.SPINE); tset(x, MAP_H - 1, T.TREE); tset(x, MAP_H - 2, T.TREE); }
  for (y = 0; y < MAP_H; y++) { var bt = y < 18 ? T.SPINE : (y <= 20 ? T.CLIFF : T.PINE); tset(0, y, bt); tset(1, y, bt); tset(MAP_W - 1, y, bt); tset(MAP_W - 2, y, bt); }
  // snow area features: icy pond + ledge where Rex gets stuck, summit lookout
  rect(24, 8, 32, 11, T.ICE); hline(23, 33, 7, T.CLIFF); vline(23, 7, 12, T.CLIFF);
  vline(47, 3, 17, T.SNOW); hline(28, 47, 12, T.SNOW); rect(44, 2, 50, 5, T.SNOW); sign(46, 3, 'Whistle Peak Lookout. You can see all the way to the sea!');
  hline(48, 70, 10, T.SNOW); rect(66, 6, 72, 12, T.SNOW);
  // woods (north-west) with trails
  for (y = 21; y <= 44; y++) for (x = 2; x <= 29; x++) { var rr = srand(); if (rr < 0.46) tset(x, y, rr < 0.25 ? T.PINE : T.TREE); else tset(x, y, rr < 0.5 ? T.STUMP : T.DARK); }
  // waterfall + river + lake
  for (y = 18; y <= 20; y++) { tset(30, y, T.FALLS); tset(31, y, T.FALLS); }
  for (y = 21; y <= 52; y++) { tset(30, y, T.WATER); tset(31, y, T.WATER); tset(29, y, y % 3 ? T.SAND : T.REEDS); if (tget(32, y) <= T.FLOWER) tset(32, y, T.SAND); }
  blob(24, 58, 8, 5, T.WATER, T.SAND, 1.5); scatter(18, 55, 30, 61, 0.05, [T.LILY], [T.WATER]);
  // main roads
  hline(3, 92, 38, T.PATH); tset(30, 38, T.BRIDGE); tset(31, 38, T.BRIDGE);
  vline(48, 44, 65, T.PATH);
  vline(47, 21, 26, T.PATH); hline(42, 47, 26, T.PATH); vline(42, 26, 33, T.PATH);
  // woods trails, cabin, firewood clearings
  vline(10, 30, 38, T.PATH); hline(5, 10, 33, T.PATH); vline(20, 25, 38, T.PATH); vline(14, 38, 41, T.PATH); hline(20, 25, 30, T.PATH); hline(14, 16, 41, T.PATH);
  hline(4, 20, 23, T.DARK); tset(20, 24, T.DARK); tset(26, 42, T.DARK); hline(21, 26, 43, T.DARK); tset(20, 43, T.DARK);
  for (i = 0; i < C3.wood.length; i++) rect(C3.wood[i][0] - 1, C3.wood[i][1] - 1, C3.wood[i][0] + 1, C3.wood[i][1] + 1, T.DARK);
  house(8, 25, 5, 3, { name: "Tom's Cabin", to: 'c_tom' });              // door (10,28)
  vline(10, 29, 30, T.PATH); tset(7, 28, T.LOGPILE); tset(13, 28, T.LOGPILE);
  // village plaza and buildings
  rect(40, 32, 58, 44, T.PLAZA);
  tset(40, 32, T.LAMP); tset(58, 32, T.LAMP); tset(40, 44, T.LAMP); tset(58, 44, T.LAMP); tset(49, 39, T.WELL);
  sign(44, 33, 'practice'); sign(52, 33, 'Festival Hall. The Harvest Festival is coming soon!');
  house(44, 28, 9, 0, { name: 'Festival Hall', to: 'c_hall' });          // door (48,31)
  house(34, 31, 5, 2, { name: 'Bell House', to: 'c_bell' });              // door (36,34)
  vline(36, 35, 37, T.PATH);
  house(60, 31, 6, 4, { name: 'Cedar Lodge', to: 'c_lodge' });          // door (63,34)
  vline(63, 35, 37, T.PATH);
  for (i = 0; i < 6; i++) tset(41 + i * 3, 43, T.STALL);
  // mill by the river
  house(34, 45, 6, 3, { name: 'Mill', to: 'c_mill' });                     // door (37,48)
  vline(37, 49, 49, T.PATH); hline(37, 48, 49, T.PATH);
  // bee meadow
  house(10, 48, 5, 0, { name: 'Bea', to: 'c_bea' });                       // door (12,51)
  vline(12, 52, 53, T.PATH); hline(12, 29, 53, T.PATH); tset(30, 53, T.BRIDGE); tset(31, 53, T.BRIDGE); hline(32, 47, 53, T.PATH);
  var hives = [[6, 53], [8, 55], [16, 55], [18, 52], [7, 50]];
  for (i = 0; i < hives.length; i++) tset(hives[i][0], hives[i][1], T.HIVE);
  scatter(3, 46, 22, 60, 0.18, [T.FLOWER], [T.GRASS, T.GRASS2, T.DARK]);
  // goat meadow
  hline(38, 50, 54, T.FENCE); hline(38, 50, 62, T.FENCE); vline(38, 54, 62, T.FENCE); vline(50, 54, 62, T.FENCE);
  rect(39, 55, 49, 61, T.GRASS); tset(44, 54, T.PATH);
  // stable & corral
  hline(56, 64, 47, T.FENCE); hline(56, 64, 55, T.FENCE); vline(56, 47, 55, T.FENCE); vline(64, 47, 55, T.FENCE);
  rect(57, 48, 63, 54, T.GRASS); tset(56, 51, T.PATH); hline(49, 55, 51, T.PATH);
  // east farms and the stream
  house(78, 23, 5, 2, { name: 'Upper Farm', to: 'c_farmU' });            // door (80,26)
  for (y = 28; y <= 34; y++) for (x = 70; x <= 90; x++) tset(x, y, (y % 2) ? T.WHEAT : T.SOIL);
  for (x = 66; x <= 93; x++) { tset(x, 42, T.WATER); tset(x, 43, T.WATER); }
  vline(74, 38, 58, T.PATH); tset(74, 42, T.BRIDGE); tset(74, 43, T.BRIDGE);
  vline(80, 27, 27, T.PATH); vline(80, 35, 37, T.PATH); vline(80, 28, 34, T.PATH);
  tset(C3.gate.x, C3.gate.y, T.WELL); sign(68, 40, 'The Water Gate. It sends stream water to the farms.');
  house(78, 56, 5, 1, { name: 'Lower Farm', to: 'c_farmL' });            // door (80,59)
  for (y = 47; y <= 54; y++) for (x = 70; x <= 90; x++) if (x !== 74 && x !== 80) tset(x, y, (x + y) % 5 === 0 ? T.PUMPKIN : T.SOIL);
  vline(80, 47, 55, T.PATH); vline(80, 60, 60, T.PATH);
  // cave path
  vline(C3.cave.x, 21, 37, T.PATH);
  // signs
  sign(45, 21, 'Whistle Pass. Up to the snowy peak!'); sign(85, 22, 'Crystal Caves. Bring a brave heart!'); sign(46, 63, 'Welcome to Cedar Heights!');
  var deco = [[54, 46], [66, 45], [36, 40], [60, 38], [88, 45], [70, 60], [56, 60], [33, 58]];
  for (var k = 0; k < deco.length; k++) if (tget(deco[k][0], deco[k][1]) <= T.FLOWER) tset(deco[k][0], deco[k][1], k % 2 ? T.BUSH : T.ROCK);
}
function regionCedar(x, y) {
  if (y < 18) return x >= 40 && x <= 54 && y <= 6 ? 'Whistle Peak' : 'Snowy Slopes';
  if (y <= 20) return 'Whistle Pass';
  if (x <= 29 && y <= 44) return 'Cedar Woods';
  if (x <= 30 && y >= 45) return y >= 53 && x >= 16 ? 'Silver Lake' : 'Bee Meadow';
  if (x >= 66 && y <= 41) return 'Upper Cedar Farm';
  if (x >= 66 && y >= 44) return 'Lower Cedar Farm';
  if (x >= 37 && x <= 51 && y >= 52) return 'Goat Meadow';
  if (x >= 55 && x <= 65 && y >= 46 && y <= 56) return 'Stables';
  if (x >= 39 && x <= 59 && y >= 26 && y <= 45) return 'Cedar Village';
  return 'Cedar Heights';
}
function lookOf(level, id) { var L = LEVELS[level]; for (var i = 0; i < L.npcs.length; i++) if (L.npcs[i].id === id) return L.npcs[i].look; return { skin: 1 }; }
var L3 = {
  mayor: { skin: 2, hair: 4, beard: true, shirtC: '#7a1f3d', pants: '#2a2a3a', hat: 'tophat' },
  rex: { skin: 0, hair: 1, shirtC: '#e8761c', pants: '#3a3a5a', hat: 'beanie' },
  bell: { skin: 0, hair: 1, hairStyle: 3, shirtC: '#4f7fd0', dress: true },
  lark: { skin: 3, hair: 2, hairStyle: 1, shirtC: '#b03a8a', dress: true },
  hattie: { skin: 1, hair: 3, hairStyle: 3, shirtC: '#ffffff', apron: true, hat: 'chef', dress: true },
  mabel: { skin: 1, hair: 3, hairStyle: 1, shirtC: '#3cb371', dress: true, hat: 'straw' },
  hugo: { skin: 2, hair: 2, beard: true, shirtC: '#c0392b', pants: '#4a3a2a', hat: 'straw' },
  bea: { skin: 2, hair: 1, hairStyle: 3, shirtC: '#ffd93b', dress: true },
  tom: { skin: 0, hair: 5, beard: true, shirtC: '#8a2a2a', pants: '#3a3a3a', hat: 'beanie' },
  greta: { skin: 1, hair: 5, hairStyle: 3, shirtC: '#d8c9a8', apron: true, dress: true },
  ada: { skin: 3, hair: 2, hairStyle: 1, shirtC: '#ff7fb0', dress: true },
  gideon: { skin: 2, hair: 0, shirtC: '#8a5a35', pants: '#2c3e70', hat: 'cap' },
  timmy: { skin: 1, hair: 1, shirtC: '#5ad2ff' },
  ivy: { skin: 2, hair: 3, hairStyle: 1, shirtC: '#2f7a2e', apron: true, dress: true }
};
function c3Done() { return flag('c3_end'); }

defineLevel({
  id: 'cedar', chapter: 3, name: 'Cedar Heights', w: 96, h: 68, build: buildCedar, region: regionCedar,
  start: { x: 48, y: 65 }, arrive: { x: 48, y: 65 }, ambient: 'snow', snowLine: 21,
  darkFloor: function (x, y) { return x <= 29 && y >= 21 && y <= 44; },
  mapLabels: [['Village', 49, 25.5], ['Peak', 47, 1.6], ['Woods', 14, 22.5], ['Lake', 24, 64], ['Bees', 12, 46], ['Goats', 44, 63.6], ['Stables', 60, 45.5], ['Farms', 80, 36], ['Cave', 86, 17]],
  npcs: [
    wagonNPC('abe3', 49, 65, null),
    { id: 'mayor', name: 'Mayor Goodwin', x: 51, y: 34, dir: 'down', look: L3.mayor },
    { id: 'rex', name: 'Rex', x: 39, y: 36, dir: 'down', look: L3.rex, showIf: function () { return !flag('c3_rexLost') || flag('c3_rexSaved'); } },
    { id: 'rex2', name: 'Rex', x: 28, y: 9, dir: 'down', talk: 'rex', look: L3.rex, showIf: function () { return flag('c3_rexLost') && !flag('c3_rexSaved'); } },
    { id: 'mabel', name: 'Farmer Mabel', x: 82, y: 27, dir: 'down', look: L3.mabel },
    { id: 'hugo', name: 'Farmer Hugo', x: 82, y: 60, dir: 'down', look: L3.hugo },
    { id: 'bea', name: 'Bea the Beekeeper', x: 13, y: 52, dir: 'down', look: L3.bea },
    { id: 'ada', name: 'Ada', x: 44, y: 52, dir: 'down', look: L3.ada },
    { id: 'gideon', name: 'Gideon the Stablehand', x: 58, y: 46, dir: 'down', look: L3.gideon },
    { id: 'timmy', name: 'Timmy', x: 54, y: 50, dir: 'right', look: L3.timmy }
  ],
  gems: [
    { x: 3, y: 3, fact: 'Snow looks white because it bounces back all the colors of light.' },
    { x: 92, y: 4, fact: 'Mountain goats can climb cliffs that are almost straight up!' },
    { x: 31, y: 10, fact: 'Ice floats because frozen water takes up more space than liquid water.' },
    { x: 69, y: 7, fact: 'The higher up a mountain you go, the colder the air gets.' },
    { x: 49, y: 3, fact: 'Some mountains are so tall that their tops poke above the clouds.' },
    { x: 4, y: 23, fact: 'Pine trees stay green all winter long. That is why they are called evergreens.' },
    { x: 26, y: 43, fact: 'A woodpecker can peck up to 20 times every second!' },
    { x: 3, y: 61, fact: 'Bees make honey from the sweet nectar inside flowers.' },
    { x: 36, y: 64, fact: 'A waterfall is a river that drops off a cliff.' },
    { x: 46, y: 60, fact: 'Baby goats are called kids, just like you!' },
    { x: 62, y: 49, fact: 'Horses can sleep standing up.' },
    { x: 91, y: 30, fact: 'One pumpkin can have about 500 seeds inside!' },
    { x: 92, y: 52, fact: 'Wheat is one of the oldest crops people have grown, for thousands of years.' },
    { x: 93, y: 40, fact: 'Streams join together to make rivers, and rivers flow to the sea.' },
    { x: 57, y: 64, fact: 'In the Bible, God\'s people held a harvest feast called the Feast of Booths to say thank you.' },
    { x: 66, y: 22, fact: 'Crystals grow slowly over many, many years.' }
  ],
  items: C3.wood.map(function (w, i) {
    return { id: 'wood' + i, x: w[0], y: w[1], spr: 'firewood', avail: function () { return flag('c3_tomAsked') && !flag('c3_wood' + i) && !q3('kindness'); },
      take: function () { setFlag('c3_wood' + i); Sound.gem(); var n = 0; for (var j = 0; j < 4; j++) if (flag('c3_wood' + j)) n++; return narrate('You picked up a bundle of firewood! (' + n + ' of 4)' + (n === 4 ? ' Bring it all to Old Tom!' : '')); } };
  }),
  spawn: function () {
    var out = [];
    out = out.concat(herd('goat', 5, { x0: 39, y0: 55, x1: 49, y1: 61 }));
    if (flag('c3_cocoaHome')) { var g = makeCreature('goat', 44, 57, { x0: 39, y0: 55, x1: 49, y1: 61 }); g.special = true; out.push(g); }
    var h = makeCreature('horse', 60, 51, { x0: 57, y0: 48, x1: 63, y1: 54 }); h.onTalk = function () { return TALK.biscuit(); }; out.push(h);
    out.push(makeCreature('dog', 83, 36, { x0: 76, y0: 35, x1: 88, y1: 37 }));
    out = out.concat(herd('chicken', 3, { x0: 84, y0: 57, x1: 88, y1: 60 }));
    return out;
  },
  interactTile: function (x, y, t) {
    if (t === T.SNOWDRIFT) return digDrift().then(function () { return true; });
    if (t === T.WELL && x === C3.gate.x && y === C3.gate.y) return waterGate().then(function () { return true; });
    return Promise.resolve(false);
  },
  firstVisit: async function () {
    await narrate('Abe\'s wagon climbs a winding road, high up into the mountains. The air is crisp and smells like pine trees.');
    await narrate('Welcome to Cedar Heights! The whole town is getting ready for the Harvest Festival.');
    await narrate('Find Mayor Goodwin in the village square, north of here.');
  }
});

async function digDrift() {
  if (!flag('c3_shovel')) { await narrate('A huge snowdrift blocks Whistle Pass. You would need a shovel to dig through. Maybe someone in town has one?'); return; }
  await narrate('You dig, dig, dig with Old Tom\'s shovel... Whoosh! The path is clear!');
  setFlag('c3_dug');
  for (var i = 0; i < C3.pass.length; i++) { Game.setTile(C3.pass[i], C3.passY, T.SNOW); Game.burst(C3.pass[i], C3.passY, '#ffffff'); }
}
async function waterGate() {
  if (q3('peace')) { await narrate('The water gate sends a fair share of water to both farms. Splish, splash!'); return; }
  if (!(flag('c3_mabel') && flag('c3_hugo'))) { await narrate('The old water gate decides how much stream water goes to each farm. It looks stuck.' + (flag('c3_mabel') || flag('c3_hugo') ? ' Have you heard from both farmers?' : '')); return; }
  await narrate('Both farms need water. A peacemaker helps find a fair way to share.');
  var r = await mixChallenge({ title: 'Share the Water', skills: ['share', 'frac', 'fraccompare'], need: 5, intro: 'Help split the water <b>fairly</b> so both farms get the same amount!', introSay: 'Help split the water fairly so both farms get the same amount!' });
  if (!r.done) { await narrate(LATER); return; }
  Sound.bloom(); var pp = Game.playerPos(); Game.burst(pp.x, pp.y, '#4aa6e0');
  await narrate('Creak... the water gate opens just right. Half the water flows to Upper Farm, and half to Lower Farm!');
  await say(NPC_BY_ID.mabel, 'Hugo! The water is shared fairly now. I\'m sorry I was so grumpy.');
  await say(NPC_BY_ID.hugo, 'Me too, Mabel. Come over for pumpkin soup this week?');
  await giveFruit(3, 'peace');
}

// ---------- Crystal Caves (a maze generated from a fixed seed) ----------
var CAVE = { w: 29, h: 21, doors: [], goat: null };
function buildCave() {
  newMap(CAVE.w, CAVE.h);
  rect(0, 0, CAVE.w - 1, CAVE.h - 1, T.CAVEW);
  var cw = 14, chh = 10, seen = [], i, x, y;
  for (i = 0; i < cw * chh; i++) seen.push(false);
  _seed = 777;
  var stack = [[7, 9]]; seen[9 * cw + 7] = true; tset(15, 19, T.CAVEF);
  var adj = {};
  while (stack.length) {
    var cur = stack[stack.length - 1], cx = cur[0], cy = cur[1], nb = [];
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var d = 0; d < 4; d++) { var nx = cx + dirs[d][0], ny = cy + dirs[d][1]; if (nx >= 0 && ny >= 0 && nx < cw && ny < chh && !seen[ny * cw + nx]) nb.push([nx, ny]); }
    if (!nb.length) { stack.pop(); continue; }
    var nxt = nb[Math.floor(srand() * nb.length)];
    seen[nxt[1] * cw + nxt[0]] = true;
    tset(cx * 2 + 1 + (nxt[0] - cx), cy * 2 + 1 + (nxt[1] - cy), T.CAVEF);
    tset(nxt[0] * 2 + 1, nxt[1] * 2 + 1, T.CAVEF);
    var a = cx + ',' + cy, b = nxt[0] + ',' + nxt[1];
    (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a);
    stack.push(nxt);
  }
  tset(15, 20, T.MAT);
  // farthest cell from the entrance = where Cocoa is hiding
  var dist = {}, prev = {}, q = ['7,9'], far = '7,9'; dist['7,9'] = 0;
  while (q.length) { var c = q.shift(); var ns = adj[c] || []; for (var k = 0; k < ns.length; k++) if (dist[ns[k]] == null) { dist[ns[k]] = dist[c] + 1; prev[ns[k]] = c; q.push(ns[k]); if (dist[ns[k]] > dist[far]) far = ns[k]; } }
  var fp = far.split(',');
  CAVE.goat = { x: +fp[0] * 2 + 1, y: +fp[1] * 2 + 1 };
  var path = []; for (var p = far; p; p = prev[p]) path.unshift(p);
  CAVE.doors = [];
  [0.3, 0.55, 0.8].forEach(function (f, di) {
    var idx = Math.max(1, Math.floor(path.length * f)), A = path[idx - 1].split(','), B = path[idx].split(',');
    var dx = (+A[0] + +B[0]) + 1, dy = (+A[1] + +B[1]) + 1;
    CAVE.doors.push({ x: dx, y: dy });
    if (!flag('c3_door' + di)) tset(dx, dy, T.CDOOR);
  });
  // crystals on some walls next to floor, for sparkle
  for (y = 1; y < CAVE.h - 1; y++) for (x = 1; x < CAVE.w - 1; x++) if (tget(x, y) === T.CAVEW && h2(x * 7, y * 3) < 0.12 && (tget(x + 1, y) === T.CAVEF || tget(x, y + 1) === T.CAVEF)) tset(x, y, T.CRYST);
  // dead ends get the gems
  var ends = [];
  for (var key in adj) if (adj[key].length === 1 && key !== far && key !== '7,9') ends.push(key);
  ends.sort(function (u, v) { return dist[v] - dist[u]; });
  var L = LEVELS.c_cave;
  for (i = 0; i < 3; i++) { var e = (ends[i] || far).split(','); L.gems[i].x = +e[0] * 2 + 1; L.gems[i].y = +e[1] * 2 + 1; }
}
defineLevel({
  id: 'c_cave', chapter: 3, name: 'Crystal Caves', interior: true, dark: true, parent: 'cedar', door: { x: C3.cave.x, y: C3.cave.y }, w: CAVE.w, h: CAVE.h,
  start: { x: 15, y: 19 }, build: buildCave, npcs: [], wallpaper: '#3a3446',
  gems: [{ x: 1, y: 1, fact: 'Some caves have crystals as big as a school bus!' }, { x: 1, y: 3, fact: 'Bats use echoes to find their way in the dark.' }, { x: 1, y: 5, fact: 'Drip by drip, water can build stone icicles in caves called stalactites.' }],
  spawn: function () {
    if (flag('c3_cocoaFound') || (S.follower && S.follower.id === 'cocoa')) return [];
    var g = makeCreature('goat', CAVE.goat.x, CAVE.goat.y, null); g.special = true; g.id = 'cocoa'; g.still = true;
    g.onTalk = async function () {
      await narrate('Maa-aa! It\'s Cocoa, the little brown goat! She\'s shivering, but she\'s okay.');
      await me('Don\'t worry, Cocoa. I promised Ada I would find you. Let\'s go home!');
      setFlag('c3_cocoaFound'); Game.follow('goat', 'cocoa', { special: true });
      await narrate('Cocoa will follow you. Bring her back to Ada in the Goat Meadow!');
    };
    return [g];
  },
  interactTile: function (x, y, t) {
    if (t !== T.CDOOR) return Promise.resolve(false);
    return crystalDoor(x, y).then(function () { return true; });
  }
});
async function crystalDoor(x, y) {
  var di = -1; for (var i = 0; i < CAVE.doors.length; i++) if (CAVE.doors[i].x === x && CAVE.doors[i].y === y) di = i;
  var skills = [['place'], ['compare', 'round'], ['round', 'array']][di] || ['place'];
  var names = ['place value', 'bigger or smaller', 'rounding'];
  await narrate('A glowing crystal door! Words shimmer on it: "Answer my riddles, and I will let you pass."');
  var r = await mixChallenge({ title: 'Crystal Door ' + (di + 1), skills: skills, need: 3 });
  if (!r.done) { await narrate('The crystal door waits for you to come back.'); return; }
  setFlag('c3_door' + di); Sound.bloom(); Game.setTile(x, y, T.CAVEF); Game.burst(x, y, '#b98cff');
  await narrate('The crystal door chimes and fades away! (' + names[di] + ' door opened)');
}

// ---------- Chapter 3 interiors ----------
var CAMEOS = [['c_ruth', 'Grandma Ruth', 'valley', 'ruth'], ['c_eli', 'Shepherd Eli', 'valley', 'eli'], ['c_miriam', 'Miriam', 'valley', 'miriam'], ['c_ezra', 'Ezra the Builder', 'valley', 'ezra'],
  ['c_nora', 'Nora', 'harbor', 'nora'], ['c_gus', 'Captain Gus', 'h_fish', 'gus'], ['c_elias', 'Keeper Elias', 'harbor', 'elias'], ['c_hannah', 'Hannah the Lamplighter', 'valley', 'hannah']];
var CAMEO_SPOTS = [[3, 6], [5, 7], [7, 7], [9, 7], [11, 7], [13, 6], [2, 8], [14, 8]];
defineInterior('c_hall', { chapter: 3, name: 'The Festival Hall', parent: 'cedar', door: { x: 48, y: 31 }, w: 17, h: 11, wallpaper: '#f0d9b5',
  npcs: [
    { id: 'lark', name: 'Mrs. Lark', x: 2, y: 3, dir: 'down', look: L3.lark },
    { id: 'hattie', name: 'Hattie the Pie Baker', x: 14, y: 3, dir: 'down', look: L3.hattie }
  ].concat(CAMEOS.map(function (c, i) { return { id: c[0], name: c[1], x: CAMEO_SPOTS[i][0], y: CAMEO_SPOTS[i][1], dir: 'up', talk: 'cameo', look: lookOf(c[2], c[3]), showIf: function () { return flag('c3_feast'); } }; })),
  furnish: function () { furn([[4, 4, 12, 4, T.FEAST], [7, 1, T.FIRE], [3, 1, T.CLOCKW], [13, 1, T.CLOCKW], [14, 2, T.TABLE], [15, 2, T.TABLE], [1, 9, T.POT], [15, 9, T.POT], [1, 2, T.BARREL]]); },
  extras: function (list) { for (var i = 0; i < FRUITS.length; i++) if (chPlaced(3, FRUITS[i].id)) list.push({ y: 4 * TILE + 2, img: basketSprite(i), x: (4 + i) * TILE, top: 4 * TILE - 2 }); },
  interactTile: function (x, y, t) { if (t === T.FEAST) return feastTable().then(function () { return true; }); if (t === T.TABLE) return narrate('Hattie\'s pies: apple, cherry, pumpkin, and blueberry. They smell AMAZING.').then(function () { return true; }); return Promise.resolve(false); },
  gems: [{ x: 15, y: 5, fact: 'Saying thank you to God for food is called "saying grace."' }] });
defineInterior('c_bell', { chapter: 3, name: 'The Bell House', parent: 'cedar', door: { x: 36, y: 34 }, w: 9, h: 7, exitX: 4, wallpaper: '#dfe8f5',
  npcs: [{ id: 'bell', name: 'Mrs. Bell', x: 3, y: 3, dir: 'down', look: L3.bell }],
  furnish: function () { furn([[4, 1, T.FIRE], [7, 2, T.IBED], [1, 2, T.SHELF], [2, 4, T.TABLE], [7, 5, T.POT]]); } });
defineInterior('c_lodge', { chapter: 3, name: 'Cedar Lodge', parent: 'cedar', door: { x: 63, y: 34 }, w: 13, h: 9, wallpaper: '#e0d0b8',
  npcs: [{ id: 'ivy', name: 'Ivy the Innkeeper', x: 3, y: 2, dir: 'down', look: L3.ivy }],
  furnish: function () { furn([[1, 3, 5, 3, T.COUNTER], [1, 2, T.BARREL], [5, 2, T.SHELF], [8, 2, T.IBED], [10, 2, T.IBED], [7, 1, T.FIRE], [3, 6, T.TABLE], [9, 6, T.TABLE], [11, 7, T.POT], [8, 5, 10, 5, T.RUG]]); },
  gems: [{ x: 11, y: 3, fact: 'Moose are the biggest kind of deer in the world.' }] });
defineInterior('c_tom', { chapter: 3, name: "Old Tom's Cabin", parent: 'cedar', door: { x: 10, y: 28 }, w: 9, h: 7, exitX: 4, wallpaper: '#d8c09a',
  npcs: [{ id: 'tom', name: 'Old Tom', x: 4, y: 3, dir: 'down', look: L3.tom }],
  furnish: function () { furn([[4, 1, T.FIRE], [7, 2, T.IBED], [1, 2, T.CRATE], [2, 4, T.TABLE], [7, 5, T.BARREL]]); } });
defineInterior('c_mill', { chapter: 3, name: "Greta's Mill", parent: 'cedar', door: { x: 37, y: 48 }, wallpaper: '#ece0c8',
  npcs: [{ id: 'greta', name: 'Greta the Miller', x: 5, y: 2, dir: 'down', look: L3.greta }],
  furnish: function () { furn([[1, 3, 9, 3, T.COUNTER], [1, 2, 3, 2, T.CRATE], [7, 2, 9, 2, T.BARREL], [2, 6, T.CRATE], [8, 6, T.CRATE]]); } });
defineInterior('c_bea', { chapter: 3, name: "Bea's Cottage", parent: 'cedar', door: { x: 12, y: 51 }, w: 9, h: 7, exitX: 4, wallpaper: '#fff0b8',
  furnish: function () { furn([[4, 1, T.FIRE], [1, 2, T.SHELF], [2, 2, T.SHELF], [7, 2, T.IBED], [3, 4, T.TABLE], [7, 5, T.POT]]); } });
defineInterior('c_farmU', { chapter: 3, name: 'Upper Farmhouse', parent: 'cedar', door: { x: 80, y: 26 }, w: 9, h: 7, exitX: 4, wallpaper: '#e6f0d0',
  furnish: function () { furn([[4, 1, T.FIRE], [1, 2, T.BARREL], [7, 2, T.IBED], [3, 4, T.TABLE], [6, 5, T.CRATE]]); } });
defineInterior('c_farmL', { chapter: 3, name: 'Lower Farmhouse', parent: 'cedar', door: { x: 80, y: 59 }, w: 9, h: 7, exitX: 4, wallpaper: '#f5dcc8',
  furnish: function () { furn([[4, 1, T.FIRE], [1, 2, T.CRATE], [7, 2, T.IBED], [3, 4, T.TABLE], [6, 5, T.BARREL]]); },
  spawn: function () { return [makeCreature('cat', 5, 4, { x0: 2, y0: 3, x1: 6, y1: 5 })]; } });

async function feastTable() {
  var un = chUnplaced(3);
  if (un.length) {
    hideDialog(); Sound.bloom();
    for (var j = 0; j < un.length; j++) { prog(3).placed[FRUITS[un[j]].id] = true; Game.burst(4 + un[j], 4, FRUITS[un[j]].color); }
    saveGame(); updateHUD(); await wait(800);
    await narrate('You set the Harvest Basket' + (un.length > 1 ? 's' : '') + ' of ' + un.map(function (k) { return FRUITS[k].name; }).join(', ') + ' on the feast table! 🌾');
    if (c3Placed() >= 9) { await c3Ending(); return; }
    await narrate(c3Placed() + ' of 9 baskets are on the table.');
    return;
  }
  if (c3Done()) { await narrate('The feast table is full of good things. What a harvest!'); return; }
  await narrate(c3Placed() ? c3Placed() + ' of 9 harvest baskets are on the table. The festival needs all nine!' : 'The long feast table is empty. It needs nine Harvest Baskets!');
}

// ---------- quests ----------
CH_QUESTS[3] = [
  { fruit: 0, title: 'Love Your Enemy', status: function () { return q3('love') ? 'done' : (flag('c3_rexMet') ? 'active' : 'new'); },
    hint: function () { if (!flag('c3_rexMet')) return 'Meet Rex in the village square.'; if (!flag('c3_rexLost')) return 'Rex\'s mom, Mrs. Bell, wants to talk to you. She lives in the Bell House (west of the square).'; if (!flag('c3_rexSaved')) return flag('c3_dug') ? 'Find Rex on the icy slopes past Whistle Pass!' : 'Rex is past Whistle Pass, but a snowdrift blocks the way. You need a shovel!'; return 'Talk to Rex back in the village.'; } },
  { fruit: 1, title: 'Singing in the Storm', status: function () { return q3('joy') ? 'done' : 'new'; }, hint: function () { return 'Help Mrs. Lark and the choir inside the Festival Hall.'; } },
  { fruit: 2, title: 'Sharing the Stream', status: function () { return q3('peace') ? 'done' : (flag('c3_mabel') || flag('c3_hugo') ? 'active' : 'new'); },
    hint: function () { if (!flag('c3_mabel')) return 'Visit Farmer Mabel at Upper Cedar Farm (north-east).'; if (!flag('c3_hugo')) return 'Visit Farmer Hugo at Lower Cedar Farm (south-east).'; return 'Fix the Water Gate by the stream (east of the village).'; } },
  { fruit: 3, title: 'Honey Takes Time', status: function () { return q3('patience') ? 'done' : 'new'; }, hint: function () { return 'Visit Bea the Beekeeper in the Bee Meadow (south-west).'; } },
  { fruit: 4, title: 'Wood for Winter', status: function () { return q3('kindness') ? 'done' : (flag('c3_tomAsked') ? 'active' : 'new'); },
    hint: function () { if (!flag('c3_tomAsked')) return 'Visit Old Tom in his cabin in the Cedar Woods (north-west).'; var n = 0; for (var j = 0; j < 4; j++) if (flag('c3_wood' + j)) n++; return n < 4 ? 'Gather firewood bundles in the woods (' + n + ' of 4).' : 'Bring the firewood to Old Tom.'; } },
  { fruit: 5, title: 'An Honest Day\'s Pay', status: function () { return q3('goodness') ? 'done' : 'new'; }, hint: function () { return 'Help Greta the Miller at her mill by the river.'; } },
  { fruit: 6, title: 'Lost in the Crystal Caves', status: function () { return q3('faithfulness') ? 'done' : (flag('c3_adaAsked') ? 'active' : 'new'); },
    hint: function () { if (!flag('c3_adaAsked')) return 'Ada in the Goat Meadow (south) looks worried.'; if (!flag('c3_cocoaFound')) return 'Find Cocoa in the Crystal Caves (north-east). Open the crystal doors!'; return 'Bring Cocoa home to Ada.'; } },
  { fruit: 7, title: 'Brave, Gentle Timmy', status: function () { return q3('gentleness') ? 'done' : (flag('c3_timmy') ? 'active' : 'new'); },
    hint: function () { return flag('c3_timmy') ? 'Help Timmy meet Biscuit the horse gently. Talk to Gideon at the stables.' : 'Timmy is by the stables (south-east of the square).'; } },
  { fruit: 8, title: 'The Pie Table', status: function () { return q3('selfcontrol') ? 'done' : 'new'; }, hint: function () { return 'Hattie the Pie Baker inside the Festival Hall needs a helper.'; } }
];
CH_IND.mayor = function () { if (c3Done()) return null; if (!flag('c3_met')) return '!'; return chUnplaced(3).length ? '!' : null; };
CH_IND.rex = function () { if (q3('love')) return null; if (!flag('c3_rexMet')) return '!'; return flag('c3_rexSaved') ? '!' : (flag('c3_rexLost') ? '!' : null); };
CH_IND.bell = function () { return (flag('c3_rexMet') && !flag('c3_rexLost')) ? '!' : null; };
CH_IND.lark = function () { return q3('joy') ? null : '!'; };
CH_IND.hattie = function () { return q3('selfcontrol') ? null : '!'; };
CH_IND.mabel = function () { return q3('peace') ? null : (!flag('c3_mabel') ? '!' : null); };
CH_IND.hugo = function () { return q3('peace') ? null : (!flag('c3_hugo') ? '!' : null); };
CH_IND.bea = function () { return q3('patience') ? null : '!'; };
CH_IND.tom = function () { if (q3('kindness')) return null; if (!flag('c3_tomAsked')) return '!'; var n = 0; for (var j = 0; j < 4; j++) if (flag('c3_wood' + j)) n++; return n === 4 ? '!' : '…'; };
CH_IND.greta = function () { return q3('goodness') ? null : '!'; };
CH_IND.ada = function () { if (q3('faithfulness')) return null; if (!flag('c3_adaAsked')) return '!'; return flag('c3_cocoaFound') ? '!' : '…'; };
CH_IND.timmy = function () { return q3('gentleness') ? null : (!flag('c3_timmy') ? '!' : null); };
CH_IND.gideon = function () { return (flag('c3_timmy') && !q3('gentleness')) ? '!' : null; };

var PAUL_STORY = { title: 'Singing at Midnight', text: 'Long ago, Paul and Silas were put in jail for telling people about Jesus. It was dark, and their feet were locked in chains. But at midnight, Paul and Silas did something surprising: they prayed and sang songs to God! The other prisoners listened. Suddenly, the ground shook, the doors flew open, and the chains fell off. Even in a hard place, their joy in God did not stop.',
  qs: [['Where were Paul and Silas?', 'in jail', ['on a boat', 'at a party', 'in a garden']], ['What did they do at midnight?', 'prayed and sang', ['cried and yelled', 'went to sleep', 'ran away']], ['What does the story teach us?', 'Joy in God can last in hard times', ['Singing is only for happy days', 'Jails are fun', 'Never sing at night']]] };
var HORSE_STORY = { title: 'Meeting a Horse', text: 'Horses are big, but they can get scared easily. When you meet a horse, walk up slowly from the side so it can see you. Talk in a calm, quiet voice. Let the horse sniff your hand. Then gently pat its neck. Never yell or run around a horse. Gentle friends make happy horses!',
  qs: [['How should you walk up to a horse?', 'slowly, from the side', ['fast, from behind', 'by running', 'by jumping']], ['What kind of voice should you use?', 'calm and quiet', ['loud and silly', 'a scary roar', 'no voice ever']], ['Where should you pat a horse?', 'its neck', ['its eyes', 'its tail', 'its hooves']]] };

// ---------- talk scripts ----------
TALK.cameo = async function (n) {
  var lines = { c_ruth: 'Oh, {name}! I came all the way from Hopewell. I\'m so proud of you!', c_eli: 'Little Dove says baa! She came on the wagon with us.', c_miriam: 'I wrote a NEW song for the feast. Want to hear it someday?', c_ezra: 'I fixed three bridges on the way here. Promises kept!',
    c_nora: 'I brought my friendship bracelet! I never take it off.', c_gus: 'Arr, I brought fish for the feast! Yo ho!', c_elias: 'The lighthouse is shining brightly back home. You did that, {name}.', c_hannah: 'I lit the lamps in the hall tonight. Isn\'t it beautiful?' };
  await say(n, lines[n.id] || 'What a wonderful feast!');
};
TALK.mayor = async function (n) {
  if (c3Done()) { await say(n, pick(['Best Harvest Festival in a hundred years, thanks to you!', 'Remember: stay connected to Jesus, the vine, and you will always bear good fruit.', 'Come back anytime, {name}. Cedar Heights will always be your home too.'])); return; }
  if (!flag('c3_met')) {
    await say(n, 'Well, hello there! You must be {name}, the helper everyone is talking about! I\'m Mayor Goodwin.');
    await say(n, 'Every year, Cedar Heights has a great Harvest Festival. We feast together and thank God for all the good things He gives us.');
    await say(n, 'But this year, a storm swept through. Folks are worried and grumpy, and the feast table in the Festival Hall is empty!');
    await say(n, 'Our tradition is to fill nine Harvest Baskets, one for each fruit of the Spirit. And the only way to fill a basket is to show that fruit in real life!');
    await say(n, 'Cedar Heights is big: woods, farms, a snowy mountain pass, and even crystal caves. Explore, help folks, and bring the baskets to the Festival Hall.');
    await say(n, 'Check your journal 📖 when you need a hint. Good luck!');
    setFlag('c3_met'); return;
  }
  if (chUnplaced(3).length) { await say(n, 'You have Harvest Baskets! Bring them to the feast table inside the Festival Hall, right behind me.'); return; }
  await say(n, c3Placed() + ' of 9 baskets are on the table. Here\'s a hint: ' + (function () { for (var i = 0; i < CH_QUESTS[3].length; i++) if (CH_QUESTS[3][i].status() !== 'done') return CH_QUESTS[3][i].hint(); return ''; })());
};
TALK.rex = async function (n) {
  if (q3('love')) { await say(n, pick(['Hey, friend! Want to go sledding later? Not off a cliff this time. Ha!', 'I\'m trying to be nicer to everybody now. It\'s actually pretty fun.'])); return; }
  if (n.id === 'rex2') {
    await say(n, 'H-help! I slid down onto this icy ledge, and I can\'t climb back up! It\'s so cold!');
    await narrate('It\'s Rex, the boy who teased you. He looks scared and cold.');
    var c = await ask('me', 'What should I do?', ['Help him, even though he was mean', 'Leave him there']);
    if (c === 1) await narrate('Hmm... Jesus said to love our enemies and do good to them. Let\'s help Rex.');
    await me('Hang on, Rex! I\'ll get you a rope. We need to figure out how long it should be.');
    var r = await mixChallenge({ title: 'Rope Rescue', skills: ['units', 'measure'], need: 4 });
    if (!r.done) { await say(n, 'Please come back soon! Brrr...'); return; }
    hideDialog(); await narrate('You tie the rope to a strong pine tree and toss it down. Rex climbs up... heave, ho... he\'s safe!');
    setFlag('c3_rexSaved');
    await say(n, 'You... you saved me. Even after I made fun of you. I\'m going home to warm up. Come find me in the village, okay?');
    hideDialog(); return;
  }
  if (!flag('c3_rexMet')) {
    await say(n, 'Ha! Look at the new kid! Where did you get that funny hat? Ha ha!');
    var c2 = await ask('me', 'What should I say?', ['Tease him back', '"Hi, I\'m {name}. Nice to meet you!"']);
    if (c2 === 0) await narrate('Hmm... being mean back would only make two grumpy people. Jesus said to love our enemies. Let\'s try kindness.');
    await me('Hi, I\'m {name}. Nice to meet you!');
    await say(n, '...Huh. Whatever. I\'m going sledding up on Whistle Pass. Bye!');
    setFlag('c3_rexMet'); return;
  }
  if (flag('c3_rexSaved')) {
    await say(n, 'Hey... thanks for rescuing me. I was really mean to you, and you helped me anyway.');
    await say(n, 'I\'m sorry I teased you. Can we... be friends?');
    await me('Of course!');
    await giveFruit(3, 'love'); return;
  }
  await say(n, 'What do YOU want?');
};
TALK.bell = async function (n) {
  if (flag('c3_rexMet') && !flag('c3_rexLost')) {
    await say(n, 'Oh! Have you seen my son, Rex? He went sledding up Whistle Pass this morning and hasn\'t come home!');
    await say(n, 'I know he can be a bit rude, but he\'s a good boy inside. I\'m so worried!');
    await say(n, 'There\'s a big snowdrift up at the pass now. You\'d need a shovel to get through. Maybe Old Tom in the woods has one.');
    setFlag('c3_rexLost'); return;
  }
  if (flag('c3_rexSaved')) { await say(n, 'Thank you for bringing my Rex home safe. He hasn\'t stopped talking about you!'); return; }
  if (flag('c3_rexLost')) { await say(n, 'Please find Rex! He\'s past Whistle Pass, north of the village.'); return; }
  await say(n, 'Welcome to our home! Would you like some cocoa?');
};
TALK.lark = async function (n) {
  if (q3('joy')) { await say(n, 'Our choir has never sounded better! Rejoice in the Lord always!'); await replay(n, 'Song words', function () { return mixChallenge({ title: 'Festival Song', skills: ['rhyme', 'syllable'], need: 4 }); }); return; }
  await say(n, 'Oh, hello, dear. I\'m Mrs. Lark, the choir director.');
  await say(n, 'The storm blew away our festival decorations, and the choir children are so sad. Nobody feels like singing.');
  await say(n, 'Would you like to hear a true story from the Bible that always lifts my spirits?');
  var r0 = await readStory(PAUL_STORY, n);
  if (!r0.done) { await say(n, LATER); return; }
  await say(n, 'If Paul and Silas could sing in jail, we can sing after a storm! Will you help me write a festival song?');
  var r = await mixChallenge({ title: 'Festival Song', skills: ['rhyme', 'syllable'], need: 4 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Children, gather round! One, two, three...');
  hideDialog(); var dur = Sound.song() || 4; Game.notes(n.x, n.y, dur); await wait(dur * 1000 + 300);
  await say(n, 'Listen to that! The storm took our decorations, but it couldn\'t take our joy. Rejoice in the Lord always!');
  await giveFruit(3, 'joy');
};
TALK.hattie = async function (n) {
  if (q3('selfcontrol')) { await say(n, 'Every single pie made it to the feast! Thanks to you.'); await replay(n, 'Snowflake Catch', function () { return fireflyGame({ need: 8, theme: 'snow', harder: true }); }); return; }
  await say(n, 'Hello, sweetie! I\'m Hattie. I baked twenty pies for the Harvest Festival!');
  await say(n, 'But I have to run to the mill for more flour. Will you guard my pie table? No tasting until the feast!');
  hideDialog(); await narrate('Hattie hurries out the door. The pies smell sooo good. Apple... cherry... pumpkin...');
  while (true) {
    var c = await ask('me', 'What should I do?', ['Eat just one little bite', 'Wait for the feast']);
    if (c === 1) break;
    await narrate('You stop yourself. Athletes train hard to win a prize, and self-control is training for your heart!');
  }
  await narrate('You wait patiently by the table. Tick, tock...');
  await say(n, 'I\'m back! And every pie is still here? You have amazing self-control!');
  await say(n, 'Now, a festival game! Catch only the snowflake with the right answer. Stay calm and careful!');
  var r = await fireflyGame({ need: 8, theme: 'snow', harder: true });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Wonderful! You win the first slice at the feast!');
  await giveFruit(3, 'selfcontrol');
};
TALK.mabel = async function (n) {
  if (q3('peace')) { await say(n, 'Hugo and I are neighbors AND friends now. Peace is a wonderful thing.'); return; }
  if (!flag('c3_mabel')) {
    await say(n, 'Harrumph! Hugo down at Lower Farm keeps taking all the stream water for his pumpkins! My wheat is thirsty!');
    await say(n, 'That old water gate by the stream decides where the water goes. It\'s not fair!');
    setFlag('c3_mabel');
    if (!flag('c3_hugo')) await narrate('Maybe you should hear what Farmer Hugo thinks. Lower Cedar Farm is south of the stream.');
    else await narrate('Both farmers are upset about the water. Maybe you can fix the Water Gate fairly!');
    return;
  }
  await say(n, 'Have you looked at the Water Gate? It\'s by the stream, west of the bridge.');
};
TALK.hugo = async function (n) {
  if (q3('peace')) { await say(n, 'Pumpkin soup at Mabel\'s house tonight! Who would have thought?'); return; }
  if (!flag('c3_hugo')) {
    await say(n, 'Mabel says I take all the water? Hmph! My pumpkins hardly get any!');
    setFlag('c3_hugo');
    if (!flag('c3_mabel')) await narrate('Maybe you should hear what Farmer Mabel thinks, at Upper Cedar Farm north of the stream.');
    else await narrate('Both farmers are upset about the water. Maybe you can fix the Water Gate fairly!');
    return;
  }
  await say(n, 'The Water Gate is by the stream, west of the bridge. Can you make it fair?');
};
TALK.bea = async function (n) {
  if (q3('patience')) { await say(n, 'The honey is ready, sweet and golden! Patience is always worth it.'); await replay(n, 'Bee games', function () { return beesGame({ seconds: 8 }); }); return; }
  await say(n, 'Bzz! Hello! I\'m Bea the Beekeeper. I want to bring honey to the Harvest Festival.');
  await say(n, 'First, let\'s count the honeycomb frames in my hives. Each frame is a grid of little hexagons.');
  var r = await challenge({ title: 'Honeycomb Frames', skill: 'array', need: 3 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Now comes the hard part. To collect the honey, we have to wait for the bees to calm down. No rushing, no poking!');
  var r2 = await beesGame({ seconds: 8 });
  if (!r2.done) { await say(n, LATER); return; }
  await say(n, 'You did it! Now the honey has to drip into the jars. That takes time too. Can you work out when it will be ready?');
  var r3 = await challenge({ title: 'Honey Clock', skill: 'time', need: 2 });
  if (!r3.done) { await say(n, LATER); return; }
  await say(n, 'Golden, sweet honey, ready just in time. Patience makes everything sweeter!');
  await giveFruit(3, 'patience');
};
TALK.tom = async function (n) {
  if (q3('kindness')) { await say(n, 'Warm as toast in here, thanks to you! Use that shovel well.'); return; }
  if (!flag('c3_tomAsked')) {
    await say(n, 'Eh? Oh, hello, young one. I\'m Old Tom. I used to chop all my own wood, but my back is too sore now.');
    await say(n, 'Winter is coming fast up here, and I don\'t have enough firewood to stay warm.');
    var c = await ask('me', 'What should I do?', ['"I\'ll gather firewood for you!"', '"Sorry, I\'m busy."']);
    if (c === 1) await narrate('Hmm... we can help, so we should. Let\'s gather the wood!');
    await say(n, 'Bless you! There are bundles of firewood scattered around the woods. Four should do it.');
    setFlag('c3_tomAsked'); return;
  }
  var n2 = 0; for (var j = 0; j < 4; j++) if (flag('c3_wood' + j)) n2++;
  if (n2 < 4) { await say(n, 'You have ' + n2 + ' of 4 bundles. Keep looking around the woods!'); return; }
  await say(n, 'All four bundles! Help me stack them neatly by the fire.');
  var r = await challenge({ title: 'Stack the Wood', skill: 'mult', need: 3 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Now I\'ll be warm all winter! Here, take my old shovel. I heard there\'s a big snowdrift up at Whistle Pass.');
  setFlag('c3_shovel');
  await narrate('You got Old Tom\'s shovel! Now you can dig through snowdrifts.');
  await giveFruit(3, 'kindness');
};
TALK.greta = async function (n) {
  if (q3('goodness')) { await say(n, 'An honest helper is worth more than gold! Thank you, dear.'); return; }
  await say(n, 'Hello! I\'m Greta. I grind wheat into flour for the festival bread. Could you help me count my flour sacks?');
  var r = await challenge({ title: 'Estimate the Flour', skill: 'round', need: 3 });
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Thank you, dear! Here is your pay. Let\'s count it together.');
  var r2 = await challenge({ title: 'Count Your Pay', skill: 'money', need: 2 });
  if (!r2.done) { await say(n, LATER); return; }
  await narrate('Wait... Greta gave you a whole dollar too much! She didn\'t notice.');
  while (true) {
    var c = await ask('me', 'What should I do?', ['Keep the extra money', 'Give the extra back']);
    if (c === 1) break;
    await narrate('Hmm... it isn\'t yours. Goodness means being honest, even when it costs you something.');
  }
  await me('Greta, you gave me too much. Here is the extra dollar.');
  await say(n, 'Well, I never! Most folks would have kept it. Your honesty is a better gift than any flour!');
  await giveFruit(3, 'goodness');
};
TALK.ada = async function (n) {
  if (q3('faithfulness')) { await say(n, 'Cocoa hasn\'t left my side since you brought her home. You\'re a true friend!'); return; }
  if ((S.follower && S.follower.id === 'cocoa') || (flag('c3_cocoaFound') && !flag('c3_cocoaHome'))) {
    await say(n, 'COCOA! You found her! Oh, Cocoa, I missed you so much!');
    Game.unfollow({ x0: 39, y0: 55, x1: 49, y1: 61 }, 44, 56); setFlag('c3_cocoaHome');
    await say(n, 'You promised you would find her, and you did, even in those dark, scary caves. That\'s what a faithful friend does.');
    await giveFruit(3, 'faithfulness'); return;
  }
  if (!flag('c3_adaAsked')) {
    await say(n, '*sniff* My little goat Cocoa wandered into the Crystal Caves, and she won\'t come out!');
    await say(n, 'The caves are dark and twisty, and there are magic crystal doors inside. I\'m too scared to go alone.');
    var c = await ask('me', 'What should I say?', ['"I promise I\'ll find her!"', '"Good luck with that."']);
    if (c === 1) await narrate('Hmm... a friend sticks with you when things are hard. Let\'s help Ada.');
    await say(n, 'You promise? Thank you! The cave is in the cliffs to the north-east.');
    setFlag('c3_adaAsked'); return;
  }
  await say(n, 'Please find Cocoa! The Crystal Caves are in the north-east cliffs.');
};
TALK.timmy = async function (n) {
  if (q3('gentleness')) { await say(n, 'Biscuit is my best friend now! I give him apples every day.'); return; }
  if (!flag('c3_timmy')) {
    await say(n, 'That horse is SO big. I\'m scared of him!');
    await say(n, 'I want to ride in the festival parade, but I\'m too scared to even pat Biscuit.');
    await narrate('Maybe Gideon the stablehand can help you show Timmy how to be gentle with Biscuit.');
    setFlag('c3_timmy'); return;
  }
  await say(n, 'Is Gideon going to help? I\'m still a little scared...');
};
TALK.gideon = async function (n) {
  if (q3('gentleness')) { await say(n, 'Timmy and Biscuit are the best of friends now. Gentleness works wonders.'); return; }
  if (!flag('c3_timmy')) { await say(n, 'Howdy! Biscuit is the gentlest horse in Cedar Heights. He just gets nervous sometimes.'); return; }
  await say(n, 'Timmy\'s scared of Biscuit? Biscuit is a bit nervous too. Let\'s learn how to meet a horse the gentle way.');
  var r = await readStory(HORSE_STORY, n);
  if (!r.done) { await say(n, LATER); return; }
  await say(n, 'Now let\'s read the horse care chart together. Some words are squished together!');
  var r2 = await challenge({ title: 'Horse Care Chart', skill: 'grammar', need: 3 });
  if (!r2.done) { await say(n, LATER); return; }
  await say(n, 'Great! Now go show Timmy how to meet Biscuit. Biscuit is in the corral.');
  setFlag('c3_horseReady');
};
TALK.biscuit = async function () {
  if (q3('gentleness')) { await narrate('Biscuit nuzzles you and swishes his tail happily.'); return; }
  if (!flag('c3_horseReady')) { await narrate('Biscuit the horse stamps his hooves. He seems a little nervous.'); return; }
  while (true) {
    var c = await ask('me', 'How should I meet Biscuit?', ['Run up and shout "HI HORSE!"', 'Walk up slowly and speak softly']);
    if (c === 1) break;
    await narrate('Biscuit snorts and backs away! Loud and fast scared him. Let\'s be gentle.');
  }
  await narrate('You walk up slowly from the side. "Easy, Biscuit," you whisper. Biscuit sniffs your hand... and nuzzles you!');
  var timmy = NPC_BY_ID.timmy;
  await say(timmy, 'Whoa! Can I try? Slowly... softly...');
  await narrate('Timmy tiptoes over and gently pats Biscuit\'s neck. Biscuit lowers his big head and lets Timmy pet him.');
  await say(timmy, 'He LIKES me! I\'m not scared anymore!');
  await giveFruit(3, 'gentleness');
};
TALK.ivy = async function (n) {
  await say(n, pick(['Welcome to Cedar Lodge! Warm beds and hot cocoa.', 'Travelers come from all over for the Harvest Festival.', 'The lodge cat sleeps on the guests\' boots. Sorry!']));
  var c = await ask(n, 'Want a mountain puzzle? (⭐ stars)', ['Yes!', 'No, thanks']);
  if (c === 0) await mixChallenge({ title: 'Mountain Puzzles', skills: ['twostep', 'round', 'units'], need: 4 });
};

async function c3Ending() {
  hideDialog();
  setFlag('c3_feast'); refreshNPCs();
  Sound.bloom(); Game.confetti(8, 3);
  await wait(900);
  await narrate('The ninth basket is set on the table. The bells of Cedar Heights ring out. The Harvest Festival begins!');
  await narrate('The doors swing open... and in come friends from all over: Hopewell Valley, Harbor Light, and Cedar Heights!');
  var ruth = NPC_BY_ID.c_ruth;
  await say(ruth, '{name}! Look at this feast! Love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control, all right here on this table.');
  await say(ruth, 'Do you remember the seeds you planted in Hopewell? They grew into lights in Harbor Light, and now a harvest in Cedar Heights.');
  await say(ruth, 'Jesus said, "I am the vine. You are the branches. He who remains in me, and I in him, the same bears much fruit." (John 15:5)');
  await say(ruth, 'When we stay close to Jesus, good fruit keeps growing in us, season after season. And that fruit blesses everyone around us.');
  await say(NPC_BY_ID.lark, 'Everyone, let\'s sing!');
  hideDialog(); var d = Sound.song() || 4; Game.notes(8, 4, d); await wait(d * 1000 + 300);
  await say(NPC_BY_ID.c_elias, 'Let us give thanks!');
  await narrate('Everyone bows their heads and thanks God for the harvest, for friends, and for His good gifts. Then... the feast begins! Yum!');
  setFlag('c3_end');
  var total = 0, right = 0; for (var k in S.stats) { total += S.stats[k].a; right += S.stats[k].c; }
  var gemsAll = gemsFound(1) + gemsFound(2) + gemsFound(3), gemsTot = chapterGems(1).length + chapterGems(2).length + chapterGems(3).length;
  var card = openModal('seed');
  card.innerHTML = '<div class="seedreveal"><div class="glow">🌾</div><h2>The End!</h2><p>' + esc(S.name) + ' planted the seeds, lit the lanterns, and brought in the harvest. Well done, good and faithful friend!</p>' +
    '<p class="big">' + FRUITS.map(function (f) { return f.emoji; }).join(' ') + '</p>' +
    '<p>First-try answers: <b>' + right + '</b> · Stars: <b>⭐ ' + S.stars + '</b> · Star Gems: <b>' + gemsAll + '/' + gemsTot + '</b></p>' +
    '<p class="small">Keep exploring! Find every Star Gem, visit friends with Abe\'s wagon, buy hats, and practice anytime.</p><button class="btn big ok">Keep playing!</button></div>';
  Sound.fanfare(); Voice.speak('The End! Well done, good and faithful friend!');
  await new Promise(function (res) { onPress(card.querySelector('.ok'), function () { closeModal(); res(); }); });
}
