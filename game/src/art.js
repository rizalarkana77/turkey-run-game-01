// All art is drawn in code with canvas paths — no image assets.
// Zones: 0 = Barnyard, 1 = Kitchen, 2 = Forest Edge.
'use strict';
const Art = (() => {
  const W = 1280, H = 480, GROUND = 400;

  function sky(ctx, zone, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (zone === 0) { g.addColorStop(0, '#7ec8e3'); g.addColorStop(0.6, '#cdeffd'); g.addColorStop(1, '#fdf3d8'); }
    else if (zone === 1) { g.addColorStop(0, '#4a2c1a'); g.addColorStop(0.55, '#7a4a28'); g.addColorStop(1, '#a9713f'); }
    else { g.addColorStop(0, '#2e5d3a'); g.addColorStop(0.6, '#6fae6a'); g.addColorStop(1, '#d8f3c8'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (zone === 0) { // sun + clouds
      ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(1130, 70, 38, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      for (let i = 0; i < 4; i++) {
        const x = ((i * 340 + 60 - t * 6) % (W + 240) + W + 240) % (W + 240) - 120;
        cloud(ctx, x, 50 + (i % 2) * 36, 1 - (i % 3) * 0.15);
      }
    } else if (zone === 1) { // hanging lamps
      for (let i = 0; i < 5; i++) {
        const x = ((i * 300 + 120 - t * 30) % (W + 200) + W + 200) % (W + 200) - 100;
        ctx.strokeStyle = '#2b1a0e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 46); ctx.stroke();
        ctx.fillStyle = '#ffca6a'; ctx.beginPath(); ctx.arc(x, 58, 13, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,202,106,.18)'; ctx.beginPath(); ctx.arc(x, 58, 44, 0, 7); ctx.fill();
      }
    } else { // fireflies / pollen
      ctx.fillStyle = 'rgba(255,255,190,.8)';
      for (let i = 0; i < 14; i++) {
        const x = ((i * 173 + Math.sin(t * 0.7 + i) * 30) % W + W) % W;
        const y = 60 + (i * 53) % 260 + Math.cos(t + i * 2) * 8;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
      }
    }
  }
  function cloud(ctx, x, y, s) {
    ctx.beginPath();
    ctx.arc(x, y, 22 * s, 0, 7); ctx.arc(x + 24 * s, y - 6 * s, 17 * s, 0, 7);
    ctx.arc(x + 46 * s, y, 20 * s, 0, 7); ctx.fill();
  }

  function farLayer(ctx, zone, scroll) {
    if (zone === 0) { // barn + silo + fence line
      ctx.fillStyle = '#a63d2f';
      const bx = ((900 - scroll * 0.3) % (W + 500) + W + 500) % (W + 500) - 250;
      ctx.fillRect(bx, GROUND - 150, 180, 150);
      ctx.fillStyle = '#7e2a20';
      ctx.beginPath(); ctx.moveTo(bx - 12, GROUND - 150); ctx.lineTo(bx + 90, GROUND - 215); ctx.lineTo(bx + 192, GROUND - 150); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d2018'; ctx.fillRect(bx + 65, GROUND - 95, 50, 95);
      ctx.strokeStyle = '#f3e2c7'; ctx.lineWidth = 4; ctx.strokeRect(bx + 65, GROUND - 95, 50, 95);
      ctx.fillStyle = '#cfd6da'; ctx.fillRect(bx + 215, GROUND - 205, 44, 205);
      ctx.fillStyle = '#9aa5ab'; ctx.beginPath(); ctx.arc(bx + 237, GROUND - 205, 22, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#8a5a33';
      for (let i = 0; i < 9; i++) {
        const x = ((i * 160 - scroll * 0.55) % (W + 160) + W + 160) % (W + 160) - 80;
        ctx.fillRect(x, GROUND - 58, 8, 58); ctx.fillRect(x - 70, GROUND - 50, 150, 6); ctx.fillRect(x - 70, GROUND - 26, 150, 6);
      }
    } else if (zone === 1) { // kitchen counters, shelves, pots
      ctx.fillStyle = '#5d3a20'; ctx.fillRect(0, GROUND - 120, W, 18);
      ctx.fillStyle = '#6e4729';
      for (let i = 0; i < 6; i++) {
        const x = ((i * 260 - scroll * 0.4) % (W + 260) + W + 260) % (W + 260) - 130;
        ctx.fillRect(x, GROUND - 120, 200, 120);
        ctx.fillStyle = '#c0c8cc'; ctx.fillRect(x + 20, GROUND - 160, 46, 40); ctx.fillRect(x + 90, GROUND - 148, 34, 28);
        ctx.fillStyle = '#e8b23a'; ctx.beginPath(); ctx.arc(x + 160, GROUND - 134, 14, 0, 7); ctx.fill();
        ctx.fillStyle = '#6e4729';
      }
      ctx.fillStyle = '#3d2716'; ctx.fillRect(0, GROUND - 250, W, 10);
      for (let i = 0; i < 8; i++) {
        const x = ((i * 190 - scroll * 0.25) % (W + 190) + W + 190) % (W + 190) - 95;
        ctx.fillStyle = ['#d9534f', '#5cb85c', '#f0ad4e', '#5bc0de'][i % 4];
        ctx.fillRect(x, GROUND - 282, 22, 32);
      }
    } else { // forest trees
      for (let i = 0; i < 7; i++) {
        const x = ((i * 220 - scroll * 0.35) % (W + 220) + W + 220) % (W + 220) - 110;
        tree(ctx, x, GROUND, 0.8 + (i % 3) * 0.25);
      }
    }
  }
  function tree(ctx, x, base, s) {
    ctx.fillStyle = '#5d4037'; ctx.fillRect(x - 7 * s, base - 90 * s, 14 * s, 90 * s);
    ctx.fillStyle = '#2f7d32';
    ctx.beginPath(); ctx.arc(x, base - 130 * s, 52 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 38 * s, base - 100 * s, 36 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 38 * s, base - 100 * s, 36 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#43a047';
    ctx.beginPath(); ctx.arc(x - 12 * s, base - 145 * s, 30 * s, 0, 7); ctx.fill();
  }

  function ground(ctx, zone, scroll) {
    if (zone === 0) { ctx.fillStyle = '#7cb342'; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.fillStyle = '#689f38'; }
    else if (zone === 1) { ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.fillStyle = '#795548'; }
    else { ctx.fillStyle = '#558b2f'; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.fillStyle = '#33691e'; }
    ctx.fillRect(0, GROUND, W, 6);
    // moving dashes give the sense of speed
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    for (let i = 0; i < 16; i++) {
      const x = ((i * 90 - scroll) % (W + 90) + W + 90) % (W + 90) - 45;
      ctx.fillRect(x, GROUND + 26 + (i % 3) * 16, 34, 5);
    }
  }

  function turkey(ctx, x, y, opts) {
    const { run, duck, air, blink } = opts;
    ctx.save(); ctx.translate(x, y);
    if (blink) ctx.globalAlpha = 0.45;
    const legSwing = air ? 0.5 : Math.sin(run * 18) * 0.7;
    // tail feathers
    const tailCols = ['#8d6e63', '#a1887f', '#795548', '#6d4c41', '#8d6e63'];
    for (let i = 0; i < 5; i++) {
      const a = -0.5 + i * 0.28 + (duck ? 0.35 : 0);
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = tailCols[i];
      ctx.beginPath(); ctx.ellipse(-30, -26, 30, 9, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#4e342e'; ctx.beginPath(); ctx.ellipse(-52, -26, 7, 5, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    // legs
    ctx.strokeStyle = '#e67e22'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-6 + Math.sin(legSwing) * 12, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(8 - Math.sin(legSwing) * 12, 0); ctx.stroke();
    // body
    const by = duck ? -16 : -26;
    ctx.fillStyle = '#a9713f';
    ctx.beginPath(); ctx.ellipse(0, by, 30, duck ? 15 : 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c08552';
    ctx.beginPath(); ctx.ellipse(4, by + 4, 22, 13, 0, 0, 7); ctx.fill();
    // wing
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath(); ctx.ellipse(-2, by + 2, 16, 9, -0.3, 0, 7); ctx.fill();
    // neck + head
    const hx = 26, hy = duck ? -26 : -48;
    ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(18, by - 4); ctx.lineTo(hx, hy + 6); ctx.stroke();
    ctx.fillStyle = '#b03a2e'; ctx.beginPath(); ctx.arc(hx + 4, hy, 11, 0, 7); ctx.fill();
    // beak
    ctx.fillStyle = '#f5b041';
    ctx.beginPath(); ctx.moveTo(hx + 12, hy - 2); ctx.lineTo(hx + 26, hy + 2); ctx.lineTo(hx + 12, hy + 6); ctx.closePath(); ctx.fill();
    // wattle
    ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.ellipse(hx + 9, hy + 10, 4, 8, 0, 0, 7); ctx.fill();
    // eye
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 6, hy - 3, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(hx + 7.5, hy - 3, 2.2, 0, 7); ctx.fill();
    ctx.restore();
  }

  function farmer(ctx, x, y, opts) {
    const { run, state, t } = opts;
    ctx.save(); ctx.translate(x, y);
    const legSwing = Math.sin(run * 16) * 0.6;
    // legs (overalls)
    ctx.strokeStyle = '#2e5f8a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + Math.sin(legSwing) * 16, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8 - Math.sin(legSwing) * 16, 0); ctx.stroke();
    // boots
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(-4 + Math.sin(legSwing) * 16 - 4, -5, 16, 6);
    ctx.fillRect(8 - Math.sin(legSwing) * 16 - 4, -5, 16, 6);
    // torso: plaid shirt + overalls bib
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-14, -104, 34, 54);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(-14, -92, 34, 4); ctx.fillRect(-14, -74, 34, 4); ctx.fillRect(-4, -104, 4, 54); ctx.fillRect(8, -104, 4, 54);
    ctx.fillStyle = '#2e5f8a'; ctx.fillRect(-12, -84, 30, 34);
    // arms — front arm pumps; in SEARCH he scratches his head
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 8;
    if (state === 'search') {
      ctx.beginPath(); ctx.moveTo(16, -98); ctx.lineTo(30, -128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, -98); ctx.lineTo(-24, -66); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(16, -98); ctx.lineTo(16 - Math.sin(legSwing) * 14, -66); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, -98); ctx.lineTo(-12 + Math.sin(legSwing) * 14, -66); ctx.stroke();
    }
    // pitchfork in back hand
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-24, -66); ctx.lineTo(-44, -138); ctx.stroke();
    ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-52, -150); ctx.lineTo(-44, -134); ctx.lineTo(-36, -150); ctx.stroke();
    // head
    ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(4, -118, 15, 0, 7); ctx.fill();
    // straw hat
    ctx.fillStyle = '#f4d35e'; ctx.fillRect(-16, -132, 40, 6);
    ctx.beginPath(); ctx.arc(4, -132, 13, Math.PI, 0); ctx.fill();
    // eyes: angry in chase/lunge, scanning in search
    ctx.fillStyle = '#1a1a1a';
    if (state === 'search') {
      const look = Math.sin(t * 2.2) * 4;
      ctx.beginPath(); ctx.arc(8 + look, -118, 2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(15 + look, -118, 2, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a4a28'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('?', 24, -140);
    } else {
      ctx.beginPath(); ctx.arc(9, -118, 2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -118, 2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(6, -124); ctx.lineTo(12, -121); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(19, -124); ctx.lineTo(13, -121); ctx.stroke();
    }
    if (state === 'lunge-warn') {
      ctx.fillStyle = '#e74c3c'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('!', 22, -146);
    }
    ctx.restore();
  }

  function fence(ctx, x) {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x, GROUND - 52, 7, 52); ctx.fillRect(x + 38, GROUND - 52, 7, 52);
    ctx.fillRect(x - 4, GROUND - 46, 54, 7); ctx.fillRect(x - 4, GROUND - 24, 54, 7);
  }
  function oven(ctx, x, flameOn, t) {
    ctx.fillStyle = '#37474f'; ctx.fillRect(x, GROUND - 84, 66, 84);
    ctx.fillStyle = '#263238'; ctx.fillRect(x + 8, GROUND - 70, 50, 44);
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(x + 8, GROUND - 78, 50, 5);
    ctx.fillStyle = '#ff7043';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 14 + i * 13, GROUND - 80, 3, 0, 7); ctx.fill(); }
    if (flameOn) {
      const fl = 26 + Math.sin(t * 22) * 7;
      const g = ctx.createLinearGradient(0, GROUND - 26 - fl, 0, GROUND - 26);
      g.addColorStop(0, 'rgba(255,213,79,0)'); g.addColorStop(0.5, '#ffb300'); g.addColorStop(1, '#e65100');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x + 10, GROUND - 26);
      ctx.quadraticCurveTo(x + 33, GROUND - 26 - fl * 1.6, x + 56, GROUND - 26);
      ctx.closePath(); ctx.fill();
    }
  }
  function rollingPin(ctx, x, rot) {
    ctx.save(); ctx.translate(x + 22, GROUND - 12); ctx.rotate(rot);
    ctx.fillStyle = '#d7a05a'; ctx.fillRect(-22, -8, 44, 16);
    ctx.fillStyle = '#b57e3a'; ctx.fillRect(-30, -4, 8, 8); ctx.fillRect(22, -4, 8, 8);
    ctx.restore();
  }
  function puddle(ctx, x, w) {
    ctx.fillStyle = 'rgba(66,165,245,.55)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, GROUND + 8, w / 2, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(x + w / 2 - 8, GROUND + 6, w / 4, 3, 0, 0, 7); ctx.fill();
  }
  function hideSpot(ctx, x, kind) {
    if (kind === 'hay') {
      ctx.fillStyle = '#e6c34a';
      ctx.beginPath(); ctx.ellipse(x + 30, GROUND - 16, 34, 20, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + 6 + i * 10, GROUND - 8); ctx.lineTo(x + 12 + i * 9, GROUND - 30); ctx.stroke(); }
    } else if (kind === 'pumpkin') {
      ctx.fillStyle = '#e67e22';
      ctx.beginPath(); ctx.ellipse(x + 26, GROUND - 20, 28, 22, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c25e10'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x + 26, GROUND - 20, 14, 21, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#27ae60'; ctx.fillRect(x + 22, GROUND - 46, 8, 8);
    } else { // crate
      ctx.fillStyle = '#a9713f'; ctx.fillRect(x, GROUND - 44, 52, 44);
      ctx.strokeStyle = '#7a4a28'; ctx.lineWidth = 3; ctx.strokeRect(x, GROUND - 44, 52, 44);
      ctx.beginPath(); ctx.moveTo(x, GROUND - 44); ctx.lineTo(x + 52, GROUND); ctx.moveTo(x + 52, GROUND - 44); ctx.lineTo(x, GROUND); ctx.stroke();
    }
  }
  function corn(ctx, x, y, t) {
    const bob = Math.sin(t * 3 + x) * 3;
    ctx.fillStyle = '#f7dc6f'; ctx.beginPath(); ctx.ellipse(x, y + bob, 7, 13, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4d03f';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) ctx.fillRect(x - 5 + c * 6, y + bob - 9 + r * 5, 3, 3);
    ctx.fillStyle = '#27ae60';
    ctx.beginPath(); ctx.moveTo(x - 6, y + bob + 8); ctx.quadraticCurveTo(x - 14, y + bob + 16, x - 4, y + bob + 18); ctx.fill();
  }
  function goldenFeather(ctx, x, y, t) {
    const bob = Math.sin(t * 2.4 + x) * 4;
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(0.5);
    ctx.fillStyle = '#ffd700'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 18, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 22); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,215,0,.25)'; ctx.beginPath(); ctx.arc(x, y + bob, 22, 0, 7); ctx.fill();
  }
  function cranberryJar(ctx, x, y, t) {
    const bob = Math.sin(t * 2.8 + x) * 3;
    ctx.fillStyle = 'rgba(200,230,255,.7)'; ctx.fillRect(x - 9, y + bob - 14, 18, 26);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 7, y + bob - 6, 14, 16);
    ctx.fillStyle = '#7f8c8d'; ctx.fillRect(x - 9, y + bob - 18, 18, 5);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('CRAN', x - 8, y + bob + 5);
  }
  function knife(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(16, -2); ctx.lineTo(22, 1); ctx.lineTo(16, 4); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d4037'; ctx.fillRect(-16, -3, 12, 6);
    ctx.restore();
  }
  function forestGate(ctx, x) {
    ctx.fillStyle = '#5d4037'; ctx.fillRect(x, GROUND - 190, 16, 190); ctx.fillRect(x + 150, GROUND - 190, 16, 190);
    ctx.fillStyle = '#795548'; ctx.fillRect(x - 14, GROUND - 212, 194, 26);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FOREST FREEDOM', x + 83, GROUND - 192);
    ctx.textAlign = 'left';
    // bunting
    const cols = ['#e74c3c', '#f39c12', '#27ae60', '#2980b9', '#8e44ad'];
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = cols[i % cols.length];
      const bx = x + 8 + i * 22, by = GROUND - 186 + Math.sin(i * 0.9) * 4;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 18, by); ctx.lineTo(bx + 9, by + 16); ctx.closePath(); ctx.fill();
    }
  }

  return { W, H, GROUND, sky, farLayer, ground, turkey, farmer, fence, oven, rollingPin, puddle, hideSpot, corn, goldenFeather, cranberryJar, knife, forestGate, tree };
})();
