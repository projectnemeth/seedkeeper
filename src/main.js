// ===== main.js — game loop, levels, rendering, movement, input =====
var Game = (function () {
  var view, vc, mapCv = null, mc, scale = 3, VW = 320, VH = 240;
  var player = { x: 24, y: 16, fx: 0, fy: 0, moving: false, tx: 0, ty: 0, dir: 'down', frame: 0, animT: 0 };
  var path = [], pendingInteract = null, heldDir = null, keyDir = null;
  var camX = 0, camY = 0, time = 0, lastTs = 0, lastRegion = '', running = false, transitioning = false;
  var particles = [], trail = [], tapMark = null, gathered = null, ambient = [];
  var SPEED = 78;

  function init() {
    view = $('view'); vc = view.getContext('2d');
    indexNPCs();
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 300); });
    setupInput();
  }
  function renderMap() {
    if (!mapCv || mapCv.width !== MAP_W * TILE || mapCv.height !== MAP_H * TILE) { mapCv = newCanvas(MAP_W * TILE, MAP_H * TILE); mc = mapCv.getContext('2d'); }
    for (var y = 0; y < MAP_H; y++) for (var x = 0; x < MAP_W; x++) drawTile(mc, tget(x, y), x * TILE, y * TILE, x, y, tileQuery);
  }
  function renderArea(x0, y0, x1, y1) {
    for (var y = Math.max(0, y0); y <= Math.min(MAP_H - 1, y1); y++) for (var x = Math.max(0, x0); x <= Math.min(MAP_W - 1, x1); x++) drawTile(mc, tget(x, y), x * TILE, y * TILE, x, y, tileQuery);
  }
  function setTile(x, y, t) { tset(x, y, t); renderArea(x - 1, y - 1, x + 1, y + 1); }
  function resize() {
    var W = window.innerWidth, H = window.innerHeight;
    scale = Math.max(2, Math.floor(Math.min(W, H) / 220));
    if (Math.max(W, H) / scale > 480) scale++;
    VW = Math.ceil(W / scale); VH = Math.ceil(H / scale);
    view.width = VW; view.height = VH;
    view.style.width = (VW * scale) + 'px'; view.style.height = (VH * scale) + 'px';
    noSmooth(vc);
  }

  // ---------- levels ----------
  function loadLevel(id, x, y, dir) {
    LV = LEVELS[id] || LEVELS.valley; id = LV.id;
    LV.build();
    if (LV.onEnter) LV.onEnter();
    NPCS = LV.npcs; GEMS = LV.gems; ITEMS = LV.items || [];
    if (!LV.interior) {
      var spots = GEMS.concat(ITEMS);
      for (var si = 0; si < spots.length; si++) {
        var sxp = spots[si].x, syp = spots[si].y;
        if (SOLID[tget(sxp, syp)] && tget(sxp, syp) !== T.WATER && tget(sxp, syp) !== T.DEEP) {
          var sandy = tget(sxp - 1, syp) === T.SAND || tget(sxp + 1, syp) === T.SAND || tget(sxp, syp - 1) === T.SAND || tget(sxp, syp + 1) === T.SAND;
          tset(sxp, syp, sandy ? T.SAND : (tileQuery(sxp, syp, 'snowy') ? T.SNOW : T.GRASS));
        }
      }
    }
    refreshNPCs();
    creatures = LV.spawn ? LV.spawn() : [];
    if (S.follower) {
      var f = makeCreature(S.follower.kind, x, y, null);
      f.following = true; f.id = S.follower.id; f.lost = !!S.follower.lost; f.special = !!S.follower.special;
      creatures.push(f);
    }
    renderMap();
    player.x = player.tx = x; player.y = player.ty = y; player.fx = x * TILE; player.fy = y * TILE; player.moving = false;
    if (dir) player.dir = dir;
    path = []; pendingInteract = null; trail = [];
    S.level = id; S.px = x; S.py = y; S.dir = player.dir;
    ambient = [];
    var amb = LV.ambient || (LV.interior ? null : 'butterflies');
    if (amb && amb !== 'snow') for (var i = 0; i < 10; i++) ambient.push({ x: Math.random() * MAP_W * TILE, y: Math.random() * MAP_H * TILE, ph: Math.random() * 6, col: pick(['#ffd93b', '#ff8fc8', '#ffffff', '#9ad4f5']), kind: amb });
    lastRegion = regionAt(x, y);
    banner(lastRegion);
    updateHUD();
    saveGame();
    var vk = 'visited_' + id;
    if (!S.flags[vk]) { S.flags[vk] = true; if (LV.firstVisit) setTimeout(function () { runScript(LV.firstVisit); }, 400); }
  }
  function goLevel(id, x, y, dir) {
    if (transitioning) return Promise.resolve();
    transitioning = true; stopMoving();
    var fade = $('fade');
    fade.className = 'on';
    return new Promise(function (res) {
      setTimeout(function () {
        loadLevel(id, x, y, dir);
        fade.className = '';
        setTimeout(function () { transitioning = false; res(); }, 250);
      }, 260);
    });
  }
  function enterDoor(x, y) {
    var to = DOORS[x + ',' + y]; if (!to) return false;
    var L = LEVELS[to];
    if (L.locked && L.locked()) { runScript(function () { return narrate(L.lockedText || 'The door is locked.'); }); return true; }
    Sound.tap();
    goLevel(to, L.start.x, L.start.y, 'up');
    return true;
  }
  function exitInterior() {
    var L = LV; if (!L.interior) return;
    goLevel(L.parent, L.door.x, L.door.y + 1, 'down');
  }

  function start(isNew) {
    running = true;
    if (!S.level || !LEVELS[S.level]) S.level = 'valley';
    if (flag('sheepFollowing') && !flag('sheepFound') && !S.follower) S.follower = { kind: 'sheep', id: 'lostSheep', lost: true };
    loadLevel(S.level, S.px, S.py, S.dir || 'down');
    $('hud').className = 'show'; $('controls').className = 'show';
    if (!lastTs) requestAnimationFrame(loop);
    if (isNew) runScript(introScene);
  }

  // ---------- input ----------
  function setupInput() {
    var pads = document.querySelectorAll('#dpad button');
    for (var i = 0; i < pads.length; i++) (function (b) {
      var d = b.getAttribute('data-d');
      onPress(b, function () { if (UI.advance && !UI.busy) return; heldDir = d; path = []; pendingInteract = null; b.className = 'on'; }, function () { if (heldDir === d) heldDir = null; b.className = ''; });
    })(pads[i]);
    onPress($('abtn'), function () { pressA(); });
    onPress($('dialog'), function () { if (UI.advance) UI.advance(); });
    onPress($('dspeak'), function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (UI.lastSpeech) Voice.speak(UI.lastSpeech, true); });
    $('dspeak').addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    onPress($('btnJournal'), function () { Sound.tap(); openJournal(); });
    onPress($('btnParent'), function () { Sound.tap(); openParentGate(); });
    view.addEventListener('touchstart', function (e) { e.preventDefault(); firstGesture(); var t = e.changedTouches[0]; tapScreen(t.clientX, t.clientY); }, { passive: false });
    view.addEventListener('mousedown', function (e) { firstGesture(); tapScreen(e.clientX, e.clientY); });
    var keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
    document.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      firstGesture();
      if (keys[e.key]) { keyDir = keys[e.key]; path = []; pendingInteract = null; e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { pressA(); e.preventDefault(); }
      if (e.key === 'j' || e.key === 'J') openJournal();
    });
    document.addEventListener('keyup', function (e) { if (keys[e.key] === keyDir) keyDir = null; });
    document.addEventListener('touchmove', function (e) { var m = $('mcard'); if (m && m.contains(e.target)) return; e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  }
  function pressA() {
    if (UI.advance) { UI.advance(); return; }
    if (UI.busy || modalOpen() || transitioning) return;
    var d = dirVec(player.dir);
    tryInteract(player.x + d[0], player.y + d[1], d);
  }
  function dirVec(d) { return d === 'up' ? [0, -1] : d === 'down' ? [0, 1] : d === 'left' ? [-1, 0] : [1, 0]; }
  function tapScreen(cx, cy) {
    if (UI.advance) { UI.advance(); return; }
    if (UI.busy || modalOpen() || !running || transitioning) return;
    var r = view.getBoundingClientRect();
    var wx = (cx - r.left) / scale + camX, wy = (cy - r.top) / scale + camY;
    var tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
    var target = npcAt(tx, ty) || npcAt(tx, ty + 1);
    if (target && !npcAt(tx, ty)) ty = ty + 1;
    var cr = creatureAt(tx, ty);
    var interactable = target || (cr && !cr.following) || isInteractTile(tx, ty) || DOORS[tx + ',' + ty];
    if (tx === player.x && ty === player.y) return;
    var p = findPath(player.x, player.y, tx, ty);
    if (p === null) { tapMark = { x: tx, y: ty, t: 0.5, bad: true }; return; }
    path = p;
    pendingInteract = interactable ? { x: tx, y: ty } : null;
    tapMark = { x: tx, y: ty, t: 0.6 };
    if (!path.length && pendingInteract) arrive();
  }
  function isInteractTile(x, y) {
    var t = tget(x, y);
    return t === T.SIGN || t === T.PLOT || t === T.DOOR || t === T.FOUNTAIN || t === T.BROKEN || t === T.BLOCK || t === T.BED || t === T.APPLE ||
      t === T.LANTERN || t === T.FEAST || t === T.CAVE || t === T.CDOOR || t === T.SNOWDRIFT || t === T.BOAT || t === T.HIVE || t === T.WELL || t === T.BOOKS || t === T.OVEN ||
      t === T.FIRE || t === T.CLOCKW || t === T.BOARD || t === T.IBED || t === T.LOGPILE || t === T.CRYST || t === T.PUMPKIN || t === T.STALL || t === T.TIDE || t === T.COUNTER;
  }
  function creatureAt(x, y) { for (var i = 0; i < creatures.length; i++) if (creatures[i].x === x && creatures[i].y === y) return creatures[i]; return null; }
  function faceToward(x, y) {
    var dx = x - player.x, dy = y - player.y;
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx > 0 ? 'right' : 'left'; else if (dy !== 0) player.dir = dy > 0 ? 'down' : 'up';
  }
  function arrive() {
    var pi = pendingInteract; pendingInteract = null;
    if (!pi) return;
    var dist = Math.abs(pi.x - player.x) + Math.abs(pi.y - player.y);
    if (dist === 2 && (pi.x === player.x || pi.y === player.y)) {
      var mx = (pi.x + player.x) / 2, my = (pi.y + player.y) / 2;
      if (tget(mx, my) !== T.COUNTER) return;
      faceToward(pi.x, pi.y); tryInteract(mx, my, dirVec(player.dir)); return;
    }
    if (dist > 1) return;
    faceToward(pi.x, pi.y);
    tryInteract(pi.x, pi.y, dirVec(player.dir));
  }
  function talkTo(n) {
    var dx = player.x - n.x, dy = player.y - n.y;
    if (!n.look.lying && !n.noTurn) n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    var fn = TALK[n.talk || n.id];
    if (fn) runScript(function () { return fn(n); });
  }
  function tryInteract(x, y, d) {
    var n = npcAt(x, y);
    if (n) { talkTo(n); return; }
    if (tget(x, y) === T.COUNTER && d) { var n2 = npcAt(x + d[0], y + d[1]); if (n2) { talkTo(n2); return; } }
    var cr = creatureAt(x, y);
    if (cr && !cr.following) { runScript(function () { return interactCreature(cr); }); return; }
    if (DOORS[x + ',' + y]) { enterDoor(x, y); return; }
    if (isInteractTile(x, y)) runScript(function () { return interactTile(x, y); });
  }
  function stopMoving() { path = []; heldDir = null; keyDir = null; pendingInteract = null; var pads = document.querySelectorAll('#dpad button'); for (var i = 0; i < pads.length; i++) pads[i].className = ''; }

  // ---------- update ----------
  function update(dt) {
    time += dt;
    if (S) S.playTime += dt;
    if (Math.floor(time * 4) !== Math.floor((time - dt) * 4)) refreshNPCs();
    if (player.moving) {
      var tx = player.tx * TILE, ty = player.ty * TILE, step = SPEED * dt;
      var dx = tx - player.fx, dy = ty - player.fy;
      if (Math.abs(dx) <= step && Math.abs(dy) <= step) { player.fx = tx; player.fy = ty; player.moving = false; player.x = player.tx; player.y = player.ty; onStep(); }
      else { player.fx += Math.sign(dx) * Math.min(step, Math.abs(dx)); player.fy += Math.sign(dy) * Math.min(step, Math.abs(dy)); }
      player.animT += dt; if (player.animT > 0.14) { player.animT = 0; player.frame ^= 1; }
    }
    if (!player.moving && !UI.busy && !modalOpen() && !transitioning) {
      var want = heldDir || keyDir;
      if (want) {
        path = []; pendingInteract = null;
        var v = dirVec(want); player.dir = want;
        var nx0 = player.x + v[0], ny0 = player.y + v[1];
        if (walkable(nx0, ny0)) beginStep(nx0, ny0);
        else if (DOORS[nx0 + ',' + ny0] && want === 'up') { stopMoving(); enterDoor(nx0, ny0); }
      } else if (path.length) {
        var nx = path[0];
        if (walkable(nx.x, nx.y)) { path.shift(); faceToward(nx.x, nx.y); beginStep(nx.x, nx.y); }
        else { path = []; }
      } else if (pendingInteract) arrive();
      else player.frame = 0;
    }
    for (var i = 0; i < creatures.length; i++) updateCreature(creatures[i], dt);
    for (var p = particles.length - 1; p >= 0; p--) {
      var q = particles[p]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt;
      if (q.life <= 0) particles.splice(p, 1);
    }
    if (tapMark) { tapMark.t -= dt; if (tapMark.t <= 0) tapMark = null; }
    if (Math.random() < dt * 2) {
      for (var g = 0; g < GEMS.length; g++) if (!S.gems[gemKey(LV.id, g)] && Math.random() < 0.3) particles.push({ x: GEMS[g].x * TILE + 8 + (Math.random() - 0.5) * 12, y: GEMS[g].y * TILE + 4 + (Math.random() - 0.5) * 10, vx: 0, vy: -6, life: 0.6, col: '#ffffff', size: 1 });
    }
    if (LV.ambient === 'snow' && (!LV.snowLine || player.y < LV.snowLine) && Math.random() < dt * 25) particles.push({ x: camX + Math.random() * VW, y: camY - 4, vx: (Math.random() - 0.5) * 8, vy: 14 + Math.random() * 10, life: VH / 16, col: '#ffffff', size: 1, snow: true });
  }
  function beginStep(x, y) {
    player.tx = x; player.ty = y; player.moving = true;
    trail.unshift({ x: player.x, y: player.y }); if (trail.length > 4) trail.pop();
    var fol = follower();
    if (fol) { var t = trail[0]; fol.tx = t.x; fol.ty = t.y; fol.moving = true; fol.dir = t.x < fol.x ? 'left' : (t.x > fol.x ? 'right' : fol.dir); }
  }
  function onStep() {
    S.px = player.x; S.py = player.y; S.dir = player.dir;
    if (tget(player.x, player.y) === T.MAT && LV.interior) { exitInterior(); return; }
    for (var g = 0; g < GEMS.length; g++) if (!S.gems[gemKey(LV.id, g)] && GEMS[g].x === player.x && GEMS[g].y === player.y) collectGem(g);
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      if (it.x === player.x && it.y === player.y && it.avail()) { stopMoving(); (function (it2) { runScript(function () { return it2.take(); }); })(it); break; }
    }
    if (LV.onStep) LV.onStep(player.x, player.y);
    var reg = regionAt(player.x, player.y);
    if (reg !== lastRegion) { lastRegion = reg; banner(reg); }
    if (Math.random() < 0.03) saveGame();
  }
  function collectGem(g) {
    S.gems[gemKey(LV.id, g)] = true; S.stars += 2; saveGame(); updateHUD();
    Sound.gem(); burst(GEMS[g].x, GEMS[g].y, '#7be3ff');
    var ch = LV.chapter, n = gemsFound(ch), tot = chapterGems(ch).length;
    stopMoving();
    runScript(function () { return narrate('💎 You found a Star Gem! (' + n + ' of ' + tot + ' in this chapter) +2 ⭐<br>' + GEMS[g].fact); });
  }
  function follower() { for (var i = 0; i < creatures.length; i++) if (creatures[i].following) return creatures[i]; return null; }
  function updateCreature(c, dt) {
    if (c.moving) {
      var tx = c.tx * TILE, ty = c.ty * TILE, sp = (c.following ? SPEED : 26) * dt;
      var dx = tx - c.fx, dy = ty - c.fy;
      if (Math.abs(dx) <= sp && Math.abs(dy) <= sp) { c.fx = tx; c.fy = ty; c.x = c.tx; c.y = c.ty; c.moving = false; }
      else { c.fx += Math.sign(dx) * Math.min(sp, Math.abs(dx)); c.fy += Math.sign(dy) * Math.min(sp, Math.abs(dy)); }
      c.frame += dt * 6;
      return;
    }
    if (c.following || !c.bounds || c.still) return;
    c.timer -= dt;
    if (c.timer <= 0) {
      c.timer = 1 + Math.random() * 3;
      var dirs = [[1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down'], [0, -1, 'up']], d = pick(dirs);
      var nx = c.x + d[0], ny = c.y + d[1], b = c.bounds;
      if (nx >= b.x0 && nx <= b.x1 && ny >= b.y0 && ny <= b.y1 && walkable(nx, ny) && !(nx === player.x && ny === player.y) && !creatureAt(nx, ny)) {
        c.tx = nx; c.ty = ny; c.moving = true; if (d[2] === 'left' || d[2] === 'right') c.dir = d[2];
      }
    }
  }
  function creatureImg(c) {
    var fr = c.moving ? (Math.floor(c.frame) % 2) : 0, lr = (c.dir === 'right') ? 'right' : 'left';
    switch (c.kind) {
      case 'sheep': return sheepSprite(lr, fr, c.lost);
      case 'chicken': return chickenSprite(lr, fr);
      case 'cat': return catSprite(Math.floor(time * 2) % 2);
      case 'goat': return goatSprite(lr, fr, c.special);
      case 'crab': return crabSprite(Math.floor(time * 3 + c.x) % 2);
      case 'pelican': return pelicanSprite(Math.floor(time * 1.5) % 2, c.hurt && !flag('c2_gentleDone'));
      case 'horse': return horseSprite(Math.floor(time * 1.2) % 2);
      case 'dog': return dogSprite(Math.floor(time * 3) % 2);
    }
    return catSprite(0);
  }

  // ---------- render ----------
  function bubble(bx, by, ind) {
    if (ind === '!') {
      vc.fillStyle = '#2a2222'; vc.fillRect(bx, by, 9, 10); vc.fillStyle = '#ffd93b'; vc.fillRect(bx + 1, by + 1, 7, 8);
      vc.fillStyle = '#2a2222'; vc.fillRect(bx + 4, by + 2, 1, 4); vc.fillRect(bx + 4, by + 7, 1, 1); vc.fillRect(bx + 3, by + 10, 3, 1);
    } else {
      vc.fillStyle = '#2a2222'; vc.fillRect(bx, by + 1, 9, 7); vc.fillStyle = '#ffffff'; vc.fillRect(bx + 1, by + 2, 7, 5);
      vc.fillStyle = '#2a2222'; vc.fillRect(bx + 2, by + 4, 1, 1); vc.fillRect(bx + 4, by + 4, 1, 1); vc.fillRect(bx + 6, by + 4, 1, 1);
    }
  }
  function doorIndicator(levelId) {
    var L = LEVELS[levelId]; if (!L) return null; var best = null;
    for (var i = 0; i < L.npcs.length; i++) { var n = L.npcs[i]; if (n.showIf && !n.showIf()) continue; var ind = npcIndicator(n); if (ind === '!') return '!'; if (ind) best = ind; }
    if (L.doorHint && L.doorHint()) return L.doorHint();
    return best;
  }
  function render() {
    var pcx = player.fx + 8, pcy = player.fy + 8;
    camX = Math.round(clamp(pcx - VW / 2, 0, Math.max(0, MAP_W * TILE - VW)));
    camY = Math.round(clamp(pcy - VH / 2, 0, Math.max(0, MAP_H * TILE - VH)));
    if (MAP_W * TILE < VW) camX = -Math.floor((VW - MAP_W * TILE) / 2);
    if (MAP_H * TILE < VH) camY = -Math.floor((VH - MAP_H * TILE) / 2);
    vc.fillStyle = LV.interior ? '#1e140c' : (LV.edgeColor || '#2f7a2e'); vc.fillRect(0, 0, VW, VH);
    var sx = Math.max(0, camX), sy = Math.max(0, camY);
    var sw = Math.min(VW - (sx - camX), MAP_W * TILE - sx), sh = Math.min(VH - (sy - camY), MAP_H * TILE - sy);
    vc.drawImage(mapCv, sx, sy, sw, sh, sx - camX, sy - camY, sw, sh);
    var x0 = Math.floor(camX / TILE), y0 = Math.floor(camY / TILE), x1 = x0 + Math.ceil(VW / TILE) + 1, y1 = y0 + Math.ceil(VH / TILE) + 1;
    vc.fillStyle = 'rgba(255,255,255,0.75)';
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      var t = tget(tx, ty);
      if (t === T.WATER || t === T.DEEP) {
        var ph = (time * 0.9 + h2(tx, ty) * 6) % 3;
        if (ph < 0.5) vc.fillRect(tx * TILE - camX + 3 + Math.floor(h2(ty, tx) * 8), ty * TILE - camY + 3 + Math.floor(h2(tx + 3, ty) * 9), 2, 1);
      } else if (t === T.FOUNTAIN) {
        var f = Math.floor(time * 6) % 3;
        vc.fillRect(tx * TILE - camX + 5 + f * 2, ty * TILE - camY + 2 + f, 1, 1); vc.fillRect(tx * TILE - camX + 10 - f, ty * TILE - camY + 3 + f, 1, 1);
      } else if (t === T.FIRE) {
        vc.fillStyle = Math.floor(time * 8 + tx) % 2 ? '#ffd93b' : '#ff6b2f'; vc.fillRect(tx * TILE - camX + 6, ty * TILE - camY + 9, 4, 2); vc.fillStyle = 'rgba(255,255,255,0.75)';
      } else if (t === T.FALLS) {
        var fo = Math.floor(time * 20) % 16; vc.fillRect(tx * TILE - camX + 3, ty * TILE - camY + fo, 1, 3); vc.fillRect(tx * TILE - camX + 11, ty * TILE - camY + (fo + 8) % 16, 1, 3);
      } else if (t === T.CRYST && Math.floor(time * 2 + tx * 3 + ty) % 5 === 0) {
        vc.fillStyle = '#ffffff'; vc.fillRect(tx * TILE - camX + 8, ty * TILE - camY + 3, 1, 1); vc.fillStyle = 'rgba(255,255,255,0.75)';
      }
    }
    var list = [], i;
    if (LV.extras) LV.extras(list, time);
    for (i = 0; i < GEMS.length; i++) if (!S.gems[gemKey(LV.id, i)]) list.push({ y: GEMS[i].y * TILE, img: gemSprite(), x: GEMS[i].x * TILE, top: GEMS[i].y * TILE + Math.round(Math.sin(time * 3 + i) * 2) - 2 });
    for (i = 0; i < ITEMS.length; i++) if (ITEMS[i].avail()) list.push({ y: ITEMS[i].y * TILE, img: itemSprite(ITEMS[i].spr), x: ITEMS[i].x * TILE, top: ITEMS[i].y * TILE + Math.round(Math.sin(time * 3 + i) * 1.5) });
    for (i = 0; i < NPCS.length; i++) {
      var n = NPCS[i]; if (n.hidden) continue;
      var fr = n.anim ? (Math.floor(time * 2 + i) % 2) : 0;
      list.push({ y: n.y * TILE + 1, img: personSprite(n.look, n.dir, fr), x: n.x * TILE, top: n.y * TILE - (n.look.lying ? 2 : 4) });
    }
    for (i = 0; i < creatures.length; i++) { var c = creatures[i]; list.push({ y: c.fy, img: creatureImg(c), x: c.fx, top: c.fy - 1 }); }
    list.push({ y: player.fy + 2, img: personSprite(playerLook(), player.dir, player.moving ? player.frame : 0), x: player.fx, top: player.fy - 4 });
    list.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.x - camX < -64 || d.x - camX > VW + 16 || d.top - camY < -80 || d.top - camY > VH + 16) continue;
      vc.drawImage(d.img, Math.round(d.x - camX), Math.round(d.top - camY));
    }
    for (i = 0; i < NPCS.length; i++) {
      var nn = NPCS[i]; if (nn.hidden) continue;
      var ind = npcIndicator(nn); if (!ind) continue;
      var bx = nn.x * TILE - camX + 4, by = nn.y * TILE - camY - 14 + Math.round(Math.sin(time * 4 + i) * 1.5);
      if (nn.look.lying) by += 6;
      bubble(bx, by, ind);
    }
    for (var key in DOORS) {
      var di = doorIndicator(DOORS[key]); if (!di) continue;
      var parts = key.split(','), ddx = +parts[0] * TILE - camX + 4, ddy = +parts[1] * TILE - camY - 12 + Math.round(Math.sin(time * 4) * 1.5);
      if (ddx < -16 || ddx > VW || ddy < -16 || ddy > VH) continue;
      bubble(ddx, ddy, di);
    }
    for (i = 0; i < ambient.length; i++) {
      var a = ambient[i]; a.ph += 0.05;
      if (a.kind === 'gulls') { a.x += 0.6; a.y += Math.sin(a.ph) * 0.2; if (a.x > MAP_W * TILE) a.x = -10; }
      else { a.x += Math.cos(a.ph * 0.7) * 0.4; a.y += Math.sin(a.ph * 0.5) * 0.3; }
      var axx = Math.round(a.x - camX), ayy = Math.round(a.y - camY);
      if (axx < -6 || axx > VW || ayy < -6 || ayy > VH) continue;
      if (a.kind === 'gulls') { var fl = Math.floor(a.ph * 3) % 2; vc.fillStyle = '#ffffff'; vc.fillRect(axx - 3, ayy - fl, 3, 1); vc.fillRect(axx + 1, ayy - fl, 3, 1); vc.fillRect(axx, ayy, 1, 1); }
      else if (a.kind === 'fireflies') { vc.fillStyle = 'rgba(255,240,120,' + (0.4 + 0.4 * Math.sin(a.ph * 3)) + ')'; vc.fillRect(axx - 1, ayy - 1, 3, 3); }
      else { vc.fillStyle = a.col; var flap = Math.floor(a.ph * 4) % 2; vc.fillRect(axx - 2, ayy - flap, 2, 2); vc.fillRect(axx + 1, ayy - flap, 2, 2); vc.fillStyle = '#333'; vc.fillRect(axx, ayy, 1, 2); }
    }
    for (i = 0; i < particles.length; i++) {
      var q = particles[i];
      vc.globalAlpha = q.snow ? 0.9 : Math.min(1, q.life * 2);
      if (q.heart) { vc.fillStyle = '#ff4f7a'; var hx = Math.round(q.x - camX), hy = Math.round(q.y - camY); vc.fillRect(hx, hy, 2, 2); vc.fillRect(hx + 3, hy, 2, 2); vc.fillRect(hx, hy + 1, 5, 2); vc.fillRect(hx + 1, hy + 3, 3, 1); vc.fillRect(hx + 2, hy + 4, 1, 1); }
      else if (q.note) { vc.fillStyle = q.col; var nx2 = Math.round(q.x - camX), ny2 = Math.round(q.y - camY); vc.fillRect(nx2, ny2, 3, 2); vc.fillRect(nx2 + 2, ny2 - 5, 1, 6); vc.fillRect(nx2 + 2, ny2 - 5, 3, 1); }
      else { vc.fillStyle = q.col; vc.fillRect(Math.round(q.x - camX), Math.round(q.y - camY), q.size || 2, q.size || 2); }
    }
    vc.globalAlpha = 1;
    if (LV.overlay) LV.overlay(vc, camX, camY, time, VW, VH);
    if (LV.dark) {
      var g = vc.createRadialGradient(pcx - camX, pcy - camY, 28, pcx - camX, pcy - camY, 110);
      g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(1, 'rgba(10,6,20,0.82)');
      vc.fillStyle = g; vc.fillRect(0, 0, VW, VH);
    }
    if (tapMark) {
      vc.strokeStyle = tapMark.bad ? 'rgba(224,72,72,0.9)' : 'rgba(255,255,255,0.9)'; vc.lineWidth = 1;
      var s = 3 + (0.6 - tapMark.t) * 8;
      vc.strokeRect(Math.round(tapMark.x * TILE - camX + 8 - s) + 0.5, Math.round(tapMark.y * TILE - camY + 8 - s) + 0.5, s * 2, s * 2);
    }
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (!running || !LV) return;
    var arcadeOpen = modalOpen() && $('mcard').className.indexOf('firefly') >= 0;
    if (!arcadeOpen) { update(dt); render(); }
  }

  // ---------- effects & world events ----------
  function burst(tx, ty, col) {
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 50;
      particles.push({ x: tx * TILE + 8, y: ty * TILE + 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, g: 60, life: 0.8 + Math.random() * 0.6, col: i % 3 ? col : '#ffffff' });
    }
  }
  function heart(tx, ty) { particles.push({ x: tx * TILE + 5, y: ty * TILE - 2, vx: 0, vy: -12, life: 1.2, heart: true }); }
  function notes(tx, ty, dur) {
    var cols = ['#ff5fa2', '#3d7be0', '#ffcf3b', '#3cb371'], n = Math.ceil(dur * 3);
    for (var i = 0; i < n; i++) (function (k) { setTimeout(function () { particles.push({ x: tx * TILE + 4 + (Math.random() - 0.5) * 20, y: ty * TILE, vx: (Math.random() - 0.5) * 10, vy: -14, life: 1.6, note: true, col: cols[k % 4] }); }, k * 330); })(i);
  }
  function confetti(cx, cy) {
    cx = cx == null ? player.fx + 8 : cx * TILE; cy = cy == null ? player.fy - 40 : cy * TILE;
    for (var i = 0; i < 120; i++) particles.push({ x: cx + (Math.random() - 0.5) * 220, y: cy - Math.random() * 60, vx: (Math.random() - 0.5) * 20, vy: 10 + Math.random() * 30, g: 8, life: 3 + Math.random() * 2, col: FRUITS[i % 9].color, size: 2 });
  }
  function fixBridge() {
    setFlag('bridgeFixed');
    for (var x = POI.bridgeX0; x <= POI.bridgeX1; x++) { tset(x, POI.bridgeY, T.BRIDGE); burst(x, POI.bridgeY, '#b07a40'); }
    renderArea(POI.bridgeX0 - 1, POI.bridgeY - 1, POI.bridgeX1 + 1, POI.bridgeY + 1);
    Sound.fanfare();
  }
  function follow(kind, id, extra) {
    S.follower = { kind: kind, id: id, lost: !!(extra && extra.lost), special: !!(extra && extra.special) };
    var c = null; for (var i = 0; i < creatures.length; i++) if (creatures[i].id === id) c = creatures[i];
    if (c) { c.following = true; c.bounds = null; heart(c.x, c.y); }
    saveGame();
  }
  function unfollow(bounds, x, y) {
    var c = follower(); S.follower = null; saveGame();
    if (!c) return;
    c.following = false; c.lost = false; c.id = null;
    if (bounds) { c.bounds = bounds; c.x = c.tx = x; c.y = c.ty = y; c.fx = x * TILE; c.fy = y * TILE; c.moving = false; burst(x, y, '#ff8fc8'); }
    else creatures.splice(creatures.indexOf(c), 1);
  }
  function gather(spots, ids) {
    gathered = [];
    var k = 0;
    for (var i = 0; i < NPCS.length; i++) {
      var n = NPCS[i];
      if (ids && ids.indexOf(n.id) < 0) continue;
      gathered.push({ n: n, x: n.x, y: n.y, dir: n.dir });
      while (k < spots.length && (!walkable(spots[k][0], spots[k][1]) || (spots[k][0] === player.x && spots[k][1] === player.y))) k++;
      if (k >= spots.length) break;
      n.x = spots[k][0]; n.y = spots[k][1]; n.dir = spots[k][2] || 'up'; k++;
    }
  }
  function ungather() {
    if (!gathered) return;
    for (var i = 0; i < gathered.length; i++) { var g = gathered[i]; g.n.x = g.x; g.n.y = g.y; g.n.dir = g.dir; }
    gathered = null;
  }
  function teleport(x, y, dir) {
    player.x = player.tx = x; player.y = player.ty = y; player.fx = x * TILE; player.fy = y * TILE; player.moving = false; if (dir) player.dir = dir;
    S.px = x; S.py = y; trail = [];
    var f = follower(); if (f) { f.x = f.tx = x; f.y = f.ty = y; f.fx = f.x * TILE; f.fy = f.y * TILE; f.moving = false; }
  }

  return {
    init: init, start: start, stopMoving: stopMoving, burst: burst, heart: heart, notes: notes, confetti: confetti,
    fixBridge: fixBridge, follow: follow, unfollow: unfollow, gather: gather, ungather: ungather, goLevel: goLevel, setTile: setTile,
    teleport: teleport, playerPos: function () { return { x: player.x, y: player.y }; },
    moveTraveler: function () { },
    returnSheep: function () { setFlag('sheepFound'); S.flags.sheepFollowing = false; unfollow({ x0: POI.pen.x0, y0: POI.pen.y0, x1: POI.pen.x1, y1: POI.pen.y1 }, POI.pen.x0, 11); },
    sheepFollow: function () { follow('sheep', 'lostSheep', { lost: true }); },
    _debug: function () { return { player: player, camX: camX, camY: camY, VW: VW, VH: VH, scale: scale, level: LV && LV.id }; },
    _teleport: function (x, y) { teleport(x, y); },
    _load: function (id, x, y) { loadLevel(id, x, y, 'up'); }
  };
})();

window.__SK = { greatTreeSprite: greatTreeSprite, Game: Game, findPath: findPath, LEVELS: LEVELS, getNPCS: function () { return NPCS; }, TALK: TALK, getS: function () { return S; }, setS: function (v) { S = v; }, newState: newState, tget: tget, walkable: walkable, GEN: GEN, UI: UI, creatures: function () { return creatures; }, items: function () { return ITEMS; }, doors: function () { return DOORS; } };
window.addEventListener('load', function () {
  Game.init();
  showTitle();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { saveGame(); Voice.stop(); } });
});
