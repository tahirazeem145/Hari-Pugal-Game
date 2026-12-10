/**
 * Procedural "Maximum Toilet & Meme Chaos" Web Audio Engine
 * Zero external audio files required — 100% synthesized in-browser.
 */
class FunnyAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.beatStep = 0;
    this.bpm = 128;
    this.noiseBuffer = null;
    this.clips = {
      start: [new Audio('assets/sounds/start.mp3'), new Audio('assets/sounds/start2.mp3')],
      good: [new Audio('assets/sounds/good.mp3'), new Audio('assets/sounds/good2.mp3'), new Audio('assets/sounds/good3.mp3')],
      hit: [new Audio('assets/sounds/hit.mp3'), new Audio('assets/sounds/hit2.mp3'), new Audio('assets/sounds/hit3.mp3'), new Audio('assets/sounds/hit4.mp3')],
      out: [new Audio('assets/sounds/out.mp3'), new Audio('assets/sounds/out2.mp3'), new Audio('assets/sounds/out3.mp3'), new Audio('assets/sounds/out4.mp3')]
    };
    this.activeClip = null;
  }

  /** Lazily create and unlock AudioContext on user gesture */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this._createNoiseBuffer(1.5);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, this.ctx.currentTime, 0.02);
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  setBpm(bpm) {
    this.bpm = Math.max(100, Math.min(220, bpm));
  }

  _createNoiseBuffer(seconds) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _ready() {
    this.unlock();
    return this.ctx && !this.muted;
  }

  /** 1. Multi-variant Fart SFX (squeaky, wet flutter, mega-bass ripper) */
  playFart() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const variant = Math.floor(Math.random() * 3);
    const dur = variant === 2 ? 0.55 : 0.35;

    // Main oscillator
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    const startFreq = variant === 0 ? 190 : variant === 1 ? 115 : 82;
    const endFreq = variant === 0 ? 75 : variant === 1 ? 52 : 34;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    // Flutter LFO for that classic wet/flappy texture
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(variant === 0 ? 34 : 24, now);
    lfoGain.gain.setValueAtTime(variant === 0 ? 28 : 42, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Formant bandpass filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(variant === 0 ? 750 : 480, now);
    filter.Q.setValueAtTime(5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    // Add airy noise puff
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const nFilter = this.ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(320, now);
    nFilter.Q.setValueAtTime(2.5, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + dur);
    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.masterGain);

    osc.start(now);
    lfo.start(now);
    noise.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
    noise.stop(now + dur + 0.02);
  }

  /** 2. Comedic Belch / Burp */
  playBurp() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = 0.48;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.linearRampToValueAtTime(72, now + dur);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(19, now);
    lfoGain.gain.setValueAtTime(22, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(350, now);
    filter.frequency.linearRampToValueAtTime(880, now + 0.16);
    filter.frequency.linearRampToValueAtTime(280, now + dur);
    filter.Q.setValueAtTime(4.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.7, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  /** 3. MLG / Meme Airhorn (triple-detuned sawtooth blast) */
  playAirhorn() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = 0.42;
    const freqs = [440, 447, 554.37];

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.02);
    gain.gain.setValueAtTime(0.3, now + dur - 0.08);
    gain.gain.exponentialRampToValueAtTime(0.005, now + dur);

    filter.connect(gain);
    gain.connect(this.masterGain);

    freqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.96, now);
      osc.frequency.linearRampToValueAtTime(f, now + 0.03);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  }

  /** 4. Vine-Boom Sub-Bass Impact */
  playVineBoom() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = 0.45;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** 5. Springy Boing (Jump) */
  playBoing() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = 0.24;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + dur);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(26, now);
    lfoGain.gain.setValueAtTime(24, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  /** 6. Slide Whistle (Double Jump / Banana Slip) */
  playSlideWhistle(direction = 'up') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = 0.28;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    const start = direction === 'up' ? 380 : 1250;
    const end = direction === 'up' ? 1320 : 260;
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(end, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** 7. Hollow Cartoon Bonk (Flying Slipper) */
  playBonk() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** 8. Gulp / Crunch (Snack Pickup) */
  playGulp() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.11);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** 9. Dramatic Cartoon Scream */
  playScream() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const dur = 0.45;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + dur);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(22, now);
    lfoGain.gain.setValueAtTime(38, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  /** 10. Sad Trombone (Wah-wah-wah-waaaah) */
  playSadTrombone() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [
      { freq: 293.66, start: 0.0, dur: 0.28 },
      { freq: 277.18, start: 0.3, dur: 0.28 },
      { freq: 261.63, start: 0.6, dur: 0.28 },
      { freq: 246.94, start: 0.9, dur: 0.78 }
    ];

    notes.forEach((n, idx) => {
      const t = now + n.start;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.freq, t);

      if (idx === 3) {
        osc.frequency.linearRampToValueAtTime(n.freq * 0.92, t + n.dur);
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(7, t);
        lfoGain.gain.setValueAtTime(8, t);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + n.dur + 0.02);
      }

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, t);
      filter.frequency.linearRampToValueAtTime(420, t + n.dur);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.38, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.01, t + n.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + n.dur + 0.02);
    });
  }

  /** Play downloaded Tamil/Tanglish meme MP3 clip */
  playMemeClip(key) {
    if (this.muted) return;
    const pool = this.clips[key];
    if (!pool || pool.length === 0) return;
    const clip = pool[Math.floor(Math.random() * pool.length)];
    try {
      if (this.activeClip && this.activeClip !== clip) {
        this.activeClip.pause();
        this.activeClip.currentTime = 0;
      }
      clip.currentTime = 0;
      clip.volume = 0.95;
      this.activeClip = clip;
      clip.play().catch(() => {});
    } catch (_) {}
  }

  /** Goofy Meme Synth Background Loop */
  startMusic() {
    if (this.musicTimer || !this.musicEnabled) return;
    this.unlock();
    this.beatStep = 0;

    const tick = () => {
      if (!this.musicEnabled) {
        this.musicTimer = null;
        return;
      }
      if (!this.muted && this.ctx && this.ctx.state === 'running') {
        this._playBeatStep(this.beatStep);
        this.beatStep = (this.beatStep + 1) % 8;
      }
      const stepMs = (60 / this.bpm / 2) * 1000;
      this.musicTimer = setTimeout(tick, stepMs);
    };
    tick();
  }

  stopMusic() {
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playBeatStep(step) {
    const now = this.ctx.currentTime;
    // Goofy oompah-meme bassline
    const bassNotes = [110, 0, 146.83, 0, 130.81, 0, 164.81, 146.83];
    const freq = bassNotes[step];
    if (freq > 0) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    // Off-beat goofy blip
    if (step % 2 === 1) {
      const pluck = this.ctx.createOscillator();
      pluck.type = 'square';
      pluck.frequency.setValueAtTime(step === 7 ? 587.33 : 440, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.002, now + 0.06);
      pluck.connect(gain);
      gain.connect(this.masterGain);
      pluck.start(now);
      pluck.stop(now + 0.07);
    }
  }
}

window.FunnyAudioEngine = FunnyAudioEngine;
