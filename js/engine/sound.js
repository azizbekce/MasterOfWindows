/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Offline Subtle Web Audio Hardware Feedback Engine
   Lazy-initializes AudioContext on first user gesture. Gracefully silent
   when muted, animMode === 'off', or running in headless browsers.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;
  let ctx = null;

  function getCtx() {
    if (!WU.state || WU.state.soundOn === false || WU.state.animMode === "off") return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, durSec, gainVal, type, endFreq) {
    const c = getCtx();
    if (!c) return;
    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + durSec);
      gain.gain.setValueAtTime(Math.max(0.0001, gainVal), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + durSec + 0.01);
    } catch (_) {
      // Ignore audio errors safely
    }
  }

  WU.ENGINE.sound = {
    keyClick() {
      // Soft mechanical key thock
      tone(290, 0.032, 0.05, "triangle", 110);
    },
    mouseDown(btn) {
      // Subtle crisp mouse micro-switch press (left/middle/right slight pitch diff)
      const f = btn === 2 ? 760 : (btn === 1 ? 520 : 880);
      tone(f, 0.025, 0.045, "square", 240);
    },
    mouseUp() {
      tone(540, 0.018, 0.022, "triangle", 320);
    },
    wheelTick() {
      tone(1100, 0.014, 0.018, "sine", 650);
    },
    chimeSuccess() {
      // Soft Windows-inspired rising 2-note chime
      tone(523.25, 0.14, 0.055, "sine", 523.25);
      setTimeout(() => tone(659.25, 0.22, 0.05, "sine", 659.25), 95);
    },
    chordWarn() {
      tone(220, 0.13, 0.045, "sawtooth", 165);
    },
    gpuWakeBeep() {
      // Authentic Win+Ctrl+Shift+B short beep
      tone(1000, 0.12, 0.06, "sine", 1000);
    },
  };
})();
