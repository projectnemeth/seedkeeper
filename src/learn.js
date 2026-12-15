// ===== learn.js — question generators (grades 2-3) and challenge screens =====
var PRAISE = ['Great job!', 'You got it!', 'Awesome!', 'Super!', 'Way to go!', 'Brilliant!', 'Excellent!', 'Wonderful!', 'Nice thinking!'];
var RETRY = ['Almost! Try again.', 'Good try! Look again.', 'Not quite. You can do it!', 'Oops! Give it another try.'];

function numMC(skill, q, ans, o) {
  o = o || {};
  var fmt = o.fmt || String;
  var pool = (o.extra || []).concat(shuffle([ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2, ans + 5, ans - 5]));
  var set = [ans];
  for (var i = 0; i < pool.length && set.length < 4; i++) {
    var v = pool[i];
    if (v >= (o.min || 0) && set.indexOf(v) < 0 && (o.max == null || v <= o.max)) set.push(v);
  }
  return { skill: skill, q: q, say: o.say || q, visual: o.visual || null, choices: shuffle(set.map(fmt)), answer: fmt(ans), hint: o.hint || '' };
}
function wordMC(skill, q, ans, wrongs, o) {
  o = o || {};
  var set = [ans].concat(wrongs.slice(0, 3));
  return { skill: skill, q: q, say: o.say || q, visual: o.visual || null, choices: shuffle(set), answer: ans, hint: o.hint || '', html: o.html };
}

// ---------- canvas visual helpers ----------
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function drawApple(c, x, y, s) {
  c.fillStyle = '#e8383c'; c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(x - s * 0.35, y - s * 0.35, s * 0.25, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b4526'; c.fillRect(x - 1, y - s - 3, 2, 4);
  c.fillStyle = '#3cb043'; c.beginPath(); c.ellipse(x + 4, y - s - 1, 4, 2, -0.4, 0, Math.PI * 2); c.fill();
}
function visGroups(groups, per, kind) {
  return function (c, w, h) {
    var cols = Math.min(groups, groups > 4 ? Math.ceil(groups / 2) : groups), rows = Math.ceil(groups / cols);
    var gw = (w - 10) / cols, gh = (h - 10) / rows;
    for (var g = 0; g < groups; g++) {
      var gx = 5 + (g % cols) * gw, gy = 5 + Math.floor(g / cols) * gh;
      c.fillStyle = 'rgba(255,255,255,0.65)'; rr(c, gx + 3, gy + 3, gw - 6, gh - 6, 10); c.fill();
      c.strokeStyle = '#d9c9a3'; c.lineWidth = 2; c.stroke();
      var ic = Math.ceil(Math.sqrt(per)), ir = Math.ceil(per / ic);
      var cs = Math.min((gw - 14) / ic, (gh - 14) / ir);
      for (var i = 0; i < per; i++) {
        var ix = gx + 7 + (i % ic) * cs + cs / 2 + ((gw - 14) - ic * cs) / 2, iy = gy + 7 + Math.floor(i / ic) * cs + cs / 2 + ((gh - 14) - ir * cs) / 2;
        if (kind === 'sheep') { noSmooth(c); var sz = Math.max(12, Math.floor(cs * 1.05)); c.drawImage(sheepSprite(i % 2 ? 'left' : 'right', 0), ix - sz / 2, iy - sz / 2, sz, sz); }
        else if (kind === 'apple') drawApple(c, ix, iy + 2, Math.max(4, cs * 0.32));
        else { c.fillStyle = '#4f7fd0'; c.beginPath(); c.arc(ix, iy, Math.max(3, cs * 0.3), 0, Math.PI * 2); c.fill(); }
      }
    }
  };
}
function visShare(total, people) {
  return function (c, w, h) {
    var per = Math.ceil(total / Math.ceil(total / 12));
    var rows = Math.ceil(total / 12), cols = Math.min(12, total);
    var s = Math.min((w - 20) / cols, (h * 0.55) / rows);
    for (var i = 0; i < total; i++) drawApple(c, 10 + (i % cols) * s + s / 2, 10 + Math.floor(i / cols) * s + s / 2 + 3, s * 0.33);
    var py = h - 32;
    for (var p = 0; p < people; p++) {
      var px = w / 2 + (p - (people - 1) / 2) * 60;
      noSmooth(c);
      c.drawImage(personSprite({ skin: p % 4, hair: (p * 2) % 6, shirt: (p * 3 + 1) % 8 }, 'down', 0), px - 20, py - 26, 40, 45);
      c.fillStyle = 'rgba(0,0,0,0.06)'; rr(c, px - 22, py + 22, 44, 8, 4); c.fill();
    }
    void per;
  };
}
function visClock(hh, mm) {
  return function (c, w, h) {
    var cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 6;
    c.fillStyle = '#8a5a2c'; c.beginPath(); c.arc(cx, cy, r + 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fffdf5'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#333'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold ' + Math.round(r * 0.22) + 'px sans-serif';
    for (var i = 1; i <= 12; i++) { var a = i * Math.PI / 6 - Math.PI / 2; c.fillText(String(i), cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); }
    for (var t = 0; t < 60; t++) { var b = t * Math.PI / 30 - Math.PI / 2, l = t % 5 ? 0.04 : 0.08; c.strokeStyle = '#999'; c.lineWidth = t % 5 ? 1 : 2; c.beginPath(); c.moveTo(cx + Math.cos(b) * r * (0.96 - l), cy + Math.sin(b) * r * (0.96 - l)); c.lineTo(cx + Math.cos(b) * r * 0.96, cy + Math.sin(b) * r * 0.96); c.stroke(); }
    var ha = ((hh % 12) + mm / 60) * Math.PI / 6 - Math.PI / 2, ma = mm * Math.PI / 30 - Math.PI / 2;
    c.lineCap = 'round';
    c.strokeStyle = '#2c3e70'; c.lineWidth = Math.max(5, r * 0.08); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ha) * r * 0.48, cy + Math.sin(ha) * r * 0.48); c.stroke();
    c.strokeStyle = '#e04848'; c.lineWidth = Math.max(3, r * 0.05); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ma) * r * 0.74, cy + Math.sin(ma) * r * 0.74); c.stroke();
    c.fillStyle = '#333'; c.beginPath(); c.arc(cx, cy, 5, 0, Math.PI * 2); c.fill();
  };
}
var COIN = {
  Q: { v: 25, r: 24, col: '#c9ced6', edge: '#8e949e', name: 'quarter' },
  D: { v: 10, r: 16, col: '#d6dae0', edge: '#9aa0a8', name: 'dime' },
  N: { v: 5, r: 20, col: '#b8bcc4', edge: '#7e848c', name: 'nickel' },
  P: { v: 1, r: 18, col: '#d08a4a', edge: '#9a5a2a', name: 'penny' },
  B: { v: 100, r: 0, col: '#8fcf8a', edge: '#4f8a4a', name: 'dollar' }
};
function visCoins(list, showValue) {
  return function (c, w, h) {
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += (list[i] === 'B' ? 76 : COIN[list[i]].r * 2 + 8);
    var scale = Math.min(1.25, (w - 10) / Math.max(total, 1));
    var x = (w - total * scale) / 2, cy = h / 2;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (i = 0; i < list.length; i++) {
      var k = COIN[list[i]];
      if (list[i] === 'B') {
        c.fillStyle = k.col; rr(c, x, cy - 22 * scale, 68 * scale, 44 * scale, 4); c.fill(); c.strokeStyle = k.edge; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#2f5a2b'; c.font = 'bold ' + Math.round(18 * scale) + 'px sans-serif'; c.fillText('$1', x + 34 * scale, cy);
        x += 76 * scale; continue;
      }
      var r = k.r * scale, ccx = x + r + 4 * scale;
      c.fillStyle = k.edge; c.beginPath(); c.arc(ccx, cy, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = k.col; c.beginPath(); c.arc(ccx, cy, r - 2.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(ccx - r * 0.3, cy - r * 0.3, r * 0.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#333'; c.font = 'bold ' + Math.round(Math.max(9, r * 0.62)) + 'px sans-serif';
      c.fillText(showValue ? k.v + '¢' : k.name.charAt(0).toUpperCase(), ccx, cy + 1);
      x += (k.r * 2 + 8) * scale;
    }
  };
}
function visFraction(n, k, shape) {
  return function (c, w, h) {
    var i;
    if (shape === 'pie') {
      var cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 8;
      for (i = 0; i < n; i++) {
        c.fillStyle = i < k ? '#ff9b2f' : '#fff7e6';
        c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, -Math.PI / 2 + i * 2 * Math.PI / n, -Math.PI / 2 + (i + 1) * 2 * Math.PI / n); c.closePath(); c.fill();
        c.strokeStyle = '#7a4d26'; c.lineWidth = 3; c.stroke();
      }
    } else {
      var bw = Math.min(w - 20, 320), bh = 56, bx = (w - bw) / 2, by = (h - bh) / 2;
      for (i = 0; i < n; i++) {
        c.fillStyle = i < k ? '#8e5bd6' : '#f3ecff'; c.fillRect(bx + i * bw / n, by, bw / n, bh);
        c.strokeStyle = '#4a2a80'; c.lineWidth = 3; c.strokeRect(bx + i * bw / n, by, bw / n, bh);
      }
    }
  };
}
function visBlocks(hu, te, on) {
  return function (c, w, h) {
    var u = Math.min(9, (h - 20) / 10), x = 10, y = 10, i, j;
    function cube(px, py) { c.fillStyle = '#4fae46'; c.fillRect(px, py, u - 1, u - 1); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(px, py, u - 1, 2); }
    var totalW = hu * (u * 10 + 10) + te * (u + 6) + Math.ceil(on / 5) * (u + 4);
    x = Math.max(8, (w - totalW) / 2);
    for (i = 0; i < hu; i++) { c.fillStyle = '#2f7a2e'; c.fillRect(x - 1, y - 1, u * 10 + 1, u * 10 + 1); for (j = 0; j < 100; j++) cube(x + (j % 10) * u, y + Math.floor(j / 10) * u); x += u * 10 + 10; }
    for (i = 0; i < te; i++) { c.fillStyle = '#2f7a2e'; c.fillRect(x - 1, y - 1, u + 1, u * 10 + 1); for (j = 0; j < 10; j++) cube(x, y + j * u); x += u + 6; }
    for (i = 0; i < on; i++) cube(x + Math.floor(i / 5) * (u + 4), y + (u * 10) - (i % 5 + 1) * (u + 3));
  };
}

// ---------- generators ----------
var GEN = {};
GEN.add = function (g) {
  var a, b;
  if (g <= 1) { a = randInt(3, 12); b = randInt(2, 20 - a); }
  else if (g === 2) { a = randInt(12, 68); b = randInt(5, Math.min(31, 99 - a)); }
  else { a = randInt(105, 589); b = randInt(26, 399); }
  return numMC('add', a + ' + ' + b + ' = ?', a + b, { hint: 'Add the ones first, then the tens.' + (g > 2 ? ' Then the hundreds!' : '') });
};
GEN.sub = function (g) {
  var a, b;
  if (g <= 1) { a = randInt(8, 20); b = randInt(1, a - 2); }
  else if (g === 2) { a = randInt(25, 99); b = randInt(4, a - 8); if (b > 50) b = randInt(4, 40); }
  else { a = randInt(200, 950); b = randInt(30, a - 50); }
  return numMC('sub', a + ' − ' + b + ' = ?', a - b, { hint: 'Start with the ones. If you need more, trade a ten for 10 ones!' });
};
GEN.mult = function (g) {
  var a, b;
  if (g <= 2) { a = pick([2, 5, 10, 2, 5, 3]); b = randInt(1, 6); }
  else { a = randInt(2, 9); b = randInt(2, 10); }
  var vis = (a * b <= 30) ? visGroups(b, a, 'dot') : null;
  return numMC('mult', a + ' × ' + b + ' = ?', a * b, { visual: vis, hint: b + ' groups of ' + a + '. Try skip counting by ' + a + '!', extra: [a + b, a * (b + 1), a * (b - 1)] });
};
GEN.div = function (g) {
  var n = g <= 2 ? randInt(2, 5) : randInt(2, 9), k = g <= 2 ? randInt(1, 5) : randInt(2, 10);
  return numMC('div', (n * k) + ' ÷ ' + n + ' = ?', k, { min: 1, hint: 'How many groups of ' + n + ' make ' + (n * k) + '?', visual: g <= 2 ? visGroups(n, k, 'dot') : null });
};
GEN.count = function (g) { // counting sheep in groups (skip counting)
  var per, groups;
  if (g <= 2) { per = pick([2, 5, 5, 10]); groups = per === 10 ? randInt(2, 3) : (per === 5 ? randInt(2, 6) : randInt(3, 8)); }
  else { per = pick([3, 4, 5, 6]); groups = randInt(2, 5); }
  return numMC('count', 'Count by ' + per + 's! How many sheep are there?', per * groups, { visual: visGroups(groups, per, 'sheep'), hint: 'There are ' + groups + ' groups. Count: ' + per + ', ' + (per * 2) + ', ...', extra: [per * groups + per, per * groups - per] });
};
GEN.skip = function (g) {
  var by = g <= 2 ? pick([2, 5, 10]) : pick([3, 4, 25, 100, 50]);
  var start = by * randInt(0, g <= 2 ? 5 : 4);
  var seq = [start, start + by, start + by * 2, start + by * 3];
  return numMC('skip', 'What comes next?<br><span class="seq">' + seq.join(', ') + ', ___</span>', start + by * 4, { say: 'What comes next? ' + seq.join(', '), hint: 'Each number goes up by ' + by + '.', extra: [start + by * 4 + 1, start + by * 5, start + by * 3 + 1] });
};
GEN.place = function (g) {
  var hu, te, on, n, t = rand(3);
  if (g <= 2) {
    hu = randInt(0, 3); te = randInt(1, 9); on = randInt(0, 9); n = hu * 100 + te * 10 + on;
    if (t === 0) return numMC('place', 'What number do the blocks show?', n, { visual: visBlocks(hu, te, on), hint: 'Big squares are hundreds, long bars are tens, little cubes are ones.', extra: [te * 100 + hu * 10 + on, n + 10, n - 1] });
    if (t === 1) { var m = randInt(21, 98); return numMC('place', 'How many <b>tens</b> are in ' + m + '?', Math.floor(m / 10), { say: 'How many tens are in ' + m + '?', hint: 'The tens digit is on the left of the ones digit.', extra: [m % 10, Math.floor(m / 10) + 1] }); }
    return numMC('place', 'Ezra needs a plank that is <b>' + hu + '</b> hundreds, <b>' + te + '</b> tens, and <b>' + on + '</b> ones long. Which plank?', n, { say: 'A plank that is ' + hu + ' hundreds, ' + te + ' tens, and ' + on + ' ones. Which plank?', hint: 'Write the hundreds, then tens, then ones.', extra: [on * 100 + te * 10 + hu, hu * 100 + on * 10 + te, n + 100].filter(function (v) { return v !== n; }) });
  }
  hu = randInt(1, 9); te = rand(10); on = rand(10); n = hu * 100 + te * 10 + on;
  if (t === 0) {
    var digs = [[hu, 100], [te, 10], [on, 1]].filter(function (d) { return d[0] > 0; }); var dd = pick(digs);
    return numMC('place', 'In <b>' + n + '</b>, what is the value of the <b>' + dd[0] + '</b>?', dd[0] * dd[1], { say: 'In ' + n + ', what is the value of the ' + dd[0] + '?', extra: [dd[0], dd[0] * 10, dd[0] * 100, dd[0] * 1000].filter(function (v) { return v !== dd[0] * dd[1]; }), hint: 'Is it in the hundreds, tens, or ones place?' });
  }
  if (t === 1) return numMC('place', 'Which number is <b>' + (hu * 100) + ' + ' + (te * 10) + ' + ' + on + '</b>?', n, { say: 'Which number is ' + (hu * 100) + ' plus ' + (te * 10) + ' plus ' + on + '?', extra: [hu * 100 + on * 10 + te, hu * 10 + te * 100 + on, n + 100].filter(function (v) { return v !== n; }), hint: 'Hundreds first, then tens, then ones.' });
  return numMC('place', 'Ezra needs a plank that is <b>' + hu + '</b> hundreds, <b>' + te + '</b> tens, and <b>' + on + '</b> ones long. Which plank?', n, { say: 'A plank that is ' + hu + ' hundreds, ' + te + ' tens, and ' + on + ' ones. Which plank?', hint: 'If there are 0 tens, put a 0 in the tens place!', extra: [hu * 100 + on * 10 + te, on * 100 + te * 10 + hu, hu * 10 + on].filter(function (v) { return v !== n; }) });
};
GEN.compare = function (g) {
  var a = g <= 2 ? randInt(10, 99) : randInt(100, 999), b = Math.random() < 0.12 ? a : (g <= 2 ? randInt(10, 99) : randInt(100, 999));
  var ans = a > b ? '>' : (a < b ? '<' : '=');
  return wordMC('compare', a + ' &nbsp;___&nbsp; ' + b, ans, ['>', '<', '='].filter(function (s) { return s !== ans; }), { say: 'Which sign goes between ' + a + ' and ' + b + '? Greater than, less than, or equal?', hint: 'The open mouth of the sign eats the bigger number!' });
};
function fmtTime(h, m) { return h + ':' + (m < 10 ? '0' : '') + m; }
GEN.time = function (g) {
  var h = randInt(1, 12), m = (g <= 1) ? pick([0, 30]) : pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  if (g >= 3 && Math.random() < 0.45) {
    var add = pick([10, 15, 20, 30, 45]);
    var tot = h * 60 + m + add, h2v = Math.floor(tot / 60), m2 = tot % 60; if (h2v > 12) h2v -= 12;
    var ans2 = fmtTime(h2v, m2);
    var w2 = [fmtTime(h, (m + add) % 60), fmtTime(h2v, (m2 + 5) % 60), fmtTime(h2v === 12 ? 1 : h2v + 1, m2)].filter(function (v) { return v !== ans2; });
    return wordMC('time', 'The clock shows the time now.<br>What time will it be in <b>' + add + ' minutes</b>?', ans2, w2, { visual: visClock(h, m), say: 'What time will it be in ' + add + ' minutes?', hint: 'Count forward by 5s on the clock: 5, 10, 15...' });
  }
  var ans = fmtTime(h, m);
  var wrong = [], cand = [fmtTime(h === 12 ? 1 : h + 1, m), fmtTime(h, (m + 5) % 60), fmtTime(h, (m + 55) % 60), fmtTime(m === 0 ? 12 : (m / 5 === 0 ? 12 : m / 5), h * 5 % 60), fmtTime(h === 1 ? 12 : h - 1, m)];
  for (var i = 0; i < cand.length && wrong.length < 3; i++) if (cand[i] !== ans && wrong.indexOf(cand[i]) < 0) wrong.push(cand[i]);
  return wordMC('time', 'What time is it?', ans, wrong, { visual: visClock(h, m), hint: 'The short hand is the hour. The long red hand counts minutes by 5s.' });
};
function fmtMoney(c) { return c >= 100 ? '$' + Math.floor(c / 100) + '.' + ((c % 100) < 10 ? '0' : '') + (c % 100) : c + '¢'; }
GEN.money = function (g) {
  var list = [], total = 0, i;
  if (g >= 3 && Math.random() < 0.4) {
    var have = pick([50, 75, 100]), cost = randInt(2, have / 5 - 2) * 5;
    return numMC('money', 'You have <b>' + fmtMoney(have) + '</b>. A loaf of bread costs <b>' + cost + '¢</b>.<br>How much money is left?', have - cost, { fmt: fmtMoney, say: 'You have ' + have + ' cents. Bread costs ' + cost + ' cents. How much is left?', hint: 'Take away: ' + have + ' − ' + cost + '.', extra: [have - cost + 5, have - cost - 5, have - cost + 10] });
  }
  var nq = g <= 1 ? 0 : randInt(0, 3), nd = randInt(0, 3), nn = randInt(0, 2), np = randInt(0, 4), nb = (g >= 3 && Math.random() < 0.5) ? 1 : 0;
  if (nq + nd + nn + np < 2) { nd += 1; np += 2; }
  for (i = 0; i < nb; i++) list.push('B');
  for (i = 0; i < nq; i++) list.push('Q');
  for (i = 0; i < nd; i++) list.push('D');
  for (i = 0; i < nn; i++) list.push('N');
  for (i = 0; i < np; i++) list.push('P');
  for (i = 0; i < list.length; i++) total += COIN[list[i]].v;
  return numMC('money', 'How much money is this?', total, { fmt: fmtMoney, visual: visCoins(list, g <= 2), hint: 'Start with the biggest coins. Quarter 25¢, dime 10¢, nickel 5¢, penny 1¢.', extra: [total + 5, total - 5, total + 10, total + 1] });
};
var FRAC_NAMES = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'] };
var NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
function fracHTML(k, n) { return '<span class="fr"><b>' + k + '</b><i>' + n + '</i></span>'; }
GEN.frac = function (g) {
  var n = g <= 2 ? pick([2, 3, 4]) : pick([2, 3, 4, 6, 8]), k = randInt(1, n - 1), shape = pick(['pie', 'bar']);
  var ans = k + '/' + n, opts = [(n - k) + '/' + n, k + '/' + (n + 1), (k + 1) + '/' + n, k + '/' + (n === 2 ? 4 : n - 1), (k > 1 ? k - 1 : k + 2) + '/' + n];
  var wrong = [];
  for (var i = 0; i < opts.length && wrong.length < 3; i++) if (opts[i] !== ans && wrong.indexOf(opts[i]) < 0 && opts[i].split('/')[0] !== '0' && +opts[i].split('/')[0] <= +opts[i].split('/')[1]) wrong.push(opts[i]);
  if (wrong.length < 3) wrong.push(k + '/' + (n * 2));
  var q = wordMC('frac', 'What fraction is colored in?', ans, wrong, { visual: visFraction(n, k, shape), hint: 'Count all the parts (bottom number). Count the colored parts (top number).' });
  q.isFrac = true;
  return q;
};
var RHYMES = [['sing', 'king', 'ring', 'wing', 'spring', 'thing'], ['day', 'play', 'say', 'way', 'stay', 'pray', 'gray'], ['light', 'night', 'bright', 'kite', 'right'], ['joy', 'boy', 'toy', 'enjoy'],
  ['song', 'long', 'strong', 'along'], ['heart', 'start', 'part', 'art', 'smart'], ['sun', 'fun', 'run', 'bun'], ['tree', 'bee', 'see', 'free', 'me', 'three'], ['love', 'above', 'dove', 'glove'],
  ['cat', 'hat', 'bat', 'mat'], ['glad', 'dad', 'had', 'add'], ['star', 'car', 'far', 'jar'], ['cake', 'bake', 'lake', 'make', 'wake'], ['bell', 'well', 'tell', 'shell']];
GEN.rhyme = function () {
  var fam = pick(RHYMES), two = shuffle(fam.slice()).slice(0, 2);
  var others = shuffle(RHYMES.filter(function (f) { return f !== fam; })).slice(0, 3).map(function (f) { return pick(f); });
  return wordMC('rhyme', 'Which word rhymes with<br><span class="big">' + two[0].toUpperCase() + '</span>?', two[1], others, { say: 'Which word rhymes with ' + two[0] + '?', hint: 'Say them out loud! Rhyming words sound the same at the end, like ' + fam[0] + ' and ' + fam[1] + '.' });
};
var OPPOSITES = [['big', 'small'], ['happy', 'sad'], ['fast', 'slow'], ['loud', 'quiet'], ['hot', 'cold'], ['up', 'down'], ['kind', 'mean'], ['open', 'closed'], ['early', 'late'], ['full', 'empty'], ['brave', 'scared'], ['give', 'take'], ['gentle', 'rough'], ['day', 'night'], ['first', 'last'], ['wet', 'dry'], ['soft', 'hard'], ['push', 'pull'], ['young', 'old'], ['win', 'lose']];
var SYNONYMS = [['happy', 'glad'], ['big', 'large'], ['small', 'tiny'], ['fast', 'quick'], ['kind', 'nice'], ['start', 'begin'], ['shout', 'yell'], ['gift', 'present'], ['smart', 'clever'], ['jump', 'leap'], ['close', 'shut'], ['angry', 'mad'], ['scared', 'afraid'], ['sleepy', 'tired'], ['pretty', 'lovely']];
GEN.opposite = function () {
  var p = pick(OPPOSITES), flip = Math.random() < 0.5, w = flip ? p[1] : p[0], a = flip ? p[0] : p[1];
  var others = shuffle(OPPOSITES.filter(function (x) { return x !== p; })).slice(0, 3).map(function (x) { return pick(x); });
  return wordMC('words', 'What is the <b>opposite</b> of<br><span class="big">' + w.toUpperCase() + '</span>?', a, others, { say: 'What is the opposite of ' + w + '?', hint: 'Opposites are as different as can be, like up and down.' });
};
GEN.synonym = function () {
  var p = pick(SYNONYMS), flip = Math.random() < 0.5, w = flip ? p[1] : p[0], a = flip ? p[0] : p[1];
  var others = shuffle(SYNONYMS.filter(function (x) { return x !== p; })).slice(0, 3).map(function (x) { return pick(x); });
  return wordMC('words', 'Which word means the <b>same</b> as<br><span class="big">' + w.toUpperCase() + '</span>?', a, others, { say: 'Which word means the same as ' + w + '?', hint: 'Find a word you could use instead.' });
};
GEN.words = function (g) { return Math.random() < 0.5 ? GEN.opposite(g) : GEN.synonym(g); };
GEN.share = function (g) {
  var people = g <= 2 ? pick([2, 2, 3, 4]) : pick([2, 3, 4, 5]), each = g <= 2 ? randInt(2, 5) : randInt(3, 8), total = people * each;
  var who = people === 2 ? 'Caleb and Josh' : (people === 3 ? 'Caleb, Josh, and Benny' : people + ' friends');
  return numMC('share', 'There are <b>' + total + '</b> apples. ' + who + ' share them fairly.<br>How many apples does each one get?', each, { min: 1, visual: g <= 2 || total <= 24 ? visShare(total, people) : null, hint: 'Give one apple to each person, again and again, until they are all gone.', extra: [each + 1, each - 1, total - people] });
};
GEN.wordprob = function (g) {
  var t = rand(4), a, b;
  if (t === 0) { a = g <= 2 ? randInt(20, 60) : randInt(120, 480); b = g <= 2 ? randInt(5, a - 8) : randInt(30, 110); return numMC('wordprob', 'Silas had <b>' + a + '</b> candles. He sold <b>' + b + '</b>. How many candles are left?', a - b, { hint: 'Sold means take away: ' + a + ' − ' + b }); }
  if (t === 1) { a = g <= 2 ? randInt(12, 45) : randInt(110, 360); b = g <= 2 ? randInt(6, 40) : randInt(45, 240); return numMC('wordprob', 'Silas has <b>' + a + '</b> red ribbons and <b>' + b + '</b> blue ribbons. How many ribbons in all?', a + b, { hint: 'In all means add: ' + a + ' + ' + b }); }
  if (t === 2) { a = g <= 2 ? pick([2, 5, 10]) : randInt(3, 9); b = g <= 2 ? randInt(2, 6) : randInt(3, 9); return numMC('wordprob', 'Each box holds <b>' + a + '</b> jars of honey. Silas fills <b>' + b + '</b> boxes. How many jars?', a * b, { hint: b + ' groups of ' + a, extra: [a + b], visual: a * b <= 30 ? visGroups(b, a, 'dot') : null }); }
  a = g <= 2 ? randInt(10, 40) : randInt(40, 90); b = g <= 2 ? randInt(10, 40) : randInt(30, 99);
  var more = Math.max(a, b) - Math.min(a, b), bigger = a > b ? 'pears' : 'plums';
  if (a === b) a += 3;
  return numMC('wordprob', 'Silas has <b>' + a + '</b> pears and <b>' + b + '</b> plums. How many more ' + bigger + ' than ' + (bigger === 'pears' ? 'plums' : 'pears') + '?', Math.abs(a - b), { hint: 'Find the difference: bigger number − smaller number.' });
};

// Reading passages (original stories)
var STORIES = [
  { title: 'The Little Seed', text: 'Lily planted a tiny seed in a pot. Every day she gave it water and put it in the sun. For a long time, nothing happened. Lily wanted to give up. But she waited. One morning, a little green sprout popped up! Lily smiled. "Good things take time," she said.',
    qs: [['What did Lily plant?', 'a seed', ['a tree', 'a flower pot', 'a cookie']], ['What did the seed need to grow?', 'water and sun', ['candy and toys', 'snow and wind', 'nothing at all']], ['What did Lily learn?', 'Good things take time', ['Seeds grow fast', 'Plants do not need water', 'Giving up is best']]] },
  { title: 'A New Friend', text: 'Theo was new at school. At lunch he sat alone, and he looked sad. Max saw him. Max picked up his tray and sat next to Theo. "Do you want half of my cookie?" Max asked. Theo smiled a big smile. By the end of lunch, they were laughing together. Now they are best friends.',
    qs: [['Why was Theo sad?', 'He was new and alone', ['He lost his dog', 'He was sick', 'It was raining']], ['What did Max share?', 'half of his cookie', ['his whole lunch', 'his toy car', 'his coat']], ['How did Theo feel at the end?', 'happy', ['angry', 'sleepy', 'scared']]] },
  { title: 'David the Shepherd Boy', text: 'Long ago, a boy named David took care of his father\'s sheep. He led them to green grass and fresh water. At night he played songs on his harp. When a lion came near, David was brave and kept his sheep safe. He trusted God to help him.',
    qs: [['What was David\'s job?', 'taking care of sheep', ['baking bread', 'building boats', 'fixing clocks']], ['What did David play?', 'a harp', ['a drum', 'a piano', 'a flute']], ['How did David act when the lion came?', 'He was brave', ['He ran away', 'He fell asleep', 'He laughed']]] },
  { title: 'The Lamplighter', text: 'In a little town, Hannah lit the lamps every evening. When the sky grew dark, people could still find their way home. One night a boy was lost in the woods. He saw Hannah\'s lamps shining and followed them back to town. "Your light helped me!" he said.',
    qs: [['When did Hannah light the lamps?', 'every evening', ['every morning', 'only on Sunday', 'at lunch time']], ['Who was lost?', 'a boy', ['a cat', 'Hannah', 'a horse']], ['How did the boy get home?', 'He followed the lamps', ['He took a bus', 'He flew', 'He climbed a tree']]] },
  { title: 'The Kind Neighbor', text: 'Mrs. Rosa\'s garden was full of weeds. She was too tired to pull them. Ava and her brother had an idea. On Saturday they put on gloves and pulled every weed. When Mrs. Rosa saw her garden, she clapped her hands. "Thank you!" she said, and gave them warm muffins.',
    qs: [['What was wrong with the garden?', 'It was full of weeds', ['It had no water', 'It was too small', 'A dog dug holes']], ['When did Ava and her brother help?', 'on Saturday', ['on Monday', 'at night', 'in winter']], ['What did Mrs. Rosa give them?', 'warm muffins', ['a puppy', 'some money', 'new gloves']]] }
];

// Spelling words for the scramble game
var SPELL = {
  2: [['KIND', 'Being nice and caring is being ____.'], ['HELP', '"Can I ____ you carry that?"'], ['SHARE', 'When you give some of your snack to a friend, you ____.'], ['SORRY', 'When we make a mistake, we say "I am ____."'], ['SMILE', 'A happy face has a big ____.'], ['CARE', 'To look after someone is to ____ for them.'], ['HUG', 'A big squeeze that shows love.'], ['LOVE', 'God is ____. (1 John 4:8)']],
  3: [['GENTLE', 'Soft and careful, like petting a kitten.'], ['FRIEND', 'Someone you love to play with.'], ['FORGIVE', 'To let go of being mad at someone.'], ['HONEST', 'Always telling the truth.'], ['PLEASE', 'The polite word when you ask for something.'], ['THANKS', 'What you say when someone helps you.'], ['PATIENT', 'Waiting calmly without fussing.'], ['CARING', 'Showing that you love and help others.']]
};

// ---------- Challenge screens ----------
var ChallengeUI = {};
function praiseWord() { return pick(PRAISE); }

function sizeCanvas(cv, cssW, cssH) {
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return c;
}

// Multiple-choice challenge. opts: {who, title, skill, need, questions(optional fixed list), intro(html, optional)}
function challenge(opts) {
  return new Promise(function (resolve) {
    var need = opts.need || 3, correct = 0, firstTries = 0, misses = 0, fixed = opts.questions ? opts.questions.slice() : null;
    var card = openModal('challenge');
    card.innerHTML =
      '<div class="ch-head"><div class="ch-title">' + esc(opts.title || 'Challenge') + '</div><div class="ch-dots"></div></div>' +
      '<div class="ch-body"><div class="ch-q"></div><div class="ch-vis"><canvas></canvas></div><div class="ch-answers"></div><div class="ch-feedback"></div></div>' +
      '<div class="ch-foot"><button class="btn small ch-say">🔊 Read it</button><button class="btn small ch-hint">💡 Hint</button><button class="btn small ghost ch-quit">Later</button></div>';
    var qEl = card.querySelector('.ch-q'), visWrap = card.querySelector('.ch-vis'), cv = visWrap.querySelector('canvas');
    var ansEl = card.querySelector('.ch-answers'), fb = card.querySelector('.ch-feedback'), dots = card.querySelector('.ch-dots');
    var cur = null, firstAttempt = true, locked = false;
    function drawDots() { var h = ''; for (var i = 0; i < need; i++) h += '<span class="' + (i < correct ? 'on' : '') + '">' + (i < correct ? '★' : '☆') + '</span>'; dots.innerHTML = h; }
    function next() {
      if (correct >= need) return finish();
      var lvl = S.grade; if (misses >= 2) lvl = Math.max(1, S.grade - 1);
      cur = fixed ? fixed.shift() : (opts.genFn ? opts.genFn(lvl) : GEN[opts.skill](lvl));
      window.__SKQ = cur;
      firstAttempt = true; locked = false;
      qEl.innerHTML = cur.q;
      fb.innerHTML = ''; fb.className = 'ch-feedback';
      if (cur.visual) {
        visWrap.style.display = 'block';
        var w = Math.min(420, (card.clientWidth || 400) - 40), h = Math.round(Math.min(cur.skill === 'count' || cur.skill === 'share' ? 230 : 190, w * 0.52));
        var c = sizeCanvas(cv, w, h); c.clearRect(0, 0, w, h); cur.visual(c, w, h);
      } else visWrap.style.display = 'none';
      ansEl.innerHTML = '';
      ansEl.className = 'ch-answers' + (cur.choices.length === 3 ? ' three' : '');
      cur.choices.forEach(function (ch) {
        var b = el('button', 'btn answer' + (ch.length > 9 ? ' longtxt' : ''), cur.isFrac && ch.indexOf('/') > 0 ? fracHTML(ch.split('/')[0], ch.split('/')[1]) : esc(ch));
        onPress(b, function () { choose(b, ch); });
        ansEl.appendChild(b);
      });
      drawDots();
      Voice.speak(cur.say);
    }
    function choose(b, ch) {
      if (locked || b.disabled) return;
      if (ch === cur.answer) {
        locked = true;
        recordStat(cur.skill, firstAttempt);
        correct++;
        if (firstAttempt) { firstTries++; S.stars++; misses = 0; }
        b.className += ' right';
        Sound.good();
        var p = praiseWord();
        fb.innerHTML = p + (firstAttempt ? ' <span class="star">+1 ⭐</span>' : '');
        fb.className = 'ch-feedback good';
        Voice.speak(p);
        drawDots();
        saveGame();
        setTimeout(next, 1250);
      } else {
        if (firstAttempt) { recordStat(cur.skill, false); misses++; }
        firstAttempt = false;
        b.className += ' wrong'; b.disabled = true;
        Sound.bad();
        var r = pick(RETRY);
        fb.innerHTML = r + (cur.hint ? '<div class="hint">💡 ' + cur.hint + '</div>' : '');
        fb.className = 'ch-feedback bad';
        Voice.speak(r + ' ' + (cur.hint || ''));
      }
    }
    function finish() {
      card.innerHTML = '<div class="ch-done"><div class="burst">🌟</div><h2>You did it!</h2><p>' + firstTries + ' of ' + need + ' right on the first try.</p><p class="stars">+' + firstTries + ' ⭐</p><button class="btn big ch-ok">Yay!</button></div>';
      Sound.fanfare();
      Voice.speak('You did it! ' + praiseWord());
      onPress(card.querySelector('.ch-ok'), function () { closeModal(); resolve({ done: true, firstTries: firstTries, need: need }); });
    }
    onPress(card.querySelector('.ch-say'), function () { if (cur) Voice.speak(cur.say, true); });
    onPress(card.querySelector('.ch-hint'), function () { if (cur && cur.hint) { fb.innerHTML = '<div class="hint">💡 ' + cur.hint + '</div>'; fb.className = 'ch-feedback'; Voice.speak(cur.hint, true); } });
    onPress(card.querySelector('.ch-quit'), function () { closeModal(); Voice.stop(); resolve({ done: false }); });
    if (opts.intro) {
      ansEl.innerHTML = ''; qEl.innerHTML = opts.intro; visWrap.style.display = 'none';
      var go = el('button', 'btn big', opts.introBtn || "Let's go!");
      ansEl.appendChild(go); drawDots();
      Voice.speak(opts.introSay || qEl.textContent);
      onPress(go, function () { next(); });
    } else next();
  });
}

// Reading: show story, then its questions
function readingChallenge(who) {
  var idx = (S.flags.storyIdx || 0) % STORIES.length;
  S.flags.storyIdx = idx + 1;
  var st = STORIES[idx];
  var qs = st.qs.map(function (q) { return wordMC('read', q[0], q[1], q[2].slice(), { say: q[0], hint: 'Look back at the story. The answer is in there!' }); });
  var intro = '<div class="story"><h3>📖 ' + esc(st.title) + '</h3><p>' + esc(st.text) + '</p></div>';
  return challenge({ who: who, title: 'Story Time', questions: qs, need: qs.length, intro: intro, introBtn: 'I read it!', introSay: st.title + '. ' + st.text }).then(function (r) {
    if (!r.done) return r;
    // keep story visible during questions? (simple: questions only)
    return r;
  });
}

// Spelling scramble. opts: {title, need}
function spellChallenge(opts) {
  return new Promise(function (resolve) {
    var need = opts.need || 3, done = 0, firstTries = 0;
    var list = shuffle((SPELL[S.grade >= 3 ? 3 : 2]).slice());
    var card = openModal('challenge');
    card.innerHTML = '<div class="ch-head"><div class="ch-title">' + esc(opts.title || 'Spell It!') + '</div><div class="ch-dots"></div></div>' +
      '<div class="ch-body"><div class="ch-q"></div><div class="sp-slots"></div><div class="sp-tiles"></div><div class="ch-feedback"></div></div>' +
      '<div class="ch-foot"><button class="btn small ch-say">🔊 Read it</button><button class="btn small sp-clear">↺ Clear</button><button class="btn small ghost ch-quit">Later</button></div>';
    var qEl = card.querySelector('.ch-q'), slots = card.querySelector('.sp-slots'), tiles = card.querySelector('.sp-tiles'), fb = card.querySelector('.ch-feedback'), dots = card.querySelector('.ch-dots');
    var word, clue, typed, tileEls, first, misses = 0;
    function drawDots() { var h = ''; for (var i = 0; i < need; i++) h += '<span class="' + (i < done ? 'on' : '') + '">' + (i < done ? '★' : '☆') + '</span>'; dots.innerHTML = h; }
    function next() {
      if (done >= need) return finish();
      var item = list[done % list.length]; word = item[0]; clue = item[1]; typed = []; first = true; misses = 0;
      window.__SKW = word;
      qEl.innerHTML = '<div class="clue">' + esc(clue) + '</div>';
      fb.innerHTML = ''; fb.className = 'ch-feedback';
      var letters = word.split(''), sh;
      do { sh = shuffle(letters.slice()); } while (sh.join('') === word && word.length > 1);
      tiles.innerHTML = ''; tileEls = [];
      sh.forEach(function (L) {
        var t = el('button', 'tile', L);
        onPress(t, function () { if (t.disabled) return; Sound.tap(); t.disabled = true; t.className = 'tile used'; typed.push({ L: L, t: t }); render(); if (typed.length === word.length) check(); });
        tiles.appendChild(t); tileEls.push(t);
      });
      render(); drawDots();
      Voice.speak(clue.replace(/_+/g, 'blank'));
    }
    function render() {
      var h = '';
      for (var i = 0; i < word.length; i++) {
        var hintL = (!first && misses >= 2 && i === 0 && !typed[0]) ? word[0] : '';
        h += '<span class="slot' + (typed[i] ? ' filled' : '') + '">' + (typed[i] ? typed[i].L : '<em>' + hintL + '</em>') + '</span>';
      }
      slots.innerHTML = h;
    }
    function clearTyped() { typed.forEach(function (x) { x.t.disabled = false; x.t.className = 'tile'; }); typed = []; render(); }
    function check() {
      var got = typed.map(function (x) { return x.L; }).join('');
      if (got === word) {
        recordStat('spell', first); if (first) { firstTries++; S.stars++; }
        done++; Sound.good();
        var p = praiseWord();
        fb.innerHTML = p + ' <b>' + word + '</b>' + (first ? ' <span class="star">+1 ⭐</span>' : ''); fb.className = 'ch-feedback good';
        Voice.speak(p + ' ' + word.toLowerCase());
        saveGame(); drawDots();
        setTimeout(next, 1400);
      } else {
        if (first) recordStat('spell', false);
        first = false; misses++;
        Sound.bad();
        slots.className = 'sp-slots shake'; setTimeout(function () { slots.className = 'sp-slots'; }, 450);
        fb.innerHTML = pick(RETRY) + '<div class="hint">💡 It starts with <b>' + word[0] + '</b>.</div>'; fb.className = 'ch-feedback bad';
        setTimeout(clearTyped, 500);
      }
    }
    function finish() {
      card.innerHTML = '<div class="ch-done"><div class="burst">🌟</div><h2>Super spelling!</h2><p class="stars">+' + firstTries + ' ⭐</p><button class="btn big ch-ok">Yay!</button></div>';
      Sound.fanfare(); Voice.speak('Super spelling!');
      onPress(card.querySelector('.ch-ok'), function () { closeModal(); resolve({ done: true, firstTries: firstTries }); });
    }
    onPress(card.querySelector('.ch-say'), function () { Voice.speak(clue.replace(/_+/g, 'blank'), true); });
    onPress(card.querySelector('.sp-clear'), function () { clearTyped(); });
    onPress(card.querySelector('.ch-quit'), function () { closeModal(); Voice.stop(); resolve({ done: false }); });
    next();
  });
}

// Firefly Catch — a Math-Blaster style arcade round about self-control.
function fireflyGame(opts) {
  return new Promise(function (resolve) {
    var need = opts.need || 6, caught = 0, oops = 0, firstTries = 0, missThis = false;
    var theme = opts.theme || 'firefly', TH = { firefly: { title: 'Firefly Catch', what: 'firefly', top: '#0b1640', bot: '#1e3a5f', glow: '255,240,120', core: '#fff6b0' }, bubble: { title: 'Bubble Pop', what: 'bubble', top: '#0a4a7a', bot: '#1d8ab0', glow: '190,240,255', core: '#e8fbff' }, snow: { title: 'Snowflake Catch', what: 'snowflake', top: '#3a5a8a', bot: '#9ab8d8', glow: '255,255,255', core: '#ffffff' } }[theme];
    var card = openModal('challenge firefly');
    card.innerHTML = '<div class="ch-head"><div class="ch-title">' + TH.title + '</div><div class="ch-dots"></div></div>' +
      '<div class="ff-q"></div><div class="ff-wrap"><canvas class="ff"></canvas></div><div class="ch-feedback"></div>' +
      '<div class="ch-foot"><button class="btn small ch-say">🔊 Read it</button><button class="btn small ghost ch-quit">Later</button></div>';
    var qEl = card.querySelector('.ff-q'), cv = card.querySelector('canvas'), fb = card.querySelector('.ch-feedback'), dots = card.querySelector('.ch-dots');
    var W = Math.min(560, (card.clientWidth || 500) - 24), H = Math.round(Math.min(330, Math.max(220, window.innerHeight * 0.42)));
    var c = sizeCanvas(cv, W, H);
    var flies = [], q = null, running = true, last = 0, t0 = 0, stars = [];
    for (var s = 0; s < 40; s++) stars.push([Math.random() * W, Math.random() * H * 0.7, Math.random()]);
    function makeQ() {
      var g = S.grade + (opts.harder ? 1 : 0), a, b, ans, txt;
      if (g <= 2) { if (Math.random() < 0.5) { a = randInt(3, 15); b = randInt(2, 10); ans = a + b; txt = a + ' + ' + b; } else { a = randInt(8, 20); b = randInt(1, a - 2); ans = a - b; txt = a + ' − ' + b; } }
      else if (g >= 4) { if (Math.random() < 0.5) { a = randInt(3, 10); b = randInt(3, 10); ans = a * b; txt = a + ' × ' + b; } else { a = randInt(12, 60); b = randInt(8, 39); ans = a + b; txt = a + ' + ' + b; } }
      else { if (Math.random() < 0.6) { a = randInt(2, 9); b = randInt(2, 9); ans = a * b; txt = a + ' × ' + b; } else { b = randInt(2, 9); ans = randInt(2, 9); a = ans * b; txt = a + ' ÷ ' + b; } }
      q = { txt: txt, ans: ans }; missThis = false;
      window.__SKF = { get flies() { return flies; }, get q() { return q; }, cv: cv };
      qEl.innerHTML = 'Catch the ' + TH.what + ' with the answer:<br><span class="big">' + txt + ' = ?</span>';
      Voice.speak('Catch ' + txt);
      flies = [];
      var vals = [ans];
      while (vals.length < 5) { var v = ans + randInt(-6, 6); if (v >= 0 && vals.indexOf(v) < 0) vals.push(v); }
      vals = shuffle(vals);
      for (var i = 0; i < vals.length; i++) flies.push({ v: vals[i], x: 40 + (W - 80) * (i + 0.5) / vals.length, y: 60 + Math.random() * (H - 120), vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 40, ph: Math.random() * 6, gone: 0 });
    }
    function drawDots() { dots.innerHTML = '<span class="on">✨ ' + caught + ' / ' + need + '</span>'; }
    function frame(ts) {
      if (!running) return;
      if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; t0 += dt;
      var grd = c.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, TH.top); grd.addColorStop(1, TH.bot);
      c.fillStyle = grd; c.fillRect(0, 0, W, H);
      for (var s2 = 0; s2 < stars.length; s2++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * Math.abs(Math.sin(t0 + stars[s2][2] * 6))) + ')'; c.fillRect(stars[s2][0], stars[s2][1], 2, 2); }
      c.fillStyle = theme === 'snow' ? '#eef4fb' : (theme === 'bubble' ? '#e8d8a0' : '#163a2a'); c.beginPath(); c.moveTo(0, H); for (var x = 0; x <= W; x += 20) c.lineTo(x, H - 26 - Math.sin(x * 0.05) * 8); c.lineTo(W, H); c.fill();
      for (var i = 0; i < flies.length; i++) {
        var f = flies[i];
        f.ph += dt * 3; f.x += (f.vx + Math.sin(f.ph) * 20) * dt; f.y += (f.vy + Math.cos(f.ph * 0.8) * 16) * dt;
        if (f.x < 30 || f.x > W - 30) f.vx *= -1; if (f.y < 30 || f.y > H - 50) f.vy *= -1;
        f.x = clamp(f.x, 30, W - 30); f.y = clamp(f.y, 30, H - 50);
        var glow = 0.6 + 0.4 * Math.sin(f.ph * 2);
        if (f.gone > 0) { f.gone -= dt; glow *= 0.3; }
        c.fillStyle = 'rgba(' + TH.glow + ',' + (0.18 * glow) + ')'; c.beginPath(); c.arc(f.x, f.y, 30, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(' + TH.glow + ',' + (0.35 * glow) + ')'; c.beginPath(); c.arc(f.x, f.y, 21, 0, Math.PI * 2); c.fill();
        if (theme === 'bubble') { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, 19, 0, Math.PI * 2); c.stroke(); }
        c.fillStyle = f.caught ? '#9be15d' : TH.core; c.beginPath(); c.arc(f.x, f.y, 16, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#3a2a00'; c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(f.v), f.x, f.y + 1);
      }
      requestAnimationFrame(frame);
    }
    function tapAt(px, py) {
      if (!q) return;
      for (var i = 0; i < flies.length; i++) {
        var f = flies[i], dx = px - f.x, dy = py - f.y;
        if (dx * dx + dy * dy < 34 * 34 && f.gone <= 0) {
          if (f.v === q.ans) {
            f.caught = true; caught++; recordStat('firefly', !missThis); if (!missThis) { firstTries++; S.stars++; }
            Sound.good(); fb.innerHTML = praiseWord() + (missThis ? '' : ' <span class="star">+1 ⭐</span>'); fb.className = 'ch-feedback good';
            drawDots(); saveGame();
            var qq = q; q = null;
            setTimeout(function () { if (caught >= need) finish(); else makeQ(); void qq; }, 700);
          } else {
            if (!missThis) recordStat('firefly', false);
            missThis = true; oops++; f.gone = 1.2; Sound.bad();
            fb.innerHTML = 'Whoa, slow down! Wait for the right one. ' + q.txt + ' = ?'; fb.className = 'ch-feedback bad';
          }
          return;
        }
      }
    }
    function evtPos(e) { var r = cv.getBoundingClientRect(); var p = e.changedTouches ? e.changedTouches[0] : e; return [p.clientX - r.left, p.clientY - r.top]; }
    cv.addEventListener('touchstart', function (e) { e.preventDefault(); var p = evtPos(e); tapAt(p[0], p[1]); }, { passive: false });
    cv.addEventListener('mousedown', function (e) { var p = evtPos(e); tapAt(p[0], p[1]); });
    function finish() {
      running = false;
      var calm = oops === 0 ? 'Perfect self-control! You waited for every right answer.' : (oops <= 3 ? 'Great self-control! You slowed down and thought.' : 'You did it! Next time, try to stop and think before you tap.');
      card.innerHTML = '<div class="ch-done"><div class="burst">✨</div><h2>You did it!</h2><p>' + calm + '</p><p class="stars">+' + firstTries + ' ⭐</p><button class="btn big ch-ok">Yay!</button></div>';
      Sound.fanfare(); Voice.speak('All fireflies caught! ' + calm);
      onPress(card.querySelector('.ch-ok'), function () { closeModal(); resolve({ done: true, firstTries: firstTries, oops: oops }); });
    }
    onPress(card.querySelector('.ch-say'), function () { if (q) Voice.speak('Catch ' + q.txt, true); });
    onPress(card.querySelector('.ch-quit'), function () { running = false; closeModal(); Voice.stop(); resolve({ done: false }); });
    drawDots(); makeQ(); requestAnimationFrame(frame);
  });
}

var SKILL_NAMES = { add: 'Adding', sub: 'Subtracting', mult: 'Multiplying', div: 'Dividing', count: 'Skip Counting', skip: 'Number Patterns', place: 'Place Value', compare: 'Comparing Numbers', time: 'Telling Time', money: 'Counting Money', frac: 'Fractions', rhyme: 'Rhyming', words: 'Word Meanings', share: 'Fair Sharing', wordprob: 'Story Problems', read: 'Reading Stories', spell: 'Spelling', firefly: 'Quick Math (Fireflies)' };
