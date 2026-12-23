// Studio-grade, iOS-optimized procedural Web Audio Sci-Fi Sound Engine + Dual-Track Music Manager (v3.3)
// Eliminates heavy FFT ConvolverNode CPU spikes & prevents audio stuttering in dense Sector 5/6 Kraken waves
// via lightweight space-echo bus, strict per-category throttling, voice capping, and automatic node cleanup.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicMuted = false;
    this.masterGain = null;
    this.compressor = null;
    this.echoSend = null;
    this.noiseBuffer = null;
    this.brownNoiseBuffer = null;
    this.satCurve = null;

    // Per-sound throttle timestamps (in AudioContext seconds) to keep audio silky smooth in intense waves!
    this.lastTime = {
      phaser: -10,
      enemyShot: -10,
      hit: -10,
      deflect: -10,
      explosion: -10,
    };
    this.activeVoices = 0;
    this.maxVoices = 16;

    // Triple-track Music Manager (Main Theme + Boss Theme + Slipstream Theme)
    this.trackNames = ['main', 'boss', 'slipstream'];
    this.tracks = { main: null, boss: null, slipstream: null };
    this.trackVol = { main: 0, boss: 0, slipstream: 0 };
    this.trackGains = { main: null, boss: null, slipstream: null };
    this.trackSourcesConnected = false;
    this.activeTrack = 'main';
    this.bgmMode = 'title';
    this.bgmFadeTimer = null;
    this.autoplayBlocked = false;
    this.onMusicStateChange = null;
    this._initTracks();
  }

  _initTracks() {
    if (typeof Audio === 'undefined') return;
    const makeTrack = (src) => {
      const a = new Audio(src);
      a.loop = true;
      a.preload = 'auto';
      a.playsInline = true;
      a.volume = 1;
      return a;
    };
    this.tracks.main = makeTrack('assets/audio/starfleet_theme.mp3');
    this.tracks.boss = makeTrack('assets/audio/boss_theme.mp3');
    this.tracks.slipstream = makeTrack('assets/audio/slipstream_theme.mp3');
  }

  _connectTracksToWebAudio() {
    if (!this.ctx || this.trackSourcesConnected) return;
    this.trackSourcesConnected = true;
    for (const name of this.trackNames) {
      const el = this.tracks[name];
      if (!el) continue;
      try {
        const src = this.ctx.createMediaElementSource(el);
        const gain = this.ctx.createGain();
        gain.gain.value = this.trackVol[name];
        src.connect(gain);
        gain.connect(this.ctx.destination);
        this.trackGains[name] = gain;
        el.volume = 1;
      } catch (_) {
        this.trackGains[name] = null;
      }
    }
  }

  _applyTrackVolume(name, vol) {
    const v = Math.max(0, Math.min(1, vol));
    this.trackVol[name] = v;
    const gain = this.trackGains[name];
    if (gain && this.ctx) {
      gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
    } else if (this.tracks[name]) {
      try {
        this.tracks[name].volume = v;
      } catch (_) {}
    }
  }

  _targetVolumeFor(trackName) {
    if (this.musicMuted || trackName !== this.activeTrack) return 0;
    if (this.bgmMode === 'title') return 0.34;
    if (this.bgmMode === 'boss_intro') return 0.74;
    if (this.bgmMode === 'boss') return 0.54;
    if (this.bgmMode === 'slipstream') return 0.58;
    if (this.bgmMode === 'hangar') return 0.24;
    if (this.bgmMode === 'paused' || this.bgmMode === 'gameover') return 0.18;
    return 0.11;
  }

  _notifyMusicState() {
    if (typeof this.onMusicStateChange === 'function') {
      this.onMusicStateChange({
        autoplayBlocked: this.autoplayBlocked,
        musicMuted: this.musicMuted,
      });
    }
  }

  startMusic(mode = this.bgmMode, track = this.activeTrack, restart = false) {
    this.bgmMode = mode;
    this.activeTrack = track;
    const el = this.tracks[track];
    if (!el || this.musicMuted) {
      this._startFadeLoop();
      return;
    }
    if (restart) {
      try {
        el.currentTime = 0;
      } catch (_) {}
    }
    if (el.paused) {
      this._applyTrackVolume(track, Math.min(this.trackVol[track], 0.01));
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          this.autoplayBlocked = false;
          this._notifyMusicState();
        }).catch(() => {
          this.autoplayBlocked = true;
          this._notifyMusicState();
        });
      }
    } else {
      this.autoplayBlocked = false;
      this._notifyMusicState();
    }
    this._startFadeLoop();
  }

  setMusicMode(mode) {
    this.bgmMode = mode;
    if (mode === 'boss_intro' || mode === 'boss') {
      const switchingToBoss = this.activeTrack !== 'boss';
      this.activeTrack = 'boss';
      this.startMusic(mode, 'boss', switchingToBoss);
    } else if (mode === 'slipstream') {
      const switchingToWarp = this.activeTrack !== 'slipstream';
      this.activeTrack = 'slipstream';
      this.startMusic(mode, 'slipstream', switchingToWarp);
    } else {
      this.activeTrack = 'main';
      this.startMusic(mode, 'main', false);
    }
  }

  _startFadeLoop() {
    if (this.bgmFadeTimer) return;
    this.bgmFadeTimer = setInterval(() => {
      let allSettled = true;
      for (const name of this.trackNames) {
        const el = this.tracks[name];
        if (!el) continue;
        const target = this._targetVolumeFor(name);
        const cur = this.trackVol[name];
        const diff = target - cur;
        const step = target === 0 ? 0.045 : 0.025;
        if (Math.abs(diff) <= step) {
          this._applyTrackVolume(name, target);
          if (target === 0 && !el.paused) {
            el.pause();
          }
        } else {
          allSettled = false;
          this._applyTrackVolume(name, cur + Math.sign(diff) * step);
        }
      }
      if (allSettled) {
        clearInterval(this.bgmFadeTimer);
        this.bgmFadeTimer = null;
      }
    }, 40);
  }

  toggleMusic() {
    this.musicMuted = !this.musicMuted;
    if (!this.musicMuted) {
      this.startMusic(this.bgmMode, this.activeTrack, false);
    } else {
      this._startFadeLoop();
    }
    this._notifyMusicState();
    return this.musicMuted;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Ultra-lightweight space-echo bus (replaces heavy FFT ConvolverNode that stuttered on iOS!)
      const delay = this.ctx.createDelay(0.4);
      delay.delayTime.value = 0.14;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.22;
      const damp = this.ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1800;
      this.echoSend = this.ctx.createGain();
      this.echoSend.gain.value = 0.18;

      this.echoSend.connect(delay);
      delay.connect(damp);
      damp.connect(this.compressor);
      damp.connect(fb);
      fb.connect(delay);

      this.noiseBuffer = this._createNoiseBuffer(2.0, false);
      this.brownNoiseBuffer = this._createNoiseBuffer(2.5, true);
      this.satCurve = this._createSaturationCurve(24);
      this._connectTracksToWebAudio();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._connectTracksToWebAudio();
  }

  _createNoiseBuffer(seconds, brown) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.045 * white) / 1.045;
        data[i] = Math.max(-1, Math.min(1, last * 4.2));
      } else {
        data[i] = white;
      }
    }
    return buf;
  }

  _createSaturationCurve(amount) {
    const n = 128;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  _canSpawnVoice(priority = false) {
    if (!this.ctx || this.muted) return false;
    const limit = priority ? this.maxVoices + 8 : this.maxVoices;
    return this.activeVoices < limit;
  }

  _trackVoice(sourceNode, tailNodes = []) {
    this.activeVoices += 1;
    sourceNode.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try { sourceNode.disconnect(); } catch (_) {}
      for (const n of tailNodes) {
        try { n.disconnect(); } catch (_) {}
      }
    };
  }

  _connectOut(node, useEcho = false) {
    node.connect(this.compressor);
    if (useEcho && this.echoSend) {
      node.connect(this.echoSend);
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // Smooth, warm, non-fatiguing Starfleet Phaser pulse
  playPhaser(level = 1, isAuto = false) {
    if (!this._canSpawnVoice(false)) return;
    const now = this.ctx.currentTime;
    const minGap = isAuto ? 0.25 : 0.14;
    if (now - this.lastTime.phaser < minGap) return;
    this.lastTime.phaser = now;

    const dur = 0.095 + level * 0.008;
    const jitter = 0.96 + Math.random() * 0.08;
    const volScale = isAuto ? 0.52 : 0.72;

    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime((860 + level * 55) * jitter, now);
    carrier.frequency.exponentialRampToValueAtTime((410 + level * 28) * jitter, now + dur);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(42 + level * 4, now);
    modGain.gain.setValueAtTime(72, now);
    modGain.gain.exponentialRampToValueAtTime(18, now + dur);
    mod.connect(modGain);
    modGain.connect(carrier.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1850 + level * 140, now);
    filter.frequency.exponentialRampToValueAtTime(720, now + dur);
    filter.Q.value = 1.4;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11 * volScale, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    carrier.connect(filter);
    filter.connect(gain);
    this._connectOut(gain, false);
    this._trackVoice(carrier, [mod, modGain, filter, gain]);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + dur + 0.02);
    mod.stop(now + dur + 0.02);
  }

  // Iconic Photon Torpedo Launch!
  playTorpedo() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;

    const thump = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(290, now);
    thump.frequency.exponentialRampToValueAtTime(62, now + 0.24);
    tGain.gain.setValueAtTime(0.001, now);
    tGain.gain.linearRampToValueAtTime(0.4, now + 0.012);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    thump.connect(tGain);
    this._connectOut(tGain, true);
    this._trackVoice(thump, [tGain]);
    thump.start(now);
    thump.stop(now + 0.3);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.42);
    bp.Q.value = 4.2;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.34, now + 0.025);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    noise.connect(bp);
    bp.connect(nGain);
    this._connectOut(nGain, true);
    this._trackVoice(noise, [bp, nGain]);
    noise.start(now);
    noise.stop(now + 0.48);

    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const og = this.ctx.createGain();
    osc.type = 'sawtooth';
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(4000, now);
    flt.frequency.exponentialRampToValueAtTime(680, now + 0.36);
    osc.frequency.setValueAtTime(1820, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.36);
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.16, now + 0.015);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(flt);
    flt.connect(og);
    this._connectOut(og, true);
    this._trackVoice(osc, [flt, og]);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  // Distinct Alien Disruptor / Laser / Cybernetic Beam shots (throttled cleanly to prevent Kraken burst overload!)
  playEnemyShot(kind = 'plasma') {
    if (!this._canSpawnVoice(false)) return;
    const now = this.ctx.currentTime;
    if (now - this.lastTime.enemyShot < 0.095) return;
    this.lastTime.enemyShot = now;

    const jitter = 0.94 + Math.random() * 0.12;
    if (kind === 'beam') {
      const dur = 0.18;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(215 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(118 * jitter, now + dur);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(840, now);
      flt.Q.value = 3.8;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      this._connectOut(g, false);
      this._trackVoice(osc, [flt, g]);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } else if (kind === 'orb') {
      const dur = 0.15;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(185 * jitter, now + dur);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      this._connectOut(g, false);
      this._trackVoice(osc, [g]);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } else {
      const dur = 0.11;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1040 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(210 * jitter, now + dur);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1400, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + dur);
      flt.Q.value = 2.8;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt);
      flt.connect(g);
      this._connectOut(g, false);
      this._trackVoice(osc, [flt, g]);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  }

  playHit() {
    if (!this._canSpawnVoice(false)) return;
    const now = this.ctx.currentTime;
    if (now - this.lastTime.hit < 0.068) return;
    this.lastTime.hit = now;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 + Math.random() * 120, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    osc.connect(g);
    this._connectOut(g, false);
    this._trackVoice(osc, [g]);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playShieldDeflect() {
    if (!this._canSpawnVoice(false)) return;
    const now = this.ctx.currentTime;
    if (now - this.lastTime.deflect < 0.075) return;
    this.lastTime.deflect = now;

    const base = 780 + Math.random() * 180;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.1);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    this._connectOut(g, true);
    this._trackVoice(osc, [g]);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playShieldActivate() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    [261.6, 523.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.72, now + i * 0.015);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 0.34);
      g.gain.setValueAtTime(0.0001, now + i * 0.015);
      g.gain.linearRampToValueAtTime(0.11, now + 0.06 + i * 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      osc.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [g]);
      osc.start(now + i * 0.015);
      osc.stop(now + 0.42);
    });
  }

  playPhaseUnlock() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    [330, 440, 660, 880].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      flt.type = 'lowpass';
      flt.frequency.value = 1800;
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      g.gain.setValueAtTime(0.001, now + i * 0.07);
      g.gain.linearRampToValueAtTime(0.14, now + i * 0.07 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.3);
      osc.connect(flt);
      flt.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [flt, g]);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.32);
    });
  }

  _explosionBurst({ delay = 0, duration = 0.55, subStart = 110, subEnd = 24, intensity = 1.0, filterStart = 2800 }) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delay;

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(subStart, now);
    sub.frequency.exponentialRampToValueAtTime(Math.max(18, subEnd), now + duration * 0.85);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.5 * intensity, now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    sub.connect(subGain);
    this._connectOut(subGain, false);
    this._trackVoice(sub, [subGain]);
    sub.start(now);
    sub.stop(now + duration + 0.03);

    const roar = this.ctx.createBufferSource();
    roar.buffer = this.brownNoiseBuffer;
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.satCurve;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(filterStart, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + duration);
    lp.Q.value = 1.6;
    const rGain = this.ctx.createGain();
    rGain.gain.setValueAtTime(0.001, now);
    rGain.gain.linearRampToValueAtTime(0.45 * intensity, now + 0.016);
    rGain.gain.exponentialRampToValueAtTime(0.15 * intensity, now + duration * 0.45);
    rGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    roar.connect(shaper);
    shaper.connect(lp);
    lp.connect(rGain);
    this._connectOut(rGain, true);
    this._trackVoice(roar, [shaper, lp, rGain]);
    roar.start(now);
    roar.stop(now + duration + 0.04);
  }

  playExplosion(size = 'medium') {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (size === 'boss') {
      this._explosionBurst({ delay: 0.0, duration: 0.55, subStart: 120, subEnd: 28, intensity: 0.85, filterStart: 2800 });
      this._explosionBurst({ delay: 0.42, duration: 0.62, subStart: 112, subEnd: 26, intensity: 0.9, filterStart: 2600 });
      this._explosionBurst({ delay: 0.88, duration: 0.68, subStart: 105, subEnd: 25, intensity: 0.95, filterStart: 2400 });
      this._explosionBurst({ delay: 1.38, duration: 0.72, subStart: 98, subEnd: 24, intensity: 1.0, filterStart: 2800 });
      this._explosionBurst({ delay: 1.85, duration: 2.05, subStart: 86, subEnd: 17, intensity: 1.32, filterStart: 3400 });
      this._explosionBurst({ delay: 2.48, duration: 1.15, subStart: 72, subEnd: 19, intensity: 0.72, filterStart: 1800 });
      return;
    }
    if (!this._canSpawnVoice(false) || now - this.lastTime.explosion < 0.09) return;
    this.lastTime.explosion = now;
    if (size === 'small') {
      this._explosionBurst({ duration: 0.4, subStart: 135, subEnd: 32, intensity: 0.72, filterStart: 3000 });
    } else {
      this._explosionBurst({ duration: 0.65, subStart: 118, subEnd: 26, intensity: 0.92, filterStart: 2600 });
    }
  }

  playPlayerDeath() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    this._explosionBurst({ delay: 0.0, duration: 0.48, subStart: 150, subEnd: 42, intensity: 0.75, filterStart: 3200 });

    const whine = this.ctx.createOscillator();
    const wFlt = this.ctx.createBiquadFilter();
    const wGain = this.ctx.createGain();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(165, now + 0.04);
    whine.frequency.exponentialRampToValueAtTime(640, now + 0.54);
    wFlt.type = 'bandpass';
    wFlt.frequency.setValueAtTime(520, now + 0.04);
    wFlt.frequency.exponentialRampToValueAtTime(2200, now + 0.54);
    wFlt.Q.value = 3.2;
    wGain.gain.setValueAtTime(0.001, now + 0.04);
    wGain.gain.linearRampToValueAtTime(0.24, now + 0.46);
    wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    whine.connect(wFlt);
    wFlt.connect(wGain);
    this._connectOut(wGain, true);
    this._trackVoice(whine, [wFlt, wGain]);
    whine.start(now + 0.04);
    whine.stop(now + 0.6);

    this._explosionBurst({ delay: 0.55, duration: 1.7, subStart: 102, subEnd: 19, intensity: 1.25, filterStart: 3200 });
    this._explosionBurst({ delay: 1.05, duration: 0.85, subStart: 76, subEnd: 22, intensity: 0.58, filterStart: 1500 });
  }

  playPowerUp() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      g.gain.setValueAtTime(0.0001, now + i * 0.055);
      g.gain.linearRampToValueAtTime(0.17, now + i * 0.055 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.2);
      osc.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [g]);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.22);
    });
  }

  playWaveFanfare() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 392.0, t: 0.0, d: 0.16 },
      { f: 523.25, t: 0.13, d: 0.16 },
      { f: 659.25, t: 0.26, d: 0.18 },
      { f: 783.99, t: 0.42, d: 0.4 },
    ];
    notes.forEach((n) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      g.gain.setValueAtTime(0.0001, now + n.t);
      g.gain.linearRampToValueAtTime(0.15, now + n.t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [g]);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.03);
    });
  }

  playBossAlarm() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.38;
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(380, t);
      osc.frequency.linearRampToValueAtTime(210, t + 0.28);
      flt.type = 'lowpass';
      flt.frequency.value = 1100;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(flt);
      flt.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [flt, g]);
      osc.start(t);
      osc.stop(t + 0.32);
    }
  }

  playWarpEntry() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.85);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
    osc.connect(g);
    this._connectOut(g, true);
    this._trackVoice(osc, [g]);
    osc.start(now);
    osc.stop(now + 1.05);

    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(3200, now + 0.85);
    bp.Q.value = 3.0;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.2, now + 0.3);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    n.connect(bp);
    bp.connect(ng);
    this._connectOut(ng, true);
    this._trackVoice(n, [bp, ng]);
    n.start(now);
    n.stop(now + 1.0);
  }

  playWarpOrb() {
    if (!this._canSpawnVoice(false)) return;
    const now = this.ctx.currentTime;
    [880, 1318.5].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      g.gain.setValueAtTime(0.001, now + i * 0.04);
      g.gain.linearRampToValueAtTime(0.15, now + i * 0.04 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + 0.2);
      osc.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [g]);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.22);
    });
  }

  playConvoyAlert() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    [784, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.065);
      g.gain.setValueAtTime(0.001, now + i * 0.065);
      g.gain.linearRampToValueAtTime(0.16, now + i * 0.065 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.22);
      osc.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [g]);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.24);
    });
  }

  playSuperlaserCharge() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 1.65);
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(320, now);
    flt.frequency.exponentialRampToValueAtTime(2400, now + 1.65);
    flt.Q.value = 3.2;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 1.4);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.72);
    osc.connect(flt);
    flt.connect(g);
    this._connectOut(g, true);
    this._trackVoice(osc, [flt, g]);
    osc.start(now);
    osc.stop(now + 1.75);
  }

  playSuperlaserFire() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    // Deep bass beam hum
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(64, now + 1.15);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.28, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    sub.connect(sg);
    this._connectOut(sg, false);
    this._trackVoice(sub, [sg]);
    sub.start(now);
    sub.stop(now + 1.24);

    // Searing plasma beam hiss
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + 1.15);
    bp.Q.value = 1.8;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.24, now + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.18);
    n.connect(bp);
    bp.connect(ng);
    this._connectOut(ng, true);
    this._trackVoice(n, [bp, ng]);
    n.start(now);
    n.stop(now + 1.22);
  }

  playMedalUnlock() {
    if (!this._canSpawnVoice(true)) return;
    const now = this.ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.075);
      g.gain.setValueAtTime(0.001, now + i * 0.075);
      g.gain.linearRampToValueAtTime(0.18, now + i * 0.075 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.075 + 0.36);
      osc.connect(g);
      this._connectOut(g, true);
      this._trackVoice(osc, [g]);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.38);
    });
  }
}

export const sound = new SoundEngine();
