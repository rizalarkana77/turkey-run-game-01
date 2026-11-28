// Fully synthesized WebAudio sound: no audio files, everything is
// oscillators and filtered noise. M toggles mute. The music is a small
// banjo-style arpeggio loop over a I-V-vi-IV progression.
'use strict';
const Sound = (() => {
  let ctx = null, master = null, muted = false, musicTimer = null, step = 0;
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      return true;
    } catch (e) { return false; }
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, freq, delay) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.15, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t0);
  }
  const api = {
    unlock() { if (ensure() && ctx.state === 'suspended') ctx.resume(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    gobble() { tone(420, 0.09, 'sawtooth', 0.16, 180); tone(520, 0.07, 'sawtooth', 0.12, 240, 0.06); },
    jump() { tone(300, 0.16, 'square', 0.14, 640); },
    duck() { tone(500, 0.1, 'square', 0.1, 220); },
    corn() { tone(880, 0.08, 'triangle', 0.2); tone(1320, 0.12, 'triangle', 0.18, null, 0.06); },
    feather() { tone(660, 0.1, 'sine', 0.22); tone(990, 0.14, 'sine', 0.2, null, 0.08); tone(1320, 0.2, 'sine', 0.18, null, 0.16); },
    cranberry() { tone(392, 0.12, 'triangle', 0.2, 523); tone(784, 0.16, 'triangle', 0.16, null, 0.1); },
    hit() { noise(0.18, 0.3, 700); tone(200, 0.25, 'sawtooth', 0.2, 60); },
    shieldBreak() { noise(0.12, 0.2, 2400); tone(1200, 0.15, 'square', 0.14, 300); },
    knife() { noise(0.16, 0.12, 3200); },
    flame() { noise(0.3, 0.1, 500); },
    lunge() { tone(160, 0.2, 'sawtooth', 0.18, 320); },
    thud() { tone(90, 0.12, 'sine', 0.3, 45); },
    caught() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 'triangle', 0.22, null, i * 0.22)); },
    escaped() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.2, null, i * 0.13)); },
    click() { tone(700, 0.05, 'square', 0.1); },
    startMusic() {
      if (!ensure() || musicTimer) return;
      const roots = [196, 147, 165, 175]; // G2 D3 E3 F3-ish
      const arp = [1, 1.25, 1.5, 2, 1.5, 1.25];
      musicTimer = setInterval(() => {
        if (muted) return;
        const bar = Math.floor(step / arp.length) % roots.length;
        const f = roots[bar] * arp[step % arp.length] * 2;
        tone(f, 0.11, 'triangle', 0.07);
        if (step % arp.length === 0) tone(roots[bar], 0.4, 'sine', 0.1);
        step++;
      }, 150);
    },
    stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
  };
  return api;
})();
