const MUTE_KEY = 'math_target_muted_v1';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem(MUTE_KEY) === '1';
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    return this.muted;
  }

  tone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playHit(combo = 0) {
    const boost = Math.min(combo, 25) * 14;
    this.tone(620 + boost, 0.06, 'triangle', 0.08, 0);
    this.tone(920 + boost, 0.08, 'sine', 0.07, 0.04);
  }

  playTick() {
    this.tone(480, 0.04, 'sine', 0.035, 0);
  }

  playLevelUp() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this.tone(f, 0.12, 'triangle', 0.08, i * 0.06);
    });
  }

  playMiss() {
    this.tone(180, 0.15, 'sawtooth', 0.08, 0);
    this.tone(140, 0.16, 'sawtooth', 0.07, 0.08);
  }

  playGameOver(isNewBest = false) {
    if (isNewBest) {
      [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.09, i * 0.09));
    } else {
      [330, 277, 220].forEach((f, i) => this.tone(f, 0.18, 'sine', 0.08, i * 0.11));
    }
  }

  playGameClear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this.tone(f, 0.18, 'triangle', 0.09, i * 0.08);
    });
  }
}

export const sound = new SoundEngine();
