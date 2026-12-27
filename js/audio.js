/* ============================================================
   Tam Quốc Béo - Web Audio API Procedural SFX (js/audio.js)
   100% synthesized sound effects. Zero external mp3 files.
   ============================================================ */
(function () {
  window.TQB = window.TQB || {};

  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureContext();
  }

  function setEnabled(val) {
    enabled = !!val;
  }

  function isEnabled() {
    return enabled;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay) {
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

  function playClick() {
    tone(520, 680, 0.055, "sine", 0.08);
  }

  // War drum + funny woodblock "gõ mõ" feel
  function playDrum(combo) {
    const pitchBoost = Math.min(1.4, 1 + (combo || 0) * 0.012);
    // Deep taiko/war drum thump
    tone(145 * pitchBoost, 48, 0.2, "sine", 0.26);
    tone(220 * pitchBoost, 82, 0.11, "triangle", 0.12);
    // Crisp woodblock rim knock
    tone(620 * pitchBoost, 480 * pitchBoost, 0.045, "square", 0.04);
    noiseBurst(0.07, 900, 0.08);
  }

  // Comedic slap / bonk
  function playHit(isCrit) {
    if (isCrit) {
      tone(340, 110, 0.14, "sawtooth", 0.11);
      tone(880, 440, 0.08, "triangle", 0.09);
      noiseBurst(0.11, 1800, 0.14);
    } else {
      const base = 240 + Math.random() * 90;
      tone(base, 95, 0.075, "triangle", 0.07);
      noiseBurst(0.05, 1300 + Math.random() * 500, 0.05);
    }
  }

  // Ultimate skill blast
  function playUlt() {
    tone(260, 680, 0.14, "sawtooth", 0.09, 0);
    tone(520, 1040, 0.18, "triangle", 0.10, 0.08);
    tone(160, 55, 0.28, "sine", 0.22, 0.12);
    noiseBurst(0.18, 2200, 0.12, 0.1);
  }

  // Bright gold coin "leng keng"
  function playCoin() {
    tone(987, 1318, 0.09, "sine", 0.08, 0);
    tone(1318, 1760, 0.14, "sine", 0.07, 0.06);
  }

  // Ascending level-up / star-up fanfare
  function playLevelUp() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      tone(n, n * 1.02, 0.14, "triangle", 0.12, i * 0.065);
    });
  }

  // Chest / Hotpot gacha reveal
  function playChestOpen(rarityIdx) {
    const r = Math.max(0, Math.min(4, rarityIdx || 0));
    noiseBurst(0.12, 700, 0.1, 0);
    tone(220, 440, 0.14, "triangle", 0.12, 0.03);
    if (r >= 4) {
      // Legendary RED fanfare
      [523, 659, 784, 1046, 1318, 1568].forEach((n, i) => {
        tone(n, n, 0.24, "triangle", 0.13, 0.1 + i * 0.07);
      });
    } else if (r >= 3) {
      // ORANGE fanfare
      [440, 554, 659, 880, 1108].forEach((n, i) => {
        tone(n, n, 0.2, "triangle", 0.12, 0.1 + i * 0.065);
      });
    } else {
      [440, 554, 659 + r * 60].forEach((n, i) => {
        tone(n, n, 0.14, "sine", 0.1, 0.08 + i * 0.06);
      });
    }
  }

  function playWin() {
    [523, 659, 784, 659, 1046].forEach((n, i) => {
      tone(n, n, i === 4 ? 0.34 : 0.12, "triangle", 0.11, i * 0.09);
    });
  }

  function playLose() {
    [392, 349, 311, 261].forEach((n, i) => {
      tone(n, n * 0.94, 0.2, "sawtooth", 0.06, i * 0.11);
    });
  }

  function playHarvest() {
    tone(660, 880, 0.08, "sine", 0.1, 0);
    tone(880, 1174, 0.14, "triangle", 0.11, 0.07);
  }

  window.TQB.AUDIO = {
    unlock,
    setEnabled,
    isEnabled,
    playClick,
    playDrum,
    playHit,
    playUlt,
    playCoin,
    playLevelUp,
    playChestOpen,
    playWin,
    playLose,
    playHarvest
  };
})();
