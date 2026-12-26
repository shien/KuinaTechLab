const MUTE_KEY = 'badis_muted_v1';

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

  playPlace() {
    this.tone(440, 0.07, 'sine', 0.06, 0);
    this.tone(587, 0.08, 'sine', 0.05, 0.04);
  }

  playHideConfirm() {
    this.tone(523, 0.08, 'triangle', 0.08, 0);
    this.tone(659, 0.1, 'triangle', 0.08, 0.07);
  }

  playFound() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.09, i * 0.07));
  }

  playWrongTap() {
    this.tone(185, 0.13, 'sawtooth', 0.07, 0);
    this.tone(145, 0.14, 'sawtooth', 0.06, 0.07);
  }

  playTimeUp() {
    [392, 330, 262].forEach((f, i) => this.tone(f, 0.18, 'sine', 0.08, i * 0.1));
  }
}

export const sound = new SoundEngine();
