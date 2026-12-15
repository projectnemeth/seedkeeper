// ===== ui.js — dialogue, modals, menus =====
var UI = { busy: false, advance: null, choiceMode: false };

function playerLook() {
  var L = S.look;
  return { skin: L.skin, hair: L.hair, hairStyle: L.hairStyle, shirt: L.shirt, hat: L.hat };
}
function drawPortrait(cv, look) {
  var c = cv.getContext('2d');
  c.clearRect(0, 0, cv.width, cv.height);
  if (!look) return;
  noSmooth(c);
  var l2 = {}; for (var k in look) l2[k] = look[k]; l2.lying = false;
  c.drawImage(personSprite(l2, 'down', 0), 0, 0);
}
function fill(text) { return String(text).replace(/\{name\}/g, S.name); }

function showDialogBox(who) {
  var d = $('dialog');
  d.className = 'show';
  var pc = $('portrait'), nm = $('dname');
  if (who === 'me') { drawPortrait(pc, playerLook()); nm.textContent = S.name; pc.style.display = ''; }
  else if (who && who.look) { drawPortrait(pc, who.look); nm.textContent = who.name; pc.style.display = ''; }
  else { pc.style.display = 'none'; nm.textContent = who && who.name ? who.name : ''; }
  $('dchoices').innerHTML = '';
}
function hideDialog() { $('dialog').className = ''; UI.advance = null; }

function say(who, text) {
  text = fill(text);
  return new Promise(function (resolve) {
    showDialogBox(who);
    var tEl = $('dtext'), i = 0, timer = null, done = false;
    $('dnext').style.visibility = 'hidden';
    tEl.innerHTML = '';
    var plain = text;
    function finishTyping() { if (timer) clearInterval(timer); timer = null; done = true; tEl.innerHTML = plain; $('dnext').style.visibility = 'visible'; }
    timer = setInterval(function () {
      i += 1;
      if (plain.charAt(i - 1) === '<') { var close = plain.indexOf('>', i); if (close > 0) i = close + 1; }
      tEl.innerHTML = plain.slice(0, i);
      if (i % 3 === 0) Sound.blip();
      if (i >= plain.length) finishTyping();
    }, 24);
    UI.lastSpeech = plain;
    Voice.speak(plain);
    UI.advance = function () {
      if (!done) { finishTyping(); return; }
      UI.advance = null;
      resolve();
    };
  });
}
function ask(who, text, choices) {
  text = fill(text);
  return new Promise(function (resolve) {
    showDialogBox(who);
    $('dtext').innerHTML = text;
    $('dnext').style.visibility = 'hidden';
    UI.lastSpeech = text + ' ' + choices.join('. ');
    Voice.speak(text);
    var box = $('dchoices');
    UI.advance = null;
    choices.forEach(function (ch, idx) {
      var b = el('button', 'btn choice', esc(fill(ch)));
      onPress(b, function (e) { if (e && e.stopPropagation) e.stopPropagation(); Sound.tap(); box.innerHTML = ''; resolve(idx); });
      box.appendChild(b);
    });
  });
}
function narrate(text) { return say(null, text); }

var _modalStack = 0;
function openModal(cls) {
  var m = $('modal');
  m.className = 'show';
  $('dialog').className = '';
  var card = $('mcard');
  card.className = 'card ' + (cls || '');
  card.innerHTML = '';
  card.scrollTop = 0;
  _modalStack = 1;
  return card;
}
function closeModal() { $('modal').className = ''; $('mcard').innerHTML = ''; _modalStack = 0; }
function modalOpen() { return _modalStack > 0; }

var _toastT = null;
function toast(msg) {
  var t = $('toast'); t.innerHTML = msg; t.className = 'show';
  if (_toastT) clearTimeout(_toastT);
  _toastT = setTimeout(function () { t.className = ''; }, 2200);
}
var _bannerT = null;
function banner(text) {
  var b = $('banner'); b.textContent = text; b.className = 'show';
  if (_bannerT) clearTimeout(_bannerT);
  _bannerT = setTimeout(function () { b.className = ''; }, 2400);
}
var CH_ICON = { 1: '🌱', 2: '🏮', 3: '🌾' };
var CH_NAME = { 1: 'Hopewell Valley', 2: 'Harbor Light', 3: 'Cedar Heights' };
function curChapter() { return (LV && LV.chapter) || 1; }
function updateHUD() {
  var ch = curChapter();
  $('hudSeeds').innerHTML = CH_ICON[ch] + ' ' + chEarnedCount(ch) + '/9';
  $('hudGems').innerHTML = '💎 ' + gemsFound(ch) + '/' + chapterGems(ch).length;
  $('hudStars').innerHTML = '⭐ ' + S.stars;
}
function runScript(fn) {
  if (UI.busy) return Promise.resolve();
  UI.busy = true;
  document.body.className = document.body.className.replace(/\s*scripting/g, '') + ' scripting';
  Game.stopMoving();
  return Promise.resolve().then(fn).catch(function (e) { if (window.console) console.error(e); }).then(function () {
    hideDialog();
    UI.busy = false;
    document.body.className = document.body.className.replace(/\s*scripting/g, '');
    updateHUD(); saveGame();
  });
}

// ---------- Journal ----------
function chUnlocked(ch) { return ch === 1 || (ch === 2 && flag('ending')) || (ch === 3 && flag('c2_end')); }
function openJournal(tab) {
  if (UI.busy) return;
  UI.busy = true;
  Game.stopMoving();
  var card = openModal('journal');
  card.innerHTML = '<div class="tabs"><button data-t="quests">📜 Quests</button><button data-t="seeds">🍎 Fruit</button><button data-t="map">🗺️ Map</button><button data-t="gems">💎 Gems</button><button class="close">✕</button></div><div class="tabbody"></div>';
  var body = card.querySelector('.tabbody');
  function show(t) {
    var btns = card.querySelectorAll('.tabs button[data-t]');
    for (var i = 0; i < btns.length; i++) btns[i].className = btns[i].getAttribute('data-t') === t ? 'on' : '';
    if (t === 'quests') body.innerHTML = questListHTML();
    if (t === 'seeds') { body.innerHTML = seedsHTML(); wireSeedCards(body); }
    if (t === 'gems') body.innerHTML = gemsHTML();
    if (t === 'map') { body.innerHTML = '<h3>' + esc(LV.interior ? (LEVELS[LV.parent].name + ': ' + LV.name) : LV.name) + '</h3><div class="mapwrap"><canvas id="minimap"></canvas></div><p class="small">⭐ = you &nbsp; ❗ = someone needs help &nbsp; 💬 = in progress</p>'; drawMiniMap($('minimap')); }
  }
  var bs = card.querySelectorAll('.tabs button[data-t]');
  for (var i = 0; i < bs.length; i++) (function (b) { onPress(b, function () { Sound.tap(); show(b.getAttribute('data-t')); }); })(bs[i]);
  onPress(card.querySelector('.close'), function () { closeModal(); UI.busy = false; Voice.stop(); });
  show(tab || 'quests');
}
function questListHTML() {
  var ch = curChapter(), list = ch === 1 ? QUESTS : (CH_QUESTS[ch] || []);
  var word = { 1: 'Seed', 2: 'Lantern', 3: 'Harvest Basket' }[ch];
  var h = '<h3>Chapter ' + ch + ': ' + CH_NAME[ch] + '</h3><ul class="quests">';
  for (var i = 0; i < list.length; i++) {
    var q = list[i], st = q.status();
    var icon = st === 'done' ? '✅' : (st === 'active' ? '💬' : '❗');
    h += '<li class="' + st + '"><span class="qi">' + icon + '</span><div><b>' + FRUITS[q.fruit].emoji + ' ' + esc(q.title) + '</b><br><span class="small">' + esc(st === 'done' ? 'Done! You earned the ' + word + ' of ' + FRUITS[q.fruit].name + '.' : q.hint()) + '</span></div></li>';
  }
  return h + '</ul>';
}
function verseFor(ch, id) { return ch === 1 ? VERSES[id] : (ch === 2 ? VERSES2[id] : VERSES3[id]); }
function seedsHTML() {
  var h = '<p class="verse">“But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.” <i>Galatians 5:22-23 (WEB)</i></p>';
  for (var ch = 1; ch <= 3; ch++) {
    if (!chUnlocked(ch)) continue;
    h += '<h3>' + CH_ICON[ch] + ' Chapter ' + ch + ': ' + CH_NAME[ch] + '</h3><div class="seedgrid">';
    for (var i = 0; i < FRUITS.length; i++) {
      var f = FRUITS[i], have = chHas(ch, f.id), placed = chPlaced(ch, f.id);
      h += '<button class="seedcard ' + (have ? 'have' : 'no') + '" data-i="' + i + '" data-c="' + ch + '"><span class="emo">' + (have ? f.emoji : '❔') + '</span><span>' + f.name + '</span>' + (placed ? '<span class="tag">' + ({ 1: 'planted', 2: 'lit', 3: 'on the table' }[ch]) + '</span>' : (have ? '<span class="tag go">' + ({ 1: 'plant me!', 2: 'light me!', 3: 'bring me!' }[ch]) + '</span>' : '')) + '</button>';
    }
    h += '</div>';
  }
  return h;
}
function wireSeedCards(body) {
  var cards = body.querySelectorAll('.seedcard.have');
  for (var i = 0; i < cards.length; i++) (function (cd) {
    onPress(cd, function () {
      var f = FRUITS[+cd.getAttribute('data-i')], ch = +cd.getAttribute('data-c'), v = verseFor(ch, f.id);
      var word = { 1: 'Seed', 2: 'Lantern', 3: 'Harvest' }[ch];
      body.innerHTML = '<div class="versecard"><div class="emo big">' + f.emoji + '</div><h3>The ' + word + ' of ' + f.name + '</h3><p class="verse">“' + v.text + '”<br><i>' + v.ref + ' (WEB)</i></p><p>' + v.lesson + '</p><button class="btn back">◀ Back</button></div>';
      Voice.speak('The ' + word + ' of ' + f.name + '. ' + v.text + ' ' + v.lesson, true);
      onPress(body.querySelector('.back'), function () { body.innerHTML = seedsHTML(); wireSeedCards(body); Voice.stop(); });
    });
  })(cards[i]);
}
function gemsHTML() {
  var h = '<p class="small">Star Gems are hidden all over, even inside buildings! Each one shares a fun fact about God\'s world.</p>';
  for (var ch = 1; ch <= 3; ch++) {
    if (!chUnlocked(ch)) continue;
    var list = chapterGems(ch);
    h += '<h3>' + CH_NAME[ch] + ' (' + gemsFound(ch) + '/' + list.length + ')</h3><ul class="gems">';
    for (var i = 0; i < list.length; i++) h += '<li>' + (S.gems[list[i].key] ? '💎 ' + esc(list[i].gem.fact) : '❔ <span class="small">Not found yet… keep exploring!</span>') + '</li>';
    h += '</ul>';
  }
  return h;
}
function drawMiniMap(cv) {
  var maxW = Math.min(560, window.innerWidth - 60), maxH = Math.max(200, window.innerHeight * 0.55);
  var sc = Math.max(2, Math.min(Math.floor(maxW / MAP_W), Math.floor(maxH / MAP_H)));
  cv.width = MAP_W * sc; cv.height = MAP_H * sc;
  var c = cv.getContext('2d');
  var col = {};
  col[T.WATER] = '#4aa6e0'; col[T.LILY] = '#4aa6e0'; col[T.BROKEN] = '#4aa6e0'; col[T.DEEP] = '#2f7fc4'; col[T.TIDE] = '#2f7fc4'; col[T.BOAT] = '#2f7fc4'; col[T.FALLS] = '#6cc0ee';
  col[T.SAND] = '#f0dca0'; col[T.PALM] = '#3f9b3b'; col[T.PATH] = '#e0c084'; col[T.BRIDGE] = '#b07a40'; col[T.DOCK] = '#b98a52'; col[T.NETS] = '#b98a52'; col[T.LANTERN] = '#ffd93b';
  col[T.TREE] = '#2f7a2e'; col[T.PINE] = '#22603a'; col[T.SPINE] = '#2b6a4a'; col[T.APPLE] = '#3f8f2e'; col[T.BUSH] = '#4fae46'; col[T.PLAZA] = '#ddd5c4'; col[T.BLOCK] = '#6b4526';
  col[T.PLOT] = '#7a4e2c'; col[T.FENCE] = '#a06a3a'; col[T.DARK] = '#64a646'; col[T.FOUNTAIN] = '#4aa6e0'; col[T.CLIFF] = '#8a7058'; col[T.CAVE] = '#2a2230'; col[T.SNOW] = '#eef4fb';
  col[T.ICE] = '#bfe2f5'; col[T.SNOWDRIFT] = '#ffffff'; col[T.WHEAT] = '#e8c96a'; col[T.SOIL] = '#8a5a35'; col[T.PUMPKIN] = '#e8761c'; col[T.CAVEF] = '#5a5266'; col[T.CAVEW] = '#2a2432';
  col[T.CRYST] = '#5ad2ff'; col[T.CDOOR] = '#b98cff'; col[T.LHWALL] = '#d8433a'; col[T.FLOOR] = '#c8955a'; col[T.TILEF] = '#e9e2d0'; col[T.RUG] = '#b83a3a'; col[T.MAT] = '#e8c060';
  for (var y = 0; y < MAP_H; y++) for (var x = 0; x < MAP_W; x++) {
    var t = tget(x, y), cc = col[t];
    if (!cc) cc = (t >= T.ROOF && t < T.EAVE + 6) ? ROOF_COLORS[(t - T.ROOF) % 10][0] : ((t >= T.WALL && t <= T.SWIN) ? '#f3e4c6' : (t >= T.IWALL && t <= T.IWIN ? '#5a3a22' : (SOLID[t] && LV.interior ? '#8a5a2c' : '#7fc650')));
    c.fillStyle = cc; c.fillRect(x * sc, y * sc, sc, sc);
  }
  c.font = 'bold ' + Math.max(10, sc * 2.4) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (var i = 0; i < NPCS.length; i++) {
    var n = NPCS[i]; if (n.hidden) continue;
    var st = npcIndicator(n);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(n.x * sc + sc / 2, n.y * sc + sc / 2, Math.max(2, sc * 0.9), 0, Math.PI * 2); c.fill();
    c.fillStyle = '#333'; c.beginPath(); c.arc(n.x * sc + sc / 2, n.y * sc + sc / 2, Math.max(1, sc * 0.5), 0, Math.PI * 2); c.fill();
    if (st) c.fillText(st === '!' ? '❗' : '💬', n.x * sc + sc / 2, n.y * sc - sc * 1.2);
  }
  for (var k in DOORS) { var L = LEVELS[DOORS[k]], ind = null; if (!L) continue;
    for (var j = 0; j < L.npcs.length; j++) { var nn = L.npcs[j]; if (nn.showIf && !nn.showIf()) continue; var s2 = npcIndicator(nn); if (s2 === '!') { ind = '!'; break; } if (s2) ind = s2; }
    if (ind) { var p = k.split(','); c.fillText(ind === '!' ? '❗' : '💬', +p[0] * sc + sc / 2, +p[1] * sc - sc * 0.8); } }
  var pp = Game.playerPos();
  c.fillText('⭐', pp.x * sc + sc / 2, pp.y * sc + sc / 2);
  var labels = LV.mapLabels || [];
  c.font = 'bold ' + Math.max(9, sc * 1.8) + 'px sans-serif';
  for (var l = 0; l < labels.length; l++) { c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillText(labels[l][0], labels[l][1] * sc + 1, labels[l][2] * sc + 1); c.fillStyle = '#fff'; c.fillText(labels[l][0], labels[l][1] * sc, labels[l][2] * sc); }
}

// ---------- Parent corner ----------
function openParentGate() {
  if (UI.busy) return;
  UI.busy = true; Game.stopMoving();
  var card = openModal('parent');
  card.innerHTML = '<h2>Grown-ups only</h2><p>Press and hold the button for 3 seconds.</p><button class="btn big hold">Hold me <span class="bar"><span></span></span></button><button class="btn ghost close">Cancel</button>';
  var hold = card.querySelector('.hold'), bar = card.querySelector('.bar span'), timer = null, start = 0;
  function tick() { var p = Math.min(1, (Date.now() - start) / 3000); bar.style.width = (p * 100) + '%'; if (p >= 1) { clearInterval(timer); timer = null; openParent(card); } }
  onPress(hold, function () { start = Date.now(); if (timer) clearInterval(timer); timer = setInterval(tick, 50); }, function () { if (timer) { clearInterval(timer); timer = null; bar.style.width = '0'; } });
  onPress(card.querySelector('.close'), function () { if (timer) clearInterval(timer); closeModal(); UI.busy = false; });
}
function openParent(card) {
  var rows = '', k, total = 0, right = 0;
  for (k in S.stats) { var st = S.stats[k]; total += st.a; right += st.c; rows += '<tr><td>' + (SKILL_NAMES[k] || k) + '</td><td>' + st.c + ' / ' + st.a + '</td><td>' + (st.a ? Math.round(100 * st.c / st.a) : 0) + '%</td></tr>'; }
  if (!rows) rows = '<tr><td colspan="3">No answers yet. Go play!</td></tr>';
  var mins = Math.round(S.playTime / 60);
  card.innerHTML = '<h2>Parent Corner</h2>' +
    '<div class="setrow"><span>Grade level</span><span><button class="btn small g" data-g="2">2nd</button><button class="btn small g" data-g="3">3rd</button></span></div>' +
    '<div class="setrow"><span>Read text aloud</span><button class="btn small tgl ra"></button></div>' +
    '<div class="setrow"><span>Sound effects</span><button class="btn small tgl snd"></button></div>' +
    '<div class="setrow"><span>Test read-aloud<br><span class="small vstat"></span></span><button class="btn small vtest">🔊 Test</button></div>' +
    '<h3>Progress</h3><p class="small">Played about ' + mins + ' min · ' + right + ' of ' + total + ' answered right on the first try · ⭐ ' + S.stars + '</p>' +
    '<table class="stats"><tr><th>Skill</th><th>First-try right</th><th></th></tr>' + rows + '</table>' +
    '<h3>Install on iPad</h3><p class="small">Open this page in Safari, tap the Share button, then “Add to Home Screen.” It then opens full-screen and works offline.</p>' +
    '<div class="setrow"><span>Start a brand-new adventure</span><button class="btn small danger reset">Erase save</button></div>' +
    '<button class="btn big close">Done</button>';
  function refresh() {
    var gs = card.querySelectorAll('.g'); for (var i = 0; i < gs.length; i++) gs[i].className = 'btn small g' + (+gs[i].getAttribute('data-g') === S.grade ? ' on' : '');
    card.querySelector('.ra').textContent = S.readAloud ? 'On' : 'Off'; card.querySelector('.ra').className = 'btn small tgl ra' + (S.readAloud ? ' on' : '');
    card.querySelector('.snd').textContent = S.sound ? 'On' : 'Off'; card.querySelector('.snd').className = 'btn small tgl snd' + (S.sound ? ' on' : '');
  }
  var gs = card.querySelectorAll('.g');
  for (var i = 0; i < gs.length; i++) (function (b) { onPress(b, function () { S.grade = +b.getAttribute('data-g'); saveGame(); refresh(); }); })(gs[i]);
  onPress(card.querySelector('.ra'), function () { S.readAloud = !S.readAloud; if (!S.readAloud) Voice.stop(); saveGame(); refresh(); });
  onPress(card.querySelector('.snd'), function () { S.sound = !S.sound; saveGame(); refresh(); });
  var vt = card.querySelector('.vtest');
  card.querySelector('.vstat').textContent = Voice.status();
  vt.addEventListener('click', function () { Voice.test(); setTimeout(function () { card.querySelector('.vstat').textContent = Voice.status(); }, 800); });
  vt.addEventListener('touchend', function (e) { e.preventDefault(); Voice.test(); setTimeout(function () { card.querySelector('.vstat').textContent = Voice.status(); }, 800); }, { passive: false });
  var resetArmed = false;
  onPress(card.querySelector('.reset'), function () {
    var b = card.querySelector('.reset');
    if (!resetArmed) { resetArmed = true; b.textContent = 'Tap again to erase'; return; }
    clearGame(); location.reload();
  });
  onPress(card.querySelector('.close'), function () { closeModal(); UI.busy = false; });
  refresh();
}

// ---------- Shop (hats) ----------
function openShop() {
  return new Promise(function (resolve) {
    var card = openModal('shop');
    function render() {
      var h = '<h2>🎩 Silas\'s Hat Shop</h2><p>You have <b>⭐ ' + S.stars + '</b> stars. Earn stars by answering right on the first try!</p><div class="hats">';
      for (var i = 0; i < HATS.length; i++) {
        var hat = HATS[i], own = !!S.hats[hat.id], worn = S.look.hat === i;
        h += '<div class="hat"><canvas data-i="' + i + '" width="16" height="18"></canvas><b>' + hat.name + '</b>' +
          (own ? '<button class="btn small wear" data-i="' + i + '">' + (worn ? 'Take off' : 'Wear') + '</button>' :
            '<button class="btn small buy" data-i="' + i + '"' + (S.stars < hat.cost ? ' disabled' : '') + '>⭐ ' + hat.cost + '</button>') + '</div>';
      }
      h += '</div><button class="btn big close">Thanks, Silas!</button>';
      card.innerHTML = h;
      var cvs = card.querySelectorAll('canvas');
      for (var j = 0; j < cvs.length; j++) { var lk = playerLook(); lk.hat = +cvs[j].getAttribute('data-i'); drawPortrait(cvs[j], lk); }
      var buys = card.querySelectorAll('.buy');
      for (var b = 0; b < buys.length; b++) (function (btn) { onPress(btn, function () { var hh = HATS[+btn.getAttribute('data-i')]; if (S.stars < hh.cost) return; S.stars -= hh.cost; S.hats[hh.id] = true; S.look.hat = +btn.getAttribute('data-i'); Sound.gem(); saveGame(); updateHUD(); render(); }); })(buys[b]);
      var wears = card.querySelectorAll('.wear');
      for (var w = 0; w < wears.length; w++) (function (btn) { onPress(btn, function () { var idx = +btn.getAttribute('data-i'); S.look.hat = S.look.hat === idx ? -1 : idx; Sound.tap(); saveGame(); render(); }); })(wears[w]);
      onPress(card.querySelector('.close'), function () { closeModal(); resolve(); });
    }
    render();
  });
}

// ---------- Practice board ----------
function openPractice() {
  return new Promise(function (resolve) {
    var card = openModal('practice');
    var skills = [['add', '➕ Adding'], ['sub', '➖ Subtracting'], ['mult', '✖️ Multiplying'], ['div', '➗ Dividing'], ['time', '🕐 Telling Time'], ['money', '💰 Money'], ['frac', '🍕 Fractions'], ['place', '💯 Place Value'], ['compare', '⚖️ Bigger or Smaller'], ['skip', '🔢 Patterns'], ['rhyme', '🎵 Rhymes'], ['words', '📚 Word Meanings'], ['read', '📖 Story Time'], ['spell', '🔤 Spelling'], ['firefly', '✨ Firefly Catch'], ['syllable', '👏 Syllables'], ['measure', '📏 Measuring'], ['graph', '📊 Graphs'], ['array', '🔲 Arrays & Area'], ['round', '🎯 Rounding'], ['units', '⏱️ Units'], ['grammar', '✏️ Word Builders'], ['twostep', '📝 Two-Step Problems']];
    var h = '<h2>📋 Practice Board</h2><p>Pick anything to practice. Earn ⭐ stars for Silas\'s hat shop!</p><div class="skillgrid">';
    for (var i = 0; i < skills.length; i++) h += '<button class="btn skill" data-s="' + skills[i][0] + '">' + skills[i][1] + '</button>';
    h += '</div><button class="btn ghost close">Close</button>';
    card.innerHTML = h;
    var bs = card.querySelectorAll('.skill');
    for (var j = 0; j < bs.length; j++) (function (b) {
      onPress(b, function () {
        var s = b.getAttribute('data-s');
        var p;
        if (s === 'read') p = readingChallenge(null);
        else if (s === 'spell') p = spellChallenge({ title: 'Spelling', need: 4 });
        else if (s === 'firefly') p = fireflyGame({ need: 6 });
        else p = challenge({ title: SKILL_NAMES[s] || 'Practice', skill: s, need: 5 });
        p.then(function () { resolve(); });
      });
    })(bs[j]);
    onPress(card.querySelector('.close'), function () { closeModal(); resolve(); });
  });
}

// ---------- Title & character creator ----------
function showTitle() {
  var t = $('title');
  t.className = 'show';
  var tt = $('titleTree');
  if (tt) { var tc = tt.getContext('2d'); tc.clearRect(0, 0, 48, 64); tc.drawImage(greatTreeSprite(3), 0, 0); }
  var saved = loadGame();
  var box = $('titleButtons');
  box.innerHTML = '';
  if (saved) {
    var chN = saved.level && LEVELS[saved.level] ? LEVELS[saved.level].chapter : 1;
    var cont = el('button', 'btn big', '▶ Continue (' + esc(saved.name) + ', Chapter ' + chN + ')');
    onPress(cont, function () { S = saved; t.className = ''; Game.start(false); });
    box.appendChild(cont);
  }
  var nw = el('button', 'btn big' + (saved ? ' ghost' : ''), saved ? 'New Adventure' : '▶ Start Adventure');
  onPress(nw, function () {
    if (saved && !nw._armed) { nw._armed = true; nw.textContent = 'Tap again (erases old save)'; return; }
    S = newState(); t.className = ''; showCreator();
  });
  box.appendChild(nw);
}
function showCreator() {
  var card = openModal('creator');
  var L = S.look;
  card.innerHTML = '<h2>Who are you?</h2>' +
    '<div class="creator"><canvas id="cprev" width="16" height="18"></canvas><div class="copts">' +
    '<label>Your name<input id="cname" maxlength="12" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Type your name"></label>' +
    '<div class="crow"><span>Skin</span><div class="sw" data-k="skin"></div></div>' +
    '<div class="crow"><span>Hair</span><div class="sw" data-k="hair"></div></div>' +
    '<div class="crow"><span>Style</span><div class="sw" data-k="hairStyle"></div></div>' +
    '<div class="crow"><span>Shirt</span><div class="sw" data-k="shirt"></div></div>' +
    '<div class="crow"><span>Grade</span><div class="sw" data-k="grade"></div></div>' +
    '</div></div><button class="btn big go">Begin! 🌱</button>';
  var prev = $('cprev');
  function redraw() { drawPortrait(prev, playerLook()); }
  var defs = { skin: SKINS, hair: HAIRS.slice(0, 6), hairStyle: ['Short', 'Long', 'Bun'], shirt: SHIRTS, grade: ['2nd', '3rd'] };
  var sws = card.querySelectorAll('.sw');
  for (var i = 0; i < sws.length; i++) (function (box) {
    var k = box.getAttribute('data-k'), arr = defs[k];
    arr.forEach(function (v, idx) {
      var isColor = v.charAt(0) === '#';
      var b = el('button', 'swatch' + (isColor ? '' : ' word'), isColor ? '' : v);
      if (isColor) b.style.background = v;
      var val = k === 'hairStyle' ? [0, 1, 3][idx] : (k === 'grade' ? idx + 2 : idx);
      b._val = val;
      onPress(b, function () {
        if (k === 'grade') S.grade = val; else L[k] = val;
        Sound.tap(); mark(); redraw();
      });
      box.appendChild(b);
    });
  })(sws[i]);
  function mark() {
    for (var i = 0; i < sws.length; i++) {
      var k = sws[i].getAttribute('data-k'), cur = k === 'grade' ? S.grade : L[k];
      var bs = sws[i].children; for (var j = 0; j < bs.length; j++) bs[j].className = bs[j].className.replace(' on', '') + (bs[j]._val === cur ? ' on' : '');
    }
  }
  mark(); redraw();
  onPress(card.querySelector('.go'), function () {
    var nm = ($('cname').value || '').replace(/[<>]/g, '').trim();
    if (!nm) { $('cname').focus(); $('cname').placeholder = 'Type your name first!'; return; }
    S.name = nm.charAt(0).toUpperCase() + nm.slice(1);
    closeModal(); saveGame(); Game.start(true);
  });
  // let the input get focus normally (onPress prevents default on buttons only)
}
