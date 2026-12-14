// ===== main.js — game loop, rendering, movement, input =====
var Game = (function () {
  var view, vc, mapCv, mc, scale = 3, VW = 320, VH = 240;
  var player = { x: 24, y: 16, fx: 0, fy: 0, moving: false, tx: 0, ty: 0, dir: 'down', frame: 0, animT: 0 };
  var path = [], pendingInteract = null, heldDir = null, keyDir = null;
  var camX = 0, camY = 0, time = 0, lastTs = 0, lastRegion = '', running = false;
  var particles = [], trail = [], tapMark = null, gathered = null;
  var SPEED = 78; // pixels per second
  var butterflies = [];

  function init() {
    view = $('view'); vc = view.getContext('2d');
    buildMap();
    mapCv = newCanvas(MAP_W * TILE, MAP_H * TILE); mc = mapCv.getContext('2d');
    renderMap();
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 300); });
    setupInput();
    for (var i = 0; i < 7; i++) butterflies.push({ x: (42 + Math.random() * 14) * TILE, y: (4 + Math.random() * 30) * TILE, ph: Math.random() * 6, col: pick(['#ffd93b', '#ff8fc8', '#ffffff', '#9ad4f5']) });
    for (var j = 0; j < 4; j++) butterflies.push({ x: (5 + Math.random() * 9) * TILE, y: (5 + Math.random() * 6) * TILE, ph: Math.random() * 6, col: '#ffe27a', glade: true });
  }
  function renderMap() {
    for (var y = 0; y < MAP_H; y++) for (var x = 0; x < MAP_W; x++) drawTile(mc, tget(x, y), x * TILE, y * TILE, x, y, tileQuery);
  }
  function renderArea(x0, y0, x1, y1) {
    for (var y = Math.max(0, y0); y <= Math.min(MAP_H - 1, y1); y++) for (var x = Math.max(0, x0); x <= Math.min(MAP_W - 1, x1); x++) drawTile(mc, tget(x, y), x * TILE, y * TILE, x, y, tileQuery);
  }
  function resize() {
    var W = window.innerWidth, H = window.innerHeight;
    scale = Math.max(2, Math.floor(Math.min(W, H) / 220));
    if (Math.max(W, H) / scale > 480) scale++;
    VW = Math.ceil(W / scale); VH = Math.ceil(H / scale);
    view.width = VW; view.height = VH;
    view.style.width = (VW * scale) + 'px'; view.style.height = (VH * scale) + 'px';
    noSmooth(vc);
  }

  // ---------- start ----------
  function start(isNew) {
    running = true;
    player.x = S.px; player.y = S.py; player.dir = S.dir || 'down';
    player.fx = player.x * TILE; player.fy = player.y * TILE;
    // apply persistent world changes
    if (flag('bridgeFixed')) { for (var x = POI.bridgeX0; x <= POI.bridgeX1; x++) tset(x, POI.bridgeY, T.BRIDGE); renderArea(POI.bridgeX0 - 1, POI.bridgeY - 1, POI.bridgeX1 + 1, POI.bridgeY + 1); }
    if (flag('innPaid')) placeTravelerAtInn();
    spawnCreatures();
    $('hud').className = 'show'; $('controls').className = 'show';
    updateHUD();
    lastRegion = regionAt(player.x, player.y);
    if (!lastTs) requestAnimationFrame(loop);
    if (isNew) runScript(introScene);
    else banner(lastRegion);
  }

  // ---------- input ----------
  function setupInput() {
    var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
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
    // stop iOS rubber-band scrolling / pinch zoom outside scrollable modal content
    document.addEventListener('touchmove', function (e) { var m = $('mcard'); if (m && m.contains(e.target)) return; e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  }
  function pressA() {
    if (UI.advance) { UI.advance(); return; }
    if (UI.busy || modalOpen()) return;
    var d = dirVec(player.dir);
    tryInteract(player.x + d[0], player.y + d[1]);
  }
  function dirVec(d) { return d === 'up' ? [0, -1] : d === 'down' ? [0, 1] : d === 'left' ? [-1, 0] : [1, 0]; }
  function tapScreen(cx, cy) {
    if (UI.advance) { UI.advance(); return; }
    if (UI.busy || modalOpen() || !running) return;
    var r = view.getBoundingClientRect();
    var wx = (cx - r.left) / scale + camX, wy = (cy - r.top) / scale + camY;
    var tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
    // tapping slightly above an NPC (their head) still counts
    var target = npcAt(tx, ty) || npcAt(tx, ty + 1);
    if (target && !npcAt(tx, ty)) ty = ty + 1;
    var cr = creatureAt(tx, ty);
    var interactable = target || cr || isInteractTile(tx, ty);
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
    return t === T.SIGN || t === T.PLOT || t === T.DOOR || t === T.FOUNTAIN || t === T.BROKEN || t === T.BLOCK || t === T.BED || t === T.APPLE;
  }
  function creatureAt(x, y) { for (var i = 0; i < creatures.length; i++) if (creatures[i].x === x && creatures[i].y === y) return creatures[i]; return null; }
  function faceToward(x, y) {
    var dx = x - player.x, dy = y - player.y;
    if (Math.abs(dx) > Math.abs(dy)) player.dir = dx > 0 ? 'right' : 'left'; else if (dy !== 0) player.dir = dy > 0 ? 'down' : 'up';
  }
  function arrive() {
    var pi = pendingInteract; pendingInteract = null;
    if (!pi) return;
    if (Math.abs(pi.x - player.x) + Math.abs(pi.y - player.y) > 1) return;
    faceToward(pi.x, pi.y);
    tryInteract(pi.x, pi.y);
  }
  function tryInteract(x, y) {
    var n = npcAt(x, y);
    if (n) {
      // NPC turns to face the player
      var dx = player.x - n.x, dy = player.y - n.y;
      if (!n.look.lying) n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      var fn = TALK[n.id];
      if (fn) runScript(function () { return fn(n); });
      return;
    }
    var cr = creatureAt(x, y);
    if (cr) { runScript(function () { return interactCreature(cr); }); return; }
    if (isInteractTile(x, y)) runScript(function () { return interactTile(x, y); });
  }
  function stopMoving() { path = []; heldDir = null; keyDir = null; pendingInteract = null; var pads = document.querySelectorAll('#dpad button'); for (var i = 0; i < pads.length; i++) pads[i].className = ''; }

  // ---------- update ----------
  function update(dt) {
    time += dt;
    if (S) S.playTime += dt;
    // player movement
    if (player.moving) {
      var tx = player.tx * TILE, ty = player.ty * TILE, step = SPEED * dt;
      var dx = tx - player.fx, dy = ty - player.fy;
      if (Math.abs(dx) <= step && Math.abs(dy) <= step) { player.fx = tx; player.fy = ty; player.moving = false; player.x = player.tx; player.y = player.ty; onStep(); }
      else { player.fx += Math.sign(dx) * Math.min(step, Math.abs(dx)); player.fy += Math.sign(dy) * Math.min(step, Math.abs(dy)); }
      player.animT += dt; if (player.animT > 0.14) { player.animT = 0; player.frame ^= 1; }
    }
    if (!player.moving && !UI.busy && !modalOpen()) {
      var want = heldDir || keyDir;
      if (want) {
        path = []; pendingInteract = null;
        var v = dirVec(want); player.dir = want;
        if (walkable(player.x + v[0], player.y + v[1])) beginStep(player.x + v[0], player.y + v[1]);
      } else if (path.length) {
        var nx = path[0];
        if (walkable(nx.x, nx.y)) { path.shift(); faceToward(nx.x, nx.y); beginStep(nx.x, nx.y); }
        else { path = []; }
      } else if (pendingInteract) arrive();
      else player.frame = 0;
    }
    // creatures
    for (var i = 0; i < creatures.length; i++) updateCreature(creatures[i], dt);
    // particles
    for (var p = particles.length - 1; p >= 0; p--) {
      var q = particles[p]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt;
      if (q.life <= 0) particles.splice(p, 1);
    }
    if (tapMark) { tapMark.t -= dt; if (tapMark.t <= 0) tapMark = null; }
    // ambient sparkles near gems
    if (Math.random() < dt * 2) {
      for (var g = 0; g < GEMS.length; g++) if (!S.gems[g] && Math.random() < 0.3) particles.push({ x: GEMS[g].x * TILE + 8 + (Math.random() - 0.5) * 12, y: GEMS[g].y * TILE + 4 + (Math.random() - 0.5) * 10, vx: 0, vy: -6, life: 0.6, col: '#ffffff', size: 1 });
    }
  }
  function beginStep(x, y) {
    player.tx = x; player.ty = y; player.moving = true;
    trail.unshift({ x: player.x, y: player.y }); if (trail.length > 4) trail.pop();
    var sheep = followerSheep();
    if (sheep) { var t = trail[0]; sheep.tx = t.x; sheep.ty = t.y; sheep.moving = true; sheep.dir = t.x < sheep.x ? 'left' : (t.x > sheep.x ? 'right' : sheep.dir); }
  }
  function onStep() {
    S.px = player.x; S.py = player.y; S.dir = player.dir;
    // gems
    for (var g = 0; g < GEMS.length; g++) if (!S.gems[g] && GEMS[g].x === player.x && GEMS[g].y === player.y) collectGem(g);
    // pouch
    if (!flag('pouchFound') && player.x === POI.pouch.x && player.y === POI.pouch.y) { stopMoving(); runScript(TALK.pouch); }
    var reg = regionAt(player.x, player.y);
    if (reg !== lastRegion) { lastRegion = reg; banner(reg); }
    if (Math.random() < 0.02) saveGame();
  }
  function collectGem(g) {
    S.gems[g] = true; S.stars += 2; saveGame(); updateHUD();
    Sound.gem(); burst(GEMS[g].x, GEMS[g].y, '#7be3ff');
    var n = 0; for (var k in S.gems) if (S.gems[k]) n++;
    stopMoving();
    runScript(function () { return narrate('💎 You found a Star Gem! (' + n + ' of ' + GEMS.length + ') +2 ⭐<br>' + GEMS[g].fact); });
  }
  function followerSheep() { for (var i = 0; i < creatures.length; i++) if (creatures[i].following) return creatures[i]; return null; }
  function updateCreature(c, dt) {
    if (c.moving) {
      var tx = c.tx * TILE, ty = c.ty * TILE, sp = (c.following ? SPEED : 26) * dt;
      var dx = tx - c.fx, dy = ty - c.fy;
      if (Math.abs(dx) <= sp && Math.abs(dy) <= sp) { c.fx = tx; c.fy = ty; c.x = c.tx; c.y = c.ty; c.moving = false; }
      else { c.fx += Math.sign(dx) * Math.min(sp, Math.abs(dx)); c.fy += Math.sign(dy) * Math.min(sp, Math.abs(dy)); }
      c.frame += dt * 6;
      return;
    }
    if (c.following || !c.bounds) return;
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

  // ---------- render ----------
  function render() {
    var pcx = player.fx + 8, pcy = player.fy + 8;
    camX = Math.round(clamp(pcx - VW / 2, 0, Math.max(0, MAP_W * TILE - VW)));
    camY = Math.round(clamp(pcy - VH / 2, 0, Math.max(0, MAP_H * TILE - VH)));
    if (MAP_W * TILE < VW) camX = -Math.floor((VW - MAP_W * TILE) / 2);
    if (MAP_H * TILE < VH) camY = -Math.floor((VH - MAP_H * TILE) / 2);
    vc.fillStyle = '#2f7a2e'; vc.fillRect(0, 0, VW, VH);
    var sx = Math.max(0, camX), sy = Math.max(0, camY);
    var sw = Math.min(VW, MAP_W * TILE - sx), sh = Math.min(VH, MAP_H * TILE - sy);
    vc.drawImage(mapCv, sx, sy, sw, sh, sx - camX, sy - camY, sw, sh);
    // water shimmer
    var x0 = Math.floor(camX / TILE), y0 = Math.floor(camY / TILE), x1 = x0 + Math.ceil(VW / TILE) + 1, y1 = y0 + Math.ceil(VH / TILE) + 1;
    vc.fillStyle = 'rgba(255,255,255,0.75)';
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      var t = tget(tx, ty);
      if (t === T.WATER) {
        var ph = (time * 0.9 + h2(tx, ty) * 6) % 3;
        if (ph < 0.5) vc.fillRect(tx * TILE - camX + 3 + Math.floor(h2(ty, tx) * 8), ty * TILE - camY + 3 + Math.floor(h2(tx + 3, ty) * 9), 2, 1);
      } else if (t === T.FOUNTAIN) {
        var f = Math.floor(time * 6) % 3;
        vc.fillRect(tx * TILE - camX + 5 + f * 2, ty * TILE - camY + 2 + f, 1, 1); vc.fillRect(tx * TILE - camX + 10 - f, ty * TILE - camY + 3 + f, 1, 1);
      }
    }
    // collect drawables
    var list = [], i;
    for (i = 0; i < POI.plots.length; i++) if (S.planted[FRUITS[i].id]) list.push({ y: POI.plots[i][1] * TILE, img: fruitBushSprite(i), x: POI.plots[i][0] * TILE, top: POI.plots[i][1] * TILE - 3 });
    list.push({ y: (POI.treeY + 2) * TILE + 15, img: greatTreeSprite(treeStage()), x: POI.treeX * TILE, top: POI.treeY * TILE - 16 });
    for (i = 0; i < GEMS.length; i++) if (!S.gems[i]) list.push({ y: GEMS[i].y * TILE, img: gemSprite(), x: GEMS[i].x * TILE, top: GEMS[i].y * TILE + Math.round(Math.sin(time * 3 + i) * 2) - 2 });
    if (!flag('pouchFound')) list.push({ y: POI.pouch.y * TILE, img: pouchSprite(), x: POI.pouch.x * TILE, top: POI.pouch.y * TILE });
    for (i = 0; i < NPCS.length; i++) {
      var n = NPCS[i]; if (n.hidden) continue;
      var fr = (n.id === 'miriam' || n.id === 'benny') ? (Math.floor(time * 2 + i) % 2) : 0;
      list.push({ y: n.y * TILE + 1, img: personSprite(n.look, n.dir, fr), x: n.x * TILE, top: n.y * TILE - (n.look.lying ? 2 : 4) });
    }
    for (i = 0; i < creatures.length; i++) {
      var c = creatures[i], img;
      var fr2 = c.moving ? (Math.floor(c.frame) % 2) : 0;
      if (c.kind === 'sheep') img = sheepSprite(c.dir === 'up' || c.dir === 'down' ? 'left' : c.dir, fr2, c.lost);
      else if (c.kind === 'chicken') img = chickenSprite(c.dir === 'right' ? 'right' : 'left', fr2);
      else img = catSprite(Math.floor(time * 2) % 2);
      list.push({ y: c.fy, img: img, x: c.fx, top: c.fy - 1 });
    }
    var pl = playerLook();
    list.push({ y: player.fy + 2, img: personSprite(pl, player.dir, player.moving ? player.frame : 0), x: player.fx, top: player.fy - 4 });
    list.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < list.length; i++) {
      var d = list[i];
      if (d.x - camX < -64 || d.x - camX > VW + 16 || d.top - camY < -80 || d.top - camY > VH + 16) continue;
      vc.drawImage(d.img, Math.round(d.x - camX), Math.round(d.top - camY));
    }
    // indicators
    for (i = 0; i < NPCS.length; i++) {
      var nn = NPCS[i]; if (nn.hidden) continue;
      var ind = npcIndicator(nn); if (!ind) continue;
      var bx = nn.x * TILE - camX + 4, by = nn.y * TILE - camY - 14 + Math.round(Math.sin(time * 4 + i) * 1.5);
      if (nn.look.lying) by += 6;
      if (ind === '!') {
        vc.fillStyle = '#2a2222'; vc.fillRect(bx, by, 9, 10); vc.fillStyle = '#ffd93b'; vc.fillRect(bx + 1, by + 1, 7, 8);
        vc.fillStyle = '#2a2222'; vc.fillRect(bx + 4, by + 2, 1, 4); vc.fillRect(bx + 4, by + 7, 1, 1); vc.fillRect(bx + 3, by + 10, 3, 1);
      } else {
        vc.fillStyle = '#2a2222'; vc.fillRect(bx, by + 1, 9, 7); vc.fillStyle = '#ffffff'; vc.fillRect(bx + 1, by + 2, 7, 5);
        vc.fillStyle = '#2a2222'; vc.fillRect(bx + 2, by + 4, 1, 1); vc.fillRect(bx + 4, by + 4, 1, 1); vc.fillRect(bx + 6, by + 4, 1, 1);
      }
    }
    // butterflies & glade fireflies
    for (i = 0; i < butterflies.length; i++) {
      var bf = butterflies[i]; bf.ph += 0.05; bf.x += Math.cos(bf.ph * 0.7) * 0.4; bf.y += Math.sin(bf.ph * 0.5) * 0.3;
      var bxx = Math.round(bf.x - camX), byy = Math.round(bf.y - camY);
      if (bxx < -4 || bxx > VW || byy < -4 || byy > VH) continue;
      if (bf.glade) { vc.fillStyle = 'rgba(255,240,120,' + (0.4 + 0.4 * Math.sin(bf.ph * 3)) + ')'; vc.fillRect(bxx - 1, byy - 1, 3, 3); vc.fillStyle = '#fff6b0'; vc.fillRect(bxx, byy, 1, 1); }
      else { vc.fillStyle = bf.col; var flap = Math.floor(bf.ph * 4) % 2; vc.fillRect(bxx - 2, byy - flap, 2, 2); vc.fillRect(bxx + 1, byy - flap, 2, 2); vc.fillStyle = '#333'; vc.fillRect(bxx, byy, 1, 2); }
    }
    // particles
    for (i = 0; i < particles.length; i++) {
      var q = particles[i];
      vc.globalAlpha = Math.min(1, q.life * 2);
      if (q.heart) { vc.fillStyle = '#ff4f7a'; var hx = Math.round(q.x - camX), hy = Math.round(q.y - camY); vc.fillRect(hx, hy, 2, 2); vc.fillRect(hx + 3, hy, 2, 2); vc.fillRect(hx, hy + 1, 5, 2); vc.fillRect(hx + 1, hy + 3, 3, 1); vc.fillRect(hx + 2, hy + 4, 1, 1); }
      else if (q.note) { vc.fillStyle = q.col; var nx2 = Math.round(q.x - camX), ny2 = Math.round(q.y - camY); vc.fillRect(nx2, ny2, 3, 2); vc.fillRect(nx2 + 2, ny2 - 5, 1, 6); vc.fillRect(nx2 + 2, ny2 - 5, 3, 1); }
      else { vc.fillStyle = q.col; vc.fillRect(Math.round(q.x - camX), Math.round(q.y - camY), q.size || 2, q.size || 2); }
    }
    vc.globalAlpha = 1;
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
    if (!running) return;
    var fireflyOpen = modalOpen() && $('mcard').className.indexOf('firefly') >= 0;
    if (!fireflyOpen) { update(dt); render(); }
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
  function confetti() {
    var cx = (POI.treeX + 1.5) * TILE;
    for (var i = 0; i < 120; i++) particles.push({ x: cx + (Math.random() - 0.5) * 200, y: POI.treeY * TILE - 40 - Math.random() * 60, vx: (Math.random() - 0.5) * 20, vy: 10 + Math.random() * 30, g: 8, life: 3 + Math.random() * 2, col: FRUITS[i % 9].color, size: 2 });
  }
  function fixBridge() {
    setFlag('bridgeFixed');
    for (var x = POI.bridgeX0; x <= POI.bridgeX1; x++) { tset(x, POI.bridgeY, T.BRIDGE); burst(x, POI.bridgeY, '#b07a40'); }
    renderArea(POI.bridgeX0 - 1, POI.bridgeY - 1, POI.bridgeX1 + 1, POI.bridgeY + 1);
    Sound.fanfare();
  }
  function placeTravelerAtInn() {
    var t = NPC_BY_ID.traveler;
    t.x = 38; t.y = 36; t.dir = 'down';
    t.look.lying = false; t.look.bandage = true;
  }
  function moveTraveler() { placeTravelerAtInn(); burst(38, 36, '#ffffff'); }
  function sheepFollow() {
    var s = null; for (var i = 0; i < creatures.length; i++) if (creatures[i].id === 'lostSheep') s = creatures[i];
    if (s) { s.following = true; s.bounds = null; heart(s.x, s.y); }
  }
  function returnSheep() {
    setFlag('sheepFound'); S.flags.sheepFollowing = false; saveGame();
    for (var i = 0; i < creatures.length; i++) if (creatures[i].id === 'lostSheep') {
      var c = creatures[i]; c.following = false; c.lost = false; c.id = null;
      c.bounds = { x0: POI.pen.x0, y0: POI.pen.y0, x1: POI.pen.x1, y1: POI.pen.y1 };
      c.x = c.tx = POI.pen.x0; c.y = c.ty = 11; c.fx = c.x * TILE; c.fy = c.y * TILE; c.moving = false;
      burst(c.x, c.y, '#ff8fc8');
    }
  }
  function gather() {
    gathered = [];
    var spots = [[27, 18], [27, 20], [28, 22], [32, 22], [33, 21], [33, 18], [26, 22], [34, 22], [29, 23], [31, 23], [26, 25], [35, 25], [30, 27], [28, 27], [32, 27]];
    var k = 0;
    for (var i = 0; i < NPCS.length; i++) {
      var n = NPCS[i];
      gathered.push({ n: n, x: n.x, y: n.y, dir: n.dir });
      if (n.id === 'ruth') { n.dir = 'down'; continue; }
      while (k < spots.length && (!walkable(spots[k][0], spots[k][1]) || (spots[k][0] === player.x && spots[k][1] === player.y))) k++;
      if (k >= spots.length) break;
      n.x = spots[k][0]; n.y = spots[k][1]; n.dir = 'up'; k++;
    }
  }
  function ungather() {
    if (!gathered) return;
    for (var i = 0; i < gathered.length; i++) { var g = gathered[i]; g.n.x = g.x; g.n.y = g.y; g.n.dir = g.dir; }
    gathered = null;
    if (flag('innPaid')) placeTravelerAtInn();
  }

  return {
    init: init, start: start, stopMoving: stopMoving, burst: burst, heart: heart, notes: notes, confetti: confetti,
    fixBridge: fixBridge, moveTraveler: moveTraveler, sheepFollow: sheepFollow, returnSheep: returnSheep, gather: gather, ungather: ungather,
    _debug: function () { return { player: player, camX: camX, camY: camY, VW: VW, VH: VH, scale: scale }; },
    _teleport: function (x, y) { player.x = player.tx = x; player.y = player.ty = y; player.fx = x * TILE; player.fy = y * TILE; player.moving = false; S.px = x; S.py = y; }
  };
})();

// Boot
window.__SK = { greatTreeSprite: greatTreeSprite, Game: Game, findPath: findPath, NPCS: NPCS, GEMS: GEMS, POI: POI, TALK: TALK, getS: function () { return S; }, setS: function (v) { S = v; }, newState: newState, tget: tget, walkable: walkable, GEN: GEN, UI: UI, creatures: function () { return creatures; } };
window.addEventListener('load', function () {
  Game.init();
  showTitle();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { saveGame(); Voice.stop(); } });
});
