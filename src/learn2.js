// ===== learn2.js — more skills for chapters 2-3, plus the patience (bees) game and chapter rewards =====
var SYL = [['cat', 1], ['sun', 1], ['boat', 1], ['fish', 1], ['jump', 1], ['ship', 1], ['crab', 1], ['apple', 2], ['happy', 2], ['ocean', 2], ['pencil', 2], ['rabbit', 2], ['candle', 2], ['seashell', 2],
  ['lighthouse', 2], ['mountain', 2], ['honey', 2], ['butterfly', 3], ['banana', 3], ['dinosaur', 3], ['elephant', 3], ['family', 3], ['tomato', 3], ['pelican', 3], ['strawberry', 3],
  ['alligator', 4], ['watermelon', 4], ['caterpillar', 4], ['helicopter', 4], ['avocado', 4]];
GEN.syllable = function (g) {
  var pool = SYL.filter(function (w) { return g >= 3 || w[1] <= 3; }), w = pick(pool);
  var q = numMC('syllable', 'Clap it out! How many syllables (beats) are in<br><span class="big">' + w[0].toUpperCase() + '</span>?', w[1], { say: 'How many syllables are in ' + w[0] + '?', hint: 'Clap once for each beat, like but-ter-fly: 3 claps!', min: 1, max: 4, extra: [1, 2, 3, 4] });
  q.choices = ['1', '2', '3', '4'];
  return q;
};
function visRuler(start, len, unit, thing) {
  return function (c, w, h) {
    var max = unit === 'cm' ? 15 : 10, pad = 16, step = (w - pad * 2) / max, ry = h * 0.62;
    c.fillStyle = '#ffe08a'; c.fillRect(pad - 6, ry, w - pad * 2 + 12, 34); c.strokeStyle = '#b08a2a'; c.lineWidth = 2; c.strokeRect(pad - 6, ry, w - pad * 2 + 12, 34);
    c.fillStyle = '#3a2a10'; c.textAlign = 'center'; c.textBaseline = 'top'; c.font = 'bold 12px sans-serif';
    for (var i = 0; i <= max; i++) { var x = pad + i * step; c.fillRect(x, ry, 2, 14); c.fillText(String(i), x + 1, ry + 16); if (i < max) c.fillRect(x + step / 2, ry, 1, 7); }
    var x0 = pad + start * step, x1 = pad + (start + len) * step, y = ry - 26;
    if (thing === 'fish') { c.fillStyle = '#7fb3d5'; c.beginPath(); c.ellipse((x0 + x1) / 2 - 6, y + 10, (x1 - x0) / 2 - 6, 11, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(x1 - 14, y + 10); c.lineTo(x1, y); c.lineTo(x1, y + 20); c.fill(); c.fillStyle = '#222'; c.fillRect(x0 + 6, y + 7, 3, 3); }
    else if (thing === 'plank') { c.fillStyle = '#b07a40'; c.fillRect(x0, y + 2, x1 - x0, 16); c.fillStyle = '#8a5a2c'; c.fillRect(x0, y + 8, x1 - x0, 2); }
    else { c.fillStyle = '#f2c94c'; c.fillRect(x0, y + 4, x1 - x0 - 10, 12); c.fillStyle = '#f5d0a0'; c.beginPath(); c.moveTo(x1 - 10, y + 4); c.lineTo(x1, y + 10); c.lineTo(x1 - 10, y + 16); c.fill(); c.fillStyle = '#ff8fa0'; c.fillRect(x0, y + 4, 6, 12); }
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.setLineDash && c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, ry); c.moveTo(x1, y); c.lineTo(x1, ry); c.stroke(); c.setLineDash && c.setLineDash([]);
  };
}
GEN.measure = function (g) {
  var unit = g >= 3 && Math.random() < 0.4 ? 'cm' : 'inches', max = unit === 'cm' ? 15 : 10;
  var start = g >= 3 && Math.random() < 0.45 ? randInt(1, 3) : 0, len = randInt(2, max - start - 1), thing = pick(['pencil', 'fish', 'plank']);
  return numMC('measure', 'How long is the ' + thing + '?' + (start ? '<br><span class="small">Careful, it does not start at 0!</span>' : '') + '<br><span class="small">(in ' + unit + ')</span>', len,
    { visual: visRuler(start, len, unit, thing), say: 'How long is the ' + thing + ' in ' + unit + '?', min: 1, extra: start ? [start + len, len + 1] : [len + 1, len - 1], hint: start ? 'Count the spaces from where it starts to where it ends.' : 'Look at the number where the end of the ' + thing + ' lines up.' });
};
function visBars(cats, vals, step) {
  return function (c, w, h) {
    var maxV = Math.max.apply(null, vals), top = Math.ceil((maxV + 1) / step) * step, gx = 34, gw = w - gx - 10, gh = h - 40;
    c.font = '11px sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
    for (var v = 0; v <= top; v += step) { var y = 8 + gh - gh * v / top; c.fillStyle = '#c9b98a'; c.fillRect(gx, y, gw, 1); c.fillStyle = '#5a4a40'; c.fillText(String(v), gx - 4, y); }
    var bw = gw / cats.length, cols = ['#4f7fd0', '#e8761c', '#3cb371', '#9b59d0'];
    c.textAlign = 'center'; c.textBaseline = 'top'; c.font = 'bold 12px sans-serif';
    for (var i = 0; i < cats.length; i++) {
      var bh = gh * vals[i] / top, bx = gx + i * bw + bw * 0.2;
      c.fillStyle = cols[i % 4]; c.fillRect(bx, 8 + gh - bh, bw * 0.6, bh);
      c.fillStyle = '#2a2222'; c.fillText(cats[i], bx + bw * 0.3, 12 + gh);
    }
  };
}
GEN.graph = function (g) {
  var sets = [['Crabs', 'Fish', 'Shells', 'Stars'], ['Apples', 'Pears', 'Plums', 'Figs'], ['Goats', 'Sheep', 'Cows', 'Hens']];
  var cats = pick(sets).slice(0, g >= 3 ? 4 : 3), step = g >= 3 ? 2 : 1, vals = [];
  for (var i = 0; i < cats.length; i++) { var v; do { v = randInt(1, g >= 3 ? 9 : 8) * step; } while (vals.indexOf(v) >= 0); vals.push(v); }
  var vis = visBars(cats, vals, step), t = rand(3), a = rand(cats.length), b = (a + 1 + rand(cats.length - 1)) % cats.length;
  if (t === 0) return numMC('graph', 'Look at the graph. How many <b>' + cats[a].toLowerCase() + '</b> are there?', vals[a], { visual: vis, say: 'How many ' + cats[a] + ' are there?', min: 0, hint: 'Find the top of the bar, then look across to the numbers.' + (step > 1 ? ' Each line counts by ' + step + '!' : ''), extra: [vals[a] + step, vals[a] - step] });
  if (t === 1) { var hi = vals[a] > vals[b] ? a : b, lo = hi === a ? b : a; return numMC('graph', 'How many more <b>' + cats[hi].toLowerCase() + '</b> than <b>' + cats[lo].toLowerCase() + '</b>?', vals[hi] - vals[lo], { visual: vis, say: 'How many more ' + cats[hi] + ' than ' + cats[lo] + '?', min: 0, hint: 'Subtract: ' + vals[hi] + ' − ' + vals[lo] + '.', extra: [vals[hi] + vals[lo]] }); }
  var mi = vals.indexOf(Math.max.apply(null, vals));
  return wordMC('graph', 'Which one has the <b>most</b>?', cats[mi], cats.filter(function (c2, i2) { return i2 !== mi; }), { visual: vis, say: 'Which one has the most?', hint: 'Find the tallest bar.' });
};
function visGrid(r, cN, labels) {
  return function (c, w, h) {
    var s = Math.min((w - 60) / cN, (h - 30) / r, 26), ox = (w - s * cN) / 2, oy = (h - s * r) / 2;
    for (var y = 0; y < r; y++) for (var x = 0; x < cN; x++) { c.fillStyle = (x + y) % 2 ? '#9be15d' : '#7fcf45'; c.fillRect(ox + x * s, oy + y * s, s - 1, s - 1); }
    c.strokeStyle = '#2f7a2e'; c.lineWidth = 2; c.strokeRect(ox - 1, oy - 1, s * cN + 1, s * r + 1);
    if (labels) { c.fillStyle = '#2a2222'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(cN + '', ox + s * cN / 2, oy - 3); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(r + '', ox - 6, oy + s * r / 2); }
  };
}
GEN.array = function (g) {
  var r, cN;
  if (g <= 2) { r = randInt(2, 5); cN = randInt(2, 5); return numMC('array', 'There are <b>' + r + '</b> rows with <b>' + cN + '</b> in each row. How many in all?', r * cN, { visual: visGroups(r, cN, 'dot'), say: r + ' rows of ' + cN + '. How many in all?', hint: 'Add ' + cN + ' again and again: once for each row.', extra: [r + cN] }); }
  r = randInt(2, 7); cN = randInt(3, 8);
  if (Math.random() < 0.3) { var p = 2 * (r + cN); return numMC('array', 'A garden is <b>' + cN + '</b> long and <b>' + r + '</b> wide. What is its <b>perimeter</b> (the distance all the way around)?', p, { visual: visGrid(r, cN, true), say: 'What is the perimeter?', hint: 'Add all four sides: ' + cN + ' + ' + r + ' + ' + cN + ' + ' + r + '.', extra: [r * cN, r + cN] }); }
  return numMC('array', 'What is the <b>area</b>? Count the square units.', r * cN, { visual: visGrid(r, cN, true), say: 'What is the area in square units?', hint: 'Rows times columns: ' + r + ' × ' + cN + '.', extra: [2 * (r + cN), r + cN] });
};
GEN.round = function (g) {
  var to = (g >= 3 && Math.random() < 0.5) ? 100 : 10, n = to === 10 ? randInt(11, 98) : randInt(110, 989);
  if (n % to === 0) n += 3;
  var ans = Math.round(n / to) * to, other = ans === Math.floor(n / to) * to ? ans + to : ans - to;
  return numMC('round', 'Round <b>' + n + '</b> to the nearest <b>' + to + '</b>.', ans, { say: 'Round ' + n + ' to the nearest ' + to, extra: [other, n], hint: 'Look at the ' + (to === 10 ? 'ones' : 'tens') + ' digit. 5 or more rounds up. 4 or less rounds down.' });
};
GEN.evenodd = function () { var n = randInt(11, 99); return wordMC('evenodd', 'Is <b>' + n + '</b> even or odd?', n % 2 ? 'Odd' : 'Even', [n % 2 ? 'Even' : 'Odd'], { say: 'Is ' + n + ' even or odd?', hint: 'Look at the ones digit. 0, 2, 4, 6, 8 are even.' }); };
function visTwoFracs(a1, b1, a2, b2) {
  return function (c, w, h) {
    var bw = Math.min(w - 40, 300), bh = 34, bx = (w - bw) / 2;
    [[a1, b1, h * 0.3 - bh / 2, '#ff9b2f'], [a2, b2, h * 0.72 - bh / 2, '#8e5bd6']].forEach(function (f) {
      for (var i = 0; i < f[1]; i++) { c.fillStyle = i < f[0] ? f[3] : '#fffaf0'; c.fillRect(bx + i * bw / f[1], f[2], bw / f[1], bh); c.strokeStyle = '#4a2a10'; c.lineWidth = 2; c.strokeRect(bx + i * bw / f[1], f[2], bw / f[1], bh); }
    });
  };
}
GEN.fraccompare = function (g) {
  var a1, b1, a2, b2;
  if (g >= 3 && Math.random() < 0.35) { b1 = pick([2, 3, 4]); a1 = randInt(1, b1 - 1); var k = 2; a2 = a1 * k; b2 = b1 * k; }
  else if (Math.random() < 0.5) { a1 = 1; a2 = 1; b1 = pick([2, 3, 4]); do { b2 = pick([2, 3, 4, 6, 8]); } while (b2 === b1); }
  else { b1 = b2 = pick([3, 4, 6, 8]); a1 = randInt(1, b1 - 1); do { a2 = randInt(1, b1 - 1); } while (a2 === a1); }
  var v1 = a1 / b1, v2 = a2 / b2, ans = Math.abs(v1 - v2) < 1e-9 ? 'They are equal' : (v1 > v2 ? a1 + '/' + b1 : a2 + '/' + b2);
  var choices = [a1 + '/' + b1, a2 + '/' + b2, 'They are equal'].filter(function (x) { return x !== ans; });
  var q = wordMC('fraccompare', 'Which fraction is <b>bigger</b>?', ans, choices, { visual: visTwoFracs(a1, b1, a2, b2), say: 'Which fraction is bigger? Look at the colored parts.', hint: 'Compare how much of each bar is colored in.' });
  q.isFrac = true; return q;
};
var CONTR = [['do not', "don't"], ['can not', "can't"], ['I am', "I'm"], ['it is', "it's"], ['we are', "we're"], ['she is', "she's"], ['they are', "they're"], ['will not', "won't"], ['you are', "you're"], ['did not', "didn't"]];
var COMPOUND = [['sun', 'flower', 'sunflower'], ['star', 'fish', 'starfish'], ['light', 'house', 'lighthouse'], ['rain', 'bow', 'rainbow'], ['snow', 'man', 'snowman'], ['butter', 'fly', 'butterfly'], ['cup', 'cake', 'cupcake'], ['sea', 'shell', 'seashell'], ['foot', 'ball', 'football'], ['pop', 'corn', 'popcorn']];
var VERBS = ['jump', 'swim', 'sing', 'run', 'climb', 'bake', 'read', 'share'], NOUNS = ['boat', 'apple', 'goat', 'tree', 'lamp', 'book', 'shell', 'hat'];
GEN.grammar = function (g) {
  var t = rand(g >= 3 ? 4 : 3), i;
  if (t === 0) { var p = pick(CONTR), wr = shuffle(CONTR.filter(function (x) { return x !== p; })).slice(0, 3).map(function (x) { return x[1]; }); return wordMC('grammar', 'What is the short way (contraction) to say<br><span class="big">' + p[0] + '</span>?', p[1], wr, { say: 'What is the contraction for ' + p[0] + '?', hint: 'An apostrophe takes the place of missing letters.' }); }
  if (t === 1) { var cp = pick(COMPOUND), wr2 = shuffle(COMPOUND.filter(function (x) { return x !== cp; })).slice(0, 3).map(function (x) { return x[2]; }); return wordMC('grammar', 'Put the two words together!<br><span class="big">' + cp[0] + ' + ' + cp[1] + '</span>', cp[2], wr2, { say: 'What word do you get from ' + cp[0] + ' plus ' + cp[1] + '?', hint: 'A compound word is two small words stuck together.' }); }
  if (t === 2) { var verb = pick(VERBS), nn = shuffle(NOUNS.slice()).slice(0, 3); return wordMC('grammar', 'Which word is an <b>action word</b> (a verb)?', verb, nn, { say: 'Which word is an action word?', hint: 'A verb is something you can DO.' }); }
  var bases = [['happy', 'unhappy', 'not happy'], ['tie', 'untie', 'the opposite of tie'], ['read', 'reread', 'read again'], ['build', 'rebuild', 'build again'], ['lock', 'unlock', 'the opposite of lock']], bs = pick(bases);
  var wrongs = bases.filter(function (x) { return x !== bs; }).slice(0, 3).map(function (x) { return x[1]; });
  void i;
  return wordMC('grammar', 'Which word means <b>' + bs[2] + '</b>?', bs[1], wrongs, { say: 'Which word means ' + bs[2] + '?', hint: '"un" means not or opposite. "re" means again.' });
};
GEN.units = function (g) {
  var facts = [['inches in 1 foot', 12], ['feet in 1 yard', 3], ['minutes in 1 hour', 60], ['days in 1 week', 7], ['months in 1 year', 12], ['hours in 1 day', 24], ['cents in 1 dollar', 100]];
  if (g >= 3 && Math.random() < 0.55) {
    var m = pick([['feet', 'inches', 12], ['weeks', 'days', 7], ['hours', 'minutes', 60], ['yards', 'feet', 3], ['dollars', 'cents', 100]]), n = m[2] === 60 || m[2] === 100 ? randInt(2, 3) : randInt(2, 5);
    return numMC('units', '<b>' + n + ' ' + m[0] + '</b> = how many ' + m[1] + '?', n * m[2], { say: n + ' ' + m[0] + ' is how many ' + m[1] + '?', hint: 'One of them is ' + m[2] + ' ' + m[1] + '. Add ' + m[2] + ' for each one.', extra: [m[2], n * m[2] + m[2]] });
  }
  var f = pick(facts);
  return numMC('units', 'How many <b>' + f[0] + '</b>?', f[1], { say: 'How many ' + f[0] + '?', min: 1, hint: 'Think about a ruler, a clock, or a calendar!', extra: [10, 30, 6, 52].filter(function (v) { return v !== f[1]; }) });
};
var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
GEN.calendar = function () {
  var d = rand(7), n = randInt(1, 5), ans = DAYS[(d + n) % 7];
  var wr = shuffle(DAYS.filter(function (x) { return x !== ans; })).slice(0, 3);
  return wordMC('units', 'Today is <b>' + DAYS[d] + '</b>. What day will it be in <b>' + n + '</b> day' + (n > 1 ? 's' : '') + '?', ans, wr, { say: 'Today is ' + DAYS[d] + '. What day will it be in ' + n + ' days?', hint: 'Say the days of the week in order and count forward.' });
};
GEN.twostep = function (g) {
  var names = ['Nora', 'Pip', 'Sam', 'Ada', 'Rex', 'Lily'], who = pick(names), t = rand(g >= 3 ? 3 : 2), a, b, c2;
  if (t === 0) { a = randInt(5, g >= 3 ? 40 : 15); b = randInt(3, 12); c2 = randInt(2, Math.min(a + b - 1, 10)); return numMC('twostep', who + ' has <b>' + a + '</b> shells. ' + who + ' finds <b>' + b + '</b> more, then gives <b>' + c2 + '</b> to a friend. How many shells now?', a + b - c2, { hint: 'First add: ' + a + ' + ' + b + '. Then take away ' + c2 + '.', extra: [a + b, a + b + c2] }); }
  if (t === 1) { b = randInt(2, 8); c2 = randInt(2, 8); a = randInt(b + c2 + 2, Math.max(b + c2 + 4, g >= 3 ? 60 : 20)); return numMC('twostep', 'A basket has <b>' + a + '</b> apples. <b>' + b + '</b> get eaten in the morning and <b>' + c2 + '</b> in the afternoon. How many are left?', a - b - c2, { min: 0, hint: 'Take away ' + b + ', then take away ' + c2 + '.', extra: [a - b, a - c2] }); }
  a = randInt(2, 6); b = randInt(3, 9); c2 = randInt(2, 9);
  return numMC('twostep', 'There are <b>' + a + '</b> boxes with <b>' + b + '</b> jars each, plus <b>' + c2 + '</b> extra jars. How many jars in all?', a * b + c2, { hint: 'First multiply: ' + a + ' × ' + b + '. Then add ' + c2 + '.', extra: [a * b, a + b + c2] });
};
var PAT_EMO = ['🐚', '⭐', '🐟', '🌊', '🦀', '🍓'];
GEN.pattern = function (g) {
  var e = shuffle(PAT_EMO.slice()).slice(0, 3), unit = pick(g >= 3 ? [[0, 1, 1], [0, 1, 2], [0, 0, 1], [0, 1, 2, 1]] : [[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2]]);
  var seq = [], len = unit.length * 2 + rand(unit.length);
  for (var i = 0; i < len; i++) seq.push(e[unit[i % unit.length]]);
  var ans = e[unit[len % unit.length]];
  var wr = e.filter(function (x) { return x !== ans; }).concat([PAT_EMO.filter(function (x) { return e.indexOf(x) < 0; })[0]]).slice(0, 3);
  return wordMC('pattern', 'What comes next?<br><span class="emo-row">' + seq.join(' ') + ' ❓</span>', ans, wr, { say: 'Look at the pattern. What comes next?', hint: 'Find the part that repeats, then keep going!' });
};
SKILL_NAMES.syllable = 'Syllables'; SKILL_NAMES.measure = 'Measuring'; SKILL_NAMES.graph = 'Reading Graphs'; SKILL_NAMES.array = 'Arrays, Area & Perimeter'; SKILL_NAMES.round = 'Rounding';
SKILL_NAMES.evenodd = 'Even & Odd'; SKILL_NAMES.fraccompare = 'Comparing Fractions'; SKILL_NAMES.grammar = 'Word Builders'; SKILL_NAMES.units = 'Units & Calendar'; SKILL_NAMES.twostep = 'Two-Step Problems'; SKILL_NAMES.pattern = 'Patterns';
SKILL_NAMES.bees = 'Patience (Bees)';

// A challenge that mixes several skills: opts.skills = ['measure','graph']
GEN.mix = null;
function mixChallenge(opts) {
  var skills = opts.skills, i = 0;
  var qs = [];
  for (var k = 0; k < (opts.need || 3) + 4; k++) qs.push(null);
  return challenge({ title: opts.title, need: opts.need || 3, skill: '__mix', intro: opts.intro, introBtn: opts.introBtn, genFn: function (lvl) { var s = skills[i++ % skills.length]; return GEN[s](lvl); } });
}

// Patience game: keep still while the bees calm down.
function beesGame(opts) {
  return new Promise(function (resolve) {
    var need = (opts && opts.seconds) || 8, prog2 = 0, running = true, last = 0, resets = 0, msgT = 0;
    var card = openModal('challenge firefly');
    card.innerHTML = '<div class="ch-head"><div class="ch-title">Patient Bees</div><div class="ch-dots"></div></div>' +
      '<div class="ff-q">Don\'t touch anything! Wait calmly while the bees settle down.</div><div class="ff-wrap"><canvas class="ff"></canvas></div><div class="ch-feedback"></div>' +
      '<div class="ch-foot"><button class="btn small ghost ch-quit">Later</button></div>';
    var cv = card.querySelector('canvas'), fb = card.querySelector('.ch-feedback'), dots = card.querySelector('.ch-dots');
    var W = Math.min(560, (card.clientWidth || 500) - 24), H = Math.round(Math.min(300, Math.max(200, window.innerHeight * 0.38)));
    var c = sizeCanvas(cv, W, H), bees = [];
    for (var i = 0; i < 12; i++) bees.push({ a: Math.random() * 6, r: 30 + Math.random() * 90, s: 1 + Math.random() * 2 });
    Voice.speak('Do not touch anything. Wait calmly while the bees settle down.');
    function frame(ts) {
      if (!running) return;
      if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      prog2 += dt; msgT -= dt;
      var calm = Math.min(1, prog2 / need);
      c.fillStyle = '#bfe6a0'; c.fillRect(0, 0, W, H); c.fillStyle = '#9fd47a'; c.fillRect(0, H * 0.7, W, H * 0.3);
      var hx = W / 2, hy = H * 0.5;
      c.fillStyle = '#e8b04a'; c.fillRect(hx - 30, hy - 30, 60, 60); c.fillStyle = '#c8902a'; c.fillRect(hx - 30, hy - 10, 60, 3); c.fillRect(hx - 30, hy + 10, 60, 3); c.fillStyle = '#2a2222'; c.fillRect(hx - 5, hy + 18, 10, 8);
      for (var b = 0; b < bees.length; b++) {
        var be = bees[b]; be.a += dt * be.s * (2.4 - calm * 2);
        var rr2 = be.r * (1 - calm * 0.75) + 20, bx = hx + Math.cos(be.a) * rr2, by = hy + Math.sin(be.a * 1.3) * rr2 * 0.6;
        c.fillStyle = '#ffd93b'; c.fillRect(bx - 4, by - 3, 8, 6); c.fillStyle = '#2a2222'; c.fillRect(bx - 1, by - 3, 2, 6); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(bx - 3, by - 6, 3, 3); c.fillRect(bx + 1, by - 6, 3, 3);
      }
      c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(20, H - 24, W - 40, 12); c.fillStyle = '#3cb371'; c.fillRect(20, H - 24, (W - 40) * calm, 12);
      dots.innerHTML = '<span class="on">🐝 ' + Math.round(calm * 100) + '%</span>';
      if (msgT <= 0 && fb.className.indexOf('bad') >= 0) { fb.innerHTML = 'Good... keep waiting patiently...'; fb.className = 'ch-feedback'; }
      if (calm >= 1) { finish(); return; }
      requestAnimationFrame(frame);
    }
    function poke(e) { if (e && e.preventDefault) e.preventDefault(); if (!running) return; prog2 = 0; resets++; msgT = 1.8; Sound.bad(); fb.innerHTML = 'Bzzz! The bees got buzzy again. Patience means waiting calmly. Try again!'; fb.className = 'ch-feedback bad'; }
    cv.addEventListener('touchstart', poke, { passive: false }); cv.addEventListener('mousedown', poke);
    function finish() {
      running = false; recordStat('bees', resets === 0); if (resets === 0) S.stars++;
      card.innerHTML = '<div class="ch-done"><div class="burst">🐝</div><h2>The bees are calm!</h2><p>' + (resets === 0 ? 'Wow, perfect patience!' : 'You kept trying and waited calmly. That is patience!') + '</p><button class="btn big ch-ok">Yay!</button></div>';
      Sound.fanfare(); Voice.speak('The bees are calm! That is patience.');
      onPress(card.querySelector('.ch-ok'), function () { closeModal(); resolve({ done: true }); });
    }
    onPress(card.querySelector('.ch-quit'), function () { running = false; closeModal(); Voice.stop(); resolve({ done: false }); });
    requestAnimationFrame(frame);
  });
}

// ---------- chapter rewards (lanterns, harvest baskets) ----------
var CH_REWARD = { 2: { word: 'Lantern', where: 'Light it on Lantern Pier, south of the town square!', icon: '🏮' }, 3: { word: 'Harvest Basket', where: 'Bring it to the feast table in the Festival Hall!', icon: '🌾' } };
function giveFruit(ch, id) {
  return new Promise(function (resolve) {
    prog(ch).got[id] = true; saveGame(); updateHUD();
    var f = null; for (var i = 0; i < FRUITS.length; i++) if (FRUITS[i].id === id) f = FRUITS[i];
    var v = verseFor(ch, id), R2 = CH_REWARD[ch];
    hideDialog();
    var card = openModal('seed');
    card.innerHTML = '<div class="seedreveal"><div class="glow">' + f.emoji + '</div><h2>You earned the<br>' + R2.word + ' of ' + f.name + '!</h2>' +
      '<p class="verse">“' + v.text + '”<br><i>' + v.ref + ' (WEB)</i></p><p>' + v.lesson + '</p><p class="small">' + R2.where + '</p><button class="btn big ok">Hooray! ' + R2.icon + '</button></div>';
    Sound.fanfare();
    Voice.speak('You earned the ' + R2.word + ' of ' + f.name + '! ' + v.text + '. ' + v.lesson);
    var pp = Game.playerPos(); Game.burst(pp.x, pp.y, f.color);
    onPress(card.querySelector('.ok'), function () { closeModal(); Voice.stop(); resolve(); });
  });
}
