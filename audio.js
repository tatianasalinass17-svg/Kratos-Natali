// Retro Web Audio API Synthesizer for Furia del Olimpo
const AudioFX = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, endFreq, duration, type = 'square', gainVal = 0.14) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration, gainVal = 0.15) {
    const c = ensureCtx();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    const gain = c.createGain();
    const now = c.currentTime;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start(now);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      playTone(180, 420, 0.12, 'square', 0.1);
    },
    dash() {
      playNoise(0.14, 0.12);
      playTone(320, 110, 0.12, 'triangle', 0.09);
    },
    slash(weaponType) {
      if (weaponType === 'chains') {
        playNoise(0.14, 0.13);
        playTone(420, 150, 0.14, 'sawtooth', 0.11);
      } else if (weaponType === 'sword') {
        playTone(620, 210, 0.09, 'triangle', 0.13);
      } else {
        playTone(260, 80, 0.24, 'sawtooth', 0.16);
        playNoise(0.2, 0.15);
      }
    },
    hit() {
      playNoise(0.09, 0.18);
      playTone(140, 55, 0.1, 'square', 0.15);
    },
    block() {
      playTone(900, 1200, 0.08, 'square', 0.14);
    },
    hurt() {
      playTone(160, 65, 0.22, 'sawtooth', 0.18);
    },
    orb() {
      playTone(680, 960, 0.08, 'sine', 0.09);
    },
    rage() {
      playTone(110, 440, 0.45, 'sawtooth', 0.2);
      setTimeout(() => playTone(220, 660, 0.35, 'square', 0.15), 120);
    },
    medusa() {
      playTone(720, 180, 0.45, 'sawtooth', 0.16);
    },
    altar() {
      playTone(330, 660, 0.25, 'triangle', 0.14);
      setTimeout(() => playTone(440, 880, 0.3, 'triangle', 0.14), 150);
    },
    bossRoar() {
      playTone(95, 45, 0.55, 'sawtooth', 0.22);
      playNoise(0.45, 0.15);
    },
    victory() {
      const notes = [392, 493.88, 587.33, 783.99];
      notes.forEach((n, idx) => {
        setTimeout(() => playTone(n, n, 0.25, 'square', 0.14), idx * 140);
      });
    },
    execute() {
      playTone(520, 90, 0.32, 'sawtooth', 0.22);
      playNoise(0.25, 0.22);
    }
  };
})();
