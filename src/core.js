// ===== core.js — utilities, state, save, sound, speech =====
var TILE = 16;
var MAP_W = 60, MAP_H = 44;

function rand(n) { return Math.floor(Math.random() * n); }
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[rand(arr.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rand(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function $(id) { return document.getElementById(id); }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// seeded random for stable map decoration
var _seed = 1337;
function srand() { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; }

// ---------- Game state ----------
var SAVE_KEY = 'seedkeeper_save_v1';
var S = null;

function newState() {
  return {
    v: 1,
    name: 'Friend',
    look: { skin: 1, hair: 0, hairStyle: 0, shirt: 0, hat: -1 },
    grade: 2,
    readAloud: true,
    sound: true,
    px: 23, py: 17, dir: 'down',
    flags: {},
    seeds: {},     // earned (carried) seeds
    planted: {},   // planted seeds
    gems: {},
    hats: {},
    stars: 0,
    stats: {},
    bookmarks: 0,
    playTime: 0,
    created: Date.now()
  };
}
function saveGame() {
  if (!S) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
}
function loadGame() {
  try {
    var t = localStorage.getItem(SAVE_KEY);
    if (t) {
      var o = JSON.parse(t);
      var base = newState();
      for (var k in base) if (!(k in o)) o[k] = base[k];
      return o;
    }
  } catch (e) {}
  return null;
}
function clearGame() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function flag(k) { return !!(S && S.flags[k]); }
function setFlag(k, v) { S.flags[k] = (v === undefined) ? true : v; saveGame(); }
function recordStat(skill, correct) {
  if (!S.stats[skill]) S.stats[skill] = { c: 0, a: 0 };
  S.stats[skill].a++;
  if (correct) S.stats[skill].c++;
}

// ---------- Sound (generated, no files) ----------
var Sound = (function () {
  var ctx = null;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (!S || !S.sound) return;
    var c = ensure(); if (!c) return;
    var t = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  var NOTE = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047 };
  function melody(seq, tempo, type) {
    var t = 0;
    for (var i = 0; i < seq.length; i++) {
      var n = seq[i][0], d = seq[i][1] * (tempo || 0.22);
      if (n) tone(NOTE[n], d * 0.95, type || 'triangle', 0.13, t);
      t += d;
    }
    return t;
  }
  return {
    unlock: function () {
      var c = ensure(); if (!c) return;
      try { var b = c.createBuffer(1, 1, 22050); var s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {}
    },
    blip: function () { tone(740, 0.04, 'square', 0.025); },
    tap: function () { tone(520, 0.06, 'triangle', 0.08); },
    good: function () { tone(523, 0.12, 'triangle', 0.16); tone(659, 0.12, 'triangle', 0.16, 0.09); tone(784, 0.22, 'triangle', 0.16, 0.18); },
    bad: function () { tone(247, 0.16, 'sine', 0.12); tone(208, 0.22, 'sine', 0.1, 0.12); },
    gem: function () { tone(988, 0.08, 'sine', 0.12); tone(1319, 0.08, 'sine', 0.12, 0.07); tone(1760, 0.16, 'sine', 0.12, 0.14); },
    step: function () { tone(120, 0.03, 'sine', 0.03); },
    fanfare: function () { melody([['C5', 1], ['E5', 1], ['G5', 1], ['C6', 3]], 0.14, 'triangle'); },
    song: function () { // a little "joyful noise"
      return melody([['C5', 1], ['C5', 1], ['G4', 1], ['A4', 1], ['C5', 2], ['E5', 2], ['D5', 1], ['C5', 1], ['D5', 1], ['E5', 1], ['C5', 4],
        ['E5', 1], ['F5', 1], ['G5', 2], ['E5', 1], ['C5', 1], ['D5', 2], ['G4', 2], ['C5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['C6', 4]], 0.2, 'triangle');
    },
    bell: function () { tone(523, 1.2, 'sine', 0.15); tone(1046, 1.0, 'sine', 0.05); tone(392, 1.4, 'sine', 0.1, 0.6); tone(784, 1.0, 'sine', 0.04, 0.6); },
    bloom: function () { melody([['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['C6', 4]], 0.16, 'sine'); }
  };
})();

// ---------- Read-aloud (Web Speech) ----------
var Voice = (function () {
  var voice = null, unlocked = false;
  function pickVoice() {
    if (voice || !window.speechSynthesis) return voice;
    var vs = speechSynthesis.getVoices() || [];
    var prefs = ['Samantha', 'Karen', 'Moira', 'Tessa', 'Google US English'];
    for (var p = 0; p < prefs.length; p++) for (var i = 0; i < vs.length; i++) if (vs[i].name.indexOf(prefs[p]) === 0) { voice = vs[i]; return voice; }
    for (var j = 0; j < vs.length; j++) if (/^en[-_]US/i.test(vs[j].lang)) { voice = vs[j]; return voice; }
    return null;
  }
  function clean(t) {
    t = String(t).replace(/<[^>]+>/g, ' ');
    t = t.replace(/[\uD800-\uDFFF]/g, '').replace(/[☀-➿⭐⬆↔-⇿]/g, '');
    t = t.replace(/(\d)\s*×\s*(\d)/g, '$1 times $2').replace(/(\d)\s*÷\s*(\d)/g, '$1 divided by $2');
    t = t.replace(/(\d)\s*\+\s*(\d)/g, '$1 plus $2').replace(/(\d)\s*[−-]\s*(\d)/g, '$1 minus $2');
    t = t.replace(/=\s*\?/g, 'equals what?').replace(/_{2,}/g, ' blank ').replace(/¢/g, ' cents');
    t = t.replace(/\.\.\./g, ', ');
    return t.replace(/\s+/g, ' ').trim();
  }
  return {
    unlock: function () {
      if (unlocked || !window.speechSynthesis) return;
      unlocked = true;
      try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
    },
    speak: function (text, force) {
      if (!window.speechSynthesis || !S) return;
      if (!S.readAloud && !force) return;
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(clean(text));
        u.rate = 0.9; u.pitch = 1.05; u.lang = 'en-US';
        var v = pickVoice(); if (v) u.voice = v;
        speechSynthesis.speak(u);
      } catch (e) {}
    },
    stop: function () { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  };
})();
if (window.speechSynthesis && speechSynthesis.addEventListener) { try { speechSynthesis.addEventListener('voiceschanged', function () {}); } catch (e) {} }

// press helper: works with touch + mouse, avoids iOS double-tap zoom & ghost clicks
function onPress(elem, fn, upFn) {
  var touched = false;
  elem.addEventListener('touchstart', function (e) { touched = true; e.preventDefault(); firstGesture(); fn(e); }, { passive: false });
  elem.addEventListener('touchend', function (e) { e.preventDefault(); if (upFn) upFn(e); }, { passive: false });
  elem.addEventListener('touchcancel', function (e) { if (upFn) upFn(e); });
  elem.addEventListener('mousedown', function (e) { if (touched) return; firstGesture(); fn(e); });
  elem.addEventListener('mouseup', function (e) { if (touched) return; if (upFn) upFn(e); });
  elem.addEventListener('mouseleave', function (e) { if (touched) return; if (upFn) upFn(e); });
}
var _gestured = false;
function firstGesture() {
  if (_gestured) return; _gestured = true;
  Sound.unlock(); Voice.unlock();
}
