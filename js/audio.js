/* ============================================================
   Tam Quốc Béo - V3.0 Web Audio API SFX + Pentatonic BGM (js/audio.js)
   100% synthesized sound effects & cheerful Eastern guzheng loop.
   Zero external mp3 files.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};

  let ctx = null;
  let enabled = true;
  let bgmEnabled = true;
  let bgmTimer = null;
  let bgmStep = 0;

  // Cheerful D-major / pentatonic Eastern melody (Hz)
  const BGM_NOTES = [
    293.66, 329.63, 369.99, 440.00, 369.99, 329.63, 293.66, 0,
    440.00, 493.88, 587.33, 493.88, 440.00, 369.99, 329.63, 0,
    369.99, 440.00, 587.33, 659.25, 587.33, 440.00, 369.99, 0,
    329.63, 369.99, 440.00, 369.99, 329.63, 293.66, 293.66, 0
  ];
  const BGM_BASS = [146.83, 0, 0, 0, 146.83, 0, 164.81, 0, 185.00, 0, 0, 0, 146.83, 0, 164.81, 0];

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (c && bgmEnabled && !bgmTimer) startBgmLoop();
  }

  function setEnabled(val) { enabled = !!val; }
  function isEnabled() { return enabled; }

  function setBgmEnabled(val) {
    bgmEnabled = !!val;
    if (bgmEnabled) {
      ensureContext();
      startBgmLoop();
    } else {
      stopBgmLoop();
    }
  }
  function isBgmEnabled() { return bgmEnabled; }

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = setInterval(() => {
      if (!bgmEnabled || !ctx || ctx.state !== "running" || document.hidden) return;
      const now = ctx.currentTime;
      const f = BGM_NOTES[bgmStep % BGM_NOTES.length];
      if (f > 0) {
        // Plucked guzheng-style string
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.38);
      }
      const b = BGM_BASS[bgmStep % BGM_BASS.length];
      if (b > 0) {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(b, now);
        gain2.gain.setValueAtTime(0.0001, now);
        gain2.gain.linearRampToValueAtTime(0.025, now + 0.02);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.58);
      }
      bgmStep++;
    }, 310);
  }

  function stopBgmLoop() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay) {
    if (!enabled) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.16, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, filterFreq, volume, delay) {
    if (!enabled) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const sampleRate = c.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = c.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.5);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq || 1200, now);
    filter.Q.setValueAtTime(1.2, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  function playClick() { tone(520, 680, 0.055, "sine", 0.075); }
  function playEquip() { tone(660, 880, 0.07, "triangle", 0.09); tone(1100, 960, 0.09, "sine", 0.06, 0.04); }
  function playSplash() { noiseBurst(0.22, 1600, 0.12); tone(500, 180, 0.18, "sine", 0.08); }

  function playDrum(combo) {
    const pitchBoost = Math.min(1.4, 1 + (combo || 0) * 0.012);
    tone(145 * pitchBoost, 48, 0.2, "sine", 0.25);
    tone(220 * pitchBoost, 82, 0.11, "triangle", 0.11);
    tone(620 * pitchBoost, 480 * pitchBoost, 0.045, "square", 0.035);
    noiseBurst(0.07, 900, 0.08);
  }

  function playHit(isCrit) {
    if (isCrit) {
      tone(340, 110, 0.14, "sawtooth", 0.10);
      tone(880, 440, 0.08, "triangle", 0.08);
      noiseBurst(0.11, 1800, 0.13);
    } else {
      const base = 240 + Math.random() * 90;
      tone(base, 95, 0.075, "triangle", 0.065);
      noiseBurst(0.05, 1300 + Math.random() * 500, 0.045);
    }
  }

  function playUlt() {
    tone(260, 680, 0.14, "sawtooth", 0.09, 0);
    tone(520, 1040, 0.18, "triangle", 0.095, 0.08);
    tone(160, 55, 0.28, "sine", 0.20, 0.12);
    noiseBurst(0.18, 2200, 0.11, 0.1);
  }

  function playCoin() {
    tone(987, 1318, 0.09, "sine", 0.075, 0);
    tone(1318, 1760, 0.14, "sine", 0.065, 0.06);
  }

  function playLevelUp() {
    [523, 659, 784, 1046].forEach((n, i) => tone(n, n * 1.02, 0.14, "triangle", 0.11, i * 0.065));
  }

  function playChestOpen(rarityIdx) {
    const r = Math.max(0, Math.min(4, rarityIdx || 0));
    noiseBurst(0.12, 700, 0.09, 0);
    tone(220, 440, 0.14, "triangle", 0.11, 0.03);
    const notes = r >= 4 ? [523, 659, 784, 1046, 1318, 1568] : r >= 3 ? [440, 554, 659, 880, 1108] : [440, 554, 659 + r * 60];
    notes.forEach((n, i) => tone(n, n, 0.2, "triangle", 0.12, 0.09 + i * 0.065));
  }

  function playWin() { [523, 659, 784, 659, 1046].forEach((n, i) => tone(n, n, i === 4 ? 0.34 : 0.12, "triangle", 0.11, i * 0.09)); }
  function playLose() { [392, 349, 311, 261].forEach((n, i) => tone(n, n * 0.94, 0.2, "sawtooth", 0.055, i * 0.11)); }
  function playHarvest() { tone(660, 880, 0.08, "sine", 0.09, 0); tone(880, 1174, 0.14, "triangle", 0.10, 0.07); }

  window.TQB.AUDIO = {
    unlock, setEnabled, isEnabled, setBgmEnabled, isBgmEnabled,
    playClick, playEquip, playSplash, playDrum, playHit, playUlt,
    playCoin, playLevelUp, playChestOpen, playWin, playLose, playHarvest
  };
})();
