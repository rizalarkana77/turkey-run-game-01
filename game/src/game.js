// FEATHER FUGITIVE — The Great Thanksgiving Jailbreak.
// You are a turkey 1,200 m from the Forest Freedom gate. The farmer is
// behind you with a pitchfork and a pocketful of carving knives. Run,
// jump the fences, duck under the oven flames, hide in the hay to break
// his gaze, grab corn for score — and whatever you do, do not end up as
// the centerpiece.
'use strict';
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = Art.W, H = Art.H, GROUND = Art.GROUND;
  const TOTAL = 1200;            // meters to the forest gate
  const PX = 8;                  // pixels per meter
  const TURKEY_X = 320;          // turkey's screen x
  const SEED = 20261127;

  const params = new URLSearchParams(location.search);
  const SHOT = params.get('shot'); // deterministic staged scene for screenshots

  let state = 'title'; // title | play | pause | caught | escaped
  let G = null;        // game state
  let lastTs = 0;
  let buttons = [];

  function zoneOf(dist) { return dist < 400 ? 0 : dist < 800 ? 1 : 2; }
  const ZONE_NAMES = ['THE BARNYARD', 'THE KITCHEN', 'THE FOREST EDGE'];

  function buildCourse(rng) {
    const items = [];
    let d = 40;
    while (d < TOTAL - 30) {
      d += rngRange(rng, 13, 24);
      const zone = zoneOf(d);
      const roll = rng();
      if (roll < 0.16) { // hiding spot
        const kind = zone === 0 ? 'hay' : zone === 1 ? 'crate' : 'pumpkin';
        items.push({ type: 'hide', kind, dist: d, w: 7 });
      } else if (roll < 0.34) { // corn cluster
        const n = 3 + Math.floor(rng() * 3);
        for (let i = 0; i < n; i++) items.push({ type: 'corn', dist: d + i * 1.6, taken: false });
        d += n * 1.6;
      } else if (roll < 0.40) {
        items.push({ type: rng() < 0.5 ? 'feather' : 'cranberry', dist: d, taken: false });
      } else if (zone === 1 && roll < 0.62) {
        items.push({ type: 'oven', dist: d, w: 8.5, phase: rng() * 3 });
      } else if (zone === 1 && roll < 0.74) {
        items.push({ type: 'pin', dist: d, w: 7, rot: rng() * 6 });
      } else if (roll < 0.86) {
        items.push({ type: 'puddle', dist: d, w: rngRange(rng, 10, 16) });
      } else {
        items.push({ type: 'fence', dist: d, w: 6 });
      }
    }
    return items;
  }

  function newGame() {
    const rng = makeRng(SEED);
    return {
      t: 0, dist: 0, speed: 7, score: 0, corn: 0, nearMiss: 0,
      feathers: 3, shield: false, invuln: 0,
      turkey: { y: 0, vy: 0, duck: false, grounded: true, hidden: false },
      farmer: { gap: 30, state: 'chase', timer: rngRange(rng, 10, 16), searchT: 0, slowT: 0, knifeT: rngRange(rng, 4, 7) },
      knives: [], items: buildCourse(rng), rng,
      zoneShown: -1, zoneBannerT: 0, best: +(localStorage.getItem('ff-best') || 0),
    };
  }

  function startRun() {
    G = newGame();
    state = 'play';
    Sound.unlock(); Sound.startMusic(); Sound.gobble();
  }

  function endRun(kind) {
    state = kind;
    Sound.stopMusic();
    if (kind === 'escaped') {
      G.score += G.feathers * 150 + 500;
      Sound.escaped();
    } else Sound.caught();
    if (G.score > G.best) { G.best = G.score; try { localStorage.setItem('ff-best', G.best); } catch (e) {} }
  }

  function loseFeather(why) {
    if (G.invuln > 0) return;
    if (G.shield) { G.shield = false; G.invuln = 1.5; Sound.shieldBreak(); G.farmer.gap = Math.max(4, G.farmer.gap - 3); return; }
    G.feathers--;
    G.invuln = 1.5;
    G.farmer.gap = Math.max(2, G.farmer.gap - 6);
    Sound.hit();
    if (G.feathers <= 0) endRun('caught');
  }

  // ---------- input ----------
  const keys = {};
  addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    Sound.unlock();
    if (e.code === 'KeyM') Sound.toggleMute();
    if (state === 'title' && (e.code === 'Enter' || e.code === 'Space')) startRun();
    else if ((state === 'caught' || state === 'escaped') && (e.code === 'Enter' || e.code === 'Space')) startRun();
    else if (state === 'play' && e.code === 'KeyP') { state = 'pause'; Sound.stopMusic(); }
    else if (state === 'pause' && (e.code === 'KeyP' || e.code === 'Enter')) { state = 'play'; Sound.startMusic(); }
    else if (state === 'play' && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) jump();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  canvas.addEventListener('pointerdown', (e) => {
    Sound.unlock();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
    for (const b of buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { Sound.click(); b.fn(); return; }
    }
    if (state === 'play') jump();
  });

  function jump() {
    if (!G || state !== 'play') return;
    if (G.turkey.grounded) { G.turkey.vy = -880; G.turkey.grounded = false; Sound.jump(); }
  }

  // ---------- update ----------
  function update(dt) {
    if (state !== 'play' || !G) return;
    const T = G.turkey, F = G.farmer;
    G.t += dt;
    if (G.invuln > 0) G.invuln -= dt;
    if (F.slowT > 0) F.slowT -= dt;

    // pace control
    let target = 7;
    if (keys.ArrowRight || keys.KeyD) target = 9.6;
    if (keys.ArrowLeft || keys.KeyA) target = 4.4;
    T.duck = !!(keys.ArrowDown || keys.KeyS) && T.grounded;
    if (T.duck) target = Math.min(target, 3.4);
    G.speed += (target - G.speed) * Math.min(1, dt * 3);
    G.dist += G.speed * dt;
    G.score = Math.floor(G.dist) + G.corn * 10 + G.nearMiss * 5;

    // zone banner
    const zone = zoneOf(G.dist);
    if (zone !== G.zoneShown) { G.zoneShown = zone; G.zoneBannerT = 2.4; }
    if (G.zoneBannerT > 0) G.zoneBannerT -= dt;

    // turkey physics
    if (!T.grounded) {
      T.y += T.vy * dt; T.vy += 2400 * dt;
      if (T.y >= 0) { T.y = 0; T.vy = 0; T.grounded = true; Sound.thud(); }
    }

    // hiding: ducking inside a hide spot breaks the farmer's lock
    T.hidden = false;
    if (T.duck) {
      for (const it of G.items) {
        if (it.type === 'hide' && G.dist > it.dist - 1 && G.dist < it.dist + it.w) { T.hidden = true; break; }
      }
    }

    // farmer AI
    const ramp = 6.6 + (G.dist / TOTAL) * 2.2;
    let fSpeed = ramp;
    if (F.state === 'search') {
      fSpeed = 0; F.searchT -= dt;
      if (F.searchT <= 0) { F.state = 'chase'; F.timer = rngRange(G.rng, 10, 16); }
    } else if (T.hidden && F.state === 'chase') {
      F.state = 'search'; F.searchT = 2.2;
    } else if (F.state === 'lunge-warn') {
      F.timer -= dt;
      if (F.timer <= 0) { F.state = 'lunge'; F.timer = 1.1; Sound.lunge(); }
    } else if (F.state === 'lunge') {
      fSpeed = 13.5; F.timer -= dt;
      if (F.timer <= 0) { F.state = 'chase'; F.timer = rngRange(G.rng, 11, 17); }
    } else {
      F.timer -= dt;
      if (F.timer <= 0) { F.state = 'lunge-warn'; F.timer = 0.8; }
    }
    if (F.slowT > 0) fSpeed *= 0.55;
    F.gap += (G.speed - fSpeed) * dt;
    F.gap = Math.min(F.gap, 60);
    if (F.gap <= 0) { F.gap = 0; endRun('caught'); return; }

    // knives
    if (F.state === 'chase' || F.state === 'lunge') {
      F.knifeT -= dt;
      if (F.knifeT <= 0 && F.gap < 34) {
        F.knifeT = rngRange(G.rng, 4, 7);
        G.knives.push({ dist: G.dist - F.gap, y: -120, vy: -60, v: 15.5, rot: 0 });
        Sound.knife();
      }
    }
    for (const k of G.knives) {
      k.dist += k.v * dt; k.y += k.vy * dt; k.vy += 520 * dt; k.rot += dt * 9;
      const rel = k.dist - G.dist;
      if (Math.abs(rel) < 0.7 && k.y > -52 && k.y < 4 && !(T.duck && k.y < -30)) {
        k.dead = true; loseFeather('knife');
      } else if (rel > 1 && rel < 3 && k.y > -70) { G.nearMiss++; k.dead = true; }
      if (k.y > 10 || rel > 30) k.dead = true;
    }
    G.knives = G.knives.filter((k) => !k.dead);

    // items
    for (const it of G.items) {
      const rel = it.dist - G.dist;
      if (rel < -20 || rel > 40) continue;
      if (it.type === 'corn' && !it.taken && Math.abs(rel) < 1 && T.y > -46) { it.taken = true; G.corn++; Sound.corn(); }
      else if (it.type === 'feather' && !it.taken && Math.abs(rel) < 1.2 && T.y > -60) { it.taken = true; G.shield = true; Sound.feather(); }
      else if (it.type === 'cranberry' && !it.taken && Math.abs(rel) < 1.2 && T.y > -60) { it.taken = true; F.slowT = 4; Sound.cranberry(); }
      else if (it.type === 'fence' && rel > -0.4 && rel < it.w - 1 && T.grounded) loseFeather('fence');
      else if (it.type === 'pin' && rel > -0.4 && rel < it.w - 1 && T.y > -26) loseFeather('pin');
      else if (it.type === 'puddle' && rel > 0 && rel < it.w && T.grounded) G.speed = Math.min(G.speed, 4.6);
      else if (it.type === 'oven') {
        const cyc = (G.t + it.phase) % 3;
        it.flame = cyc < 1.1;
        if (it.flame && rel > 0.5 && rel < it.w - 1 && !T.duck && T.y > -30) loseFeather('oven');
        if (it.flame && rel > 0 && rel < 12 && !it.sounded) { it.sounded = true; Sound.flame(); }
        if (!it.flame) it.sounded = false;
      }
    }

    if (G.dist >= TOTAL) { G.dist = TOTAL; endRun('escaped'); }
  }

  // ---------- drawing ----------
  function sx(dist) { return TURKEY_X + (dist - G.dist) * PX; }

  function drawWorld() {
    const zone = zoneOf(G.dist);
    Art.sky(ctx, zone, G.t);
    Art.farLayer(ctx, zone, G.dist * PX);
    Art.ground(ctx, zone, G.dist * PX);
    // forest gate at the end
    const gateX = sx(TOTAL);
    if (gateX > -260 && gateX < W + 60) Art.forestGate(ctx, gateX);
    // items
    for (const it of G.items) {
      const x = sx(it.dist);
      if (x < -160 || x > W + 160) continue;
      if (it.type === 'fence') Art.fence(ctx, x);
      else if (it.type === 'oven') Art.oven(ctx, x, !!it.flame, G.t);
      else if (it.type === 'pin') Art.rollingPin(ctx, x, it.rot + G.t * 2);
      else if (it.type === 'puddle') Art.puddle(ctx, x, it.w * PX);
      else if (it.type === 'hide') Art.hideSpot(ctx, x, it.kind);
      else if (it.type === 'corn' && !it.taken) Art.corn(ctx, x, GROUND - 34, G.t);
      else if (it.type === 'feather' && !it.taken) Art.goldenFeather(ctx, x, GROUND - 52, G.t);
      else if (it.type === 'cranberry' && !it.taken) Art.cranberryJar(ctx, x, GROUND - 40, G.t);
    }
    // knives
    for (const k of G.knives) Art.knife(ctx, sx(k.dist), GROUND + k.y, k.rot);
    // farmer
    const fx = TURKEY_X - G.farmer.gap * PX;
    if (fx > -160) {
      Art.farmer(ctx, fx, GROUND, {
        run: G.t * (G.farmer.state === 'lunge' ? 1.7 : 1),
        state: G.farmer.state, t: G.t,
      });
    }
    // turkey (hidden = mostly inside the hay, only tail + head peek)
    const T = G.turkey;
    if (T.hidden) {
      Art.turkey(ctx, TURKEY_X, GROUND + 14, { run: 0, duck: true, air: false, blink: false });
    } else {
      Art.turkey(ctx, TURKEY_X, GROUND + T.y, {
        run: G.t, duck: T.duck, air: !T.grounded,
        blink: G.invuln > 0 && Math.floor(G.t * 10) % 2 === 0,
      });
    }
    if (G.shield) {
      ctx.strokeStyle = 'rgba(255,215,0,.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(TURKEY_X, GROUND + T.y - 26, 40, 0, 7); ctx.stroke();
    }
  }

  function panel(x, y, w, h, alpha) {
    ctx.fillStyle = 'rgba(20,10,4,' + (alpha == null ? 0.72 : alpha) + ')';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,201,102,.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  function text(str, x, y, size, color, align, bold) {
    ctx.fillStyle = color || '#fff';
    ctx.font = (bold === false ? '' : 'bold ') + size + 'px "Trebuchet MS", sans-serif';
    ctx.textAlign = align || 'left';
    ctx.fillText(str, x, y);
    ctx.textAlign = 'left';
  }
  function button(x, y, w, h, label, fn) {
    ctx.fillStyle = '#e67e22';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = '#c25e10'; ctx.beginPath(); ctx.roundRect(x, y + h - 6, w, 6, 3); ctx.fill();
    text(label, x + w / 2, y + h / 2 + 7, 20, '#fff7e6', 'center');
    buttons.push({ x, y, w, h, fn });
  }

  function drawHUD() {
    panel(14, 12, 430, 66, 0.55);
    text('SCORE ' + G.score, 28, 42, 22, '#ffd93b');
    text('DIST ' + Math.floor(G.dist) + ' / ' + TOTAL + ' m', 28, 68, 16, '#fff');
    // feathers
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(268 + i * 34, 44); ctx.rotate(0.5);
      ctx.fillStyle = i < G.feathers ? '#ffd700' : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 15, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    text('CORN x' + G.corn, 380, 50, 15, '#f7dc6f');
    // farmer proximity
    panel(880, 12, 386, 66, 0.55);
    text('FARMER', 894, 38, 15, '#ffb3a0');
    const frac = Math.max(0, Math.min(1, G.farmer.gap / 40));
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(894, 46, 358, 14);
    ctx.fillStyle = frac < 0.25 ? '#e74c3c' : frac < 0.5 ? '#f39c12' : '#2ecc71';
    ctx.fillRect(894, 46, 358 * frac, 14);
    const fstate = G.farmer.state === 'search' ? 'SEARCHING… hide!' :
      G.farmer.state === 'lunge-warn' ? 'HE IS ABOUT TO LUNGE!' :
      G.farmer.state === 'lunge' ? 'LUNGING!' :
      G.farmer.slowT > 0 ? 'slowed by cranberry' : Math.floor(G.farmer.gap) + ' m behind';
    text(fstate, 1252, 38, 14, '#fff', 'right');
    // progress bar
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, H - 10, W, 10);
    ctx.fillStyle = '#ffd93b'; ctx.fillRect(0, H - 10, W * (G.dist / TOTAL), 10);
    text('FOREST FREEDOM →', W - 12, H - 16, 13, '#d8f3c8', 'right');
    if (G.zoneBannerT > 0) {
      ctx.globalAlpha = Math.min(1, G.zoneBannerT);
      text(ZONE_NAMES[zoneOf(G.dist)], W / 2, 150, 44, '#fff7e6', 'center');
      ctx.globalAlpha = 1;
    }
    if (Sound.isMuted()) text('MUTED (M)', W - 12, 96, 13, 'rgba(255,255,255,.6)', 'right');
  }

  function drawTitle() {
    G = G || newGame(); G.t = 12; G.dist = 60;
    drawWorld();
    ctx.fillStyle = 'rgba(20,8,2,.45)'; ctx.fillRect(0, 0, W, H);
    panel(290, 56, 700, 330, 0.82);
    text('FEATHER FUGITIVE', W / 2, 130, 52, '#ffd93b', 'center');
    text('The Great Thanksgiving Jailbreak', W / 2, 164, 22, '#ffe9a8', 'center', false);
    text('You are the turkey. The farmer wants you on the table.', W / 2, 204, 17, '#fff', 'center', false);
    text('Sprint 1,200 m to the Forest Freedom gate!', W / 2, 228, 17, '#fff', 'center', false);
    text('SPACE / ↑ jump    ↓ duck & hide in hay    ← → pace', W / 2, 268, 16, '#cdeffd', 'center');
    text('Dodge the oven flames and his carving knives. Grab corn.', W / 2, 292, 16, '#cdeffd', 'center');
    text('Golden feather = shield · Cranberry jar = slows the farmer', W / 2, 316, 16, '#cdeffd', 'center');
    text('P pause · M mute · click / tap to jump', W / 2, 340, 14, 'rgba(255,255,255,.65)', 'center', false);
    button(W / 2 - 130, 352, 260, 44, '▶  RUN FOR IT!', startRun);
    if (G.best > 0) text('Best score: ' + G.best, W / 2, 420, 15, '#ffd93b', 'center');
  }

  function drawEnd(kind) {
    drawWorld();
    ctx.fillStyle = kind === 'escaped' ? 'rgba(10,40,10,.45)' : 'rgba(40,5,2,.55)';
    ctx.fillRect(0, 0, W, H);
    panel(340, 84, 600, 300, 0.88);
    if (kind === 'escaped') {
      text('🦃  YOU ESCAPED!', W / 2, 158, 44, '#7CFC98', 'center');
      text('The forest swallows you whole. Thanksgiving is ruined — gloriously.', W / 2, 192, 16, '#fff', 'center', false);
    } else {
      text('🍗  CAUGHT!', W / 2, 158, 44, '#ff8a75', 'center');
      text('The farmer got his centerpiece. The gravy boat weeps with joy.', W / 2, 192, 16, '#fff', 'center', false);
    }
    text('Distance: ' + Math.floor(G.dist) + ' m', W / 2, 236, 20, '#fff', 'center');
    text('Corn: ' + G.corn + '   Near misses: ' + G.nearMiss + '   Feathers left: ' + G.feathers, W / 2, 264, 17, '#ffe9a8', 'center');
    text('SCORE: ' + G.score, W / 2, 302, 30, '#ffd93b', 'center');
    text('Best: ' + G.best, W / 2, 330, 15, 'rgba(255,255,255,.7)', 'center', false);
    button(W / 2 - 130, 344, 260, 44, '↻  RUN AGAIN', startRun);
  }

  function drawPause() {
    drawWorld(); drawHUD();
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H);
    text('PAUSED', W / 2, 220, 48, '#fff', 'center');
    text('P or Enter to resume', W / 2, 256, 18, '#cdeffd', 'center', false);
  }

  function render() {
    buttons = [];
    if (state === 'title') drawTitle();
    else if (state === 'play') { drawWorld(); drawHUD(); }
    else if (state === 'pause') drawPause();
    else drawEnd(state);
  }

  // ---------- screenshot staging ----------
  function stageShot(name) {
    G = newGame();
    if (name === 'title') { state = 'title'; G.best = 0; render(); return; }
    state = 'play';
    if (name === 'barnyard') {
      G.dist = 186; G.t = 9.3; G.corn = 7; G.score = 256; G.feathers = 3;
      G.farmer.gap = 17; G.farmer.state = 'chase';
      G.turkey.y = -70; G.turkey.grounded = false;
    } else if (name === 'kitchen') {
      G.dist = 618; G.t = 41.7; G.corn = 23; G.score = 848; G.feathers = 2; G.shield = true;
      G.farmer.gap = 9; G.farmer.state = 'lunge-warn';
      for (const it of G.items) if (it.type === 'oven') it.flame = ((G.t + it.phase) % 3) < 1.1;
      G.knives.push({ dist: G.dist + 6, y: -96, vy: 0, v: 0, rot: 2.2 });
      G.knives.push({ dist: G.dist + 13, y: -60, vy: 0, v: 0, rot: 4.1 });
    } else if (name === 'escaped') {
      G.dist = TOTAL; G.t = 150; G.corn = 41; G.nearMiss = 6; G.feathers = 2;
      G.score = TOTAL + 410 + 30 + 300 + 500; G.best = G.score; state = 'escaped';
    } else if (name === 'caught') {
      G.dist = 733; G.t = 95; G.corn = 19; G.nearMiss = 3; G.feathers = 0;
      G.score = 733 + 190 + 15; G.best = 1240; state = 'caught';
    }
    G.zoneShown = zoneOf(G.dist); G.zoneBannerT = 0;
    render();
  }

  function frame(ts) {
    const dt = Math.min(0.033, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  if (SHOT) stageShot(SHOT);
  else { G = newGame(); requestAnimationFrame(frame); }
})();
