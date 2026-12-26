import type { AudioEvent } from '../game/types';

class HorrorSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private ambientRunning = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.82;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.5);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.82,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public startAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.ambientRunning) return;

    const now = ctx.currentTime;
    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.0001, now);
    ambGain.gain.linearRampToValueAtTime(0.16, now + 1.2);

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.setValueAtTime(220, now);
    lowFilter.Q.value = 1.4;

    lowFilter.connect(ambGain);
    ambGain.connect(this.masterGain);

    // 1. Deep dorm night air / brownian rumble
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    noiseSrc.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 115;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.65;

    noiseSrc.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(lowFilter);
    noiseSrc.start(now);

    // 2. Subtle eerie 54Hz + 108Hz dormitory hallway fluorescent hum
    const humOsc1 = ctx.createOscillator();
    humOsc1.type = 'sine';
    humOsc1.frequency.value = 54;
    const humGain1 = ctx.createGain();
    humGain1.gain.value = 0.14;
    humOsc1.connect(humGain1);
    humGain1.connect(lowFilter);
    humOsc1.start(now);

    const humOsc2 = ctx.createOscillator();
    humOsc2.type = 'triangle';
    humOsc2.frequency.value = 108.5;
    const humGain2 = ctx.createGain();
    humGain2.gain.value = 0.045;
    humOsc2.connect(humGain2);
    humGain2.connect(lowFilter);
    humOsc2.start(now);

    this.ambientGain = ambGain;
    this.ambientFilter = lowFilter;
    this.ambientNodes = [noiseSrc, humOsc1, humOsc2];
    this.ambientRunning = true;
  }

  public setBlanketMuffle(muffled: boolean): void {
    if (!this.ctx || !this.ambientFilter) return;
    this.ambientFilter.frequency.setTargetAtTime(
      muffled ? 95 : 220,
      this.ctx.currentTime,
      0.12
    );
  }

  public stopAmbient(): void {
    if (!this.ambientRunning) return;
    const ctx = this.ctx;
    if (ctx && this.ambientGain) {
      try {
        this.ambientGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1);
      } catch {
        // ignore
      }
    }
    const nodes = this.ambientNodes;
    setTimeout(() => {
      for (const n of nodes) {
        try {
          if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
            (n as OscillatorNode).stop();
          }
          n.disconnect();
        } catch {
          // ignore
        }
      }
    }, 220);
    this.ambientNodes = [];
    this.ambientGain = null;
    this.ambientFilter = null;
    this.ambientRunning = false;
  }

  public playEvents(events: AudioEvent[]): void {
    for (const ev of events) {
      this.play(ev);
    }
  }

  public play(event: AudioEvent): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const intensity = event.intensity ?? 1;

    switch (event.type) {
      case 'flash':
        this.playFlash(ctx);
        break;
      case 'flash_repel':
        this.playRepelRecoil(ctx);
        break;
      case 'flash_ineffective':
        this.playFlashIneffective(ctx);
        break;
      case 'cam_open':
        this.playCamStatic(ctx, 0.24, 1500);
        break;
      case 'cam_close':
        this.playCamStatic(ctx, 0.14, 900);
        break;
      case 'cam_switch':
        this.playCamStatic(ctx, 0.18, 2100);
        break;
      case 'cam_flicker':
        this.playCamStatic(ctx, 0.3, 1850);
        break;
      case 'battery_dead':
        this.playBatteryDead(ctx);
        break;
      case 'footstep_heavy':
        this.playFootstep(ctx, intensity, false);
        break;
      case 'footstep_sprint':
        this.playFootstep(ctx, intensity, true);
        break;
      case 'vent_clank':
        this.playVentClank(ctx, intensity);
        break;
      case 'vent_enter':
        this.playVentEnter(ctx);
        break;
      case 'afsin_depart':
        this.playDepart(ctx);
        break;
      case 'blanket_pull':
        this.playBlanketRustle(ctx, true);
        break;
      case 'blanket_release':
        this.playBlanketRustle(ctx, false);
        break;
      case 'heartbeat':
        this.playHeartbeat(ctx, intensity);
        break;
      case 'jumpscare':
        this.playJumpscare(ctx);
        break;
      case 'victory':
        this.playVictoryChime(ctx);
        break;
    }
  }

  private playFlash(ctx: AudioContext): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Crisp transient pop
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, now);
    bp.Q.value = 0.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.6, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.16);

    // Subtle camera flash capacitor recharge whine
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(4200, now + 0.85);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, now + 0.08);
    og.gain.linearRampToValueAtTime(0.035, now + 0.2);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(now + 0.08);
    osc.stop(now + 0.92);
  }

  private playRepelRecoil(ctx: AudioContext): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime + 0.04;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.34);

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(520, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  private playFlashIneffective(ctx: AudioContext): void {
    if (!this.masterGain) return;
    const now = ctx.currentTime + 0.06;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(135, now + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  private playCamStatic(
    ctx: AudioContext,
    duration: number,
    centerFreq: number
  ): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(centerFreq, now);
    bp.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 1.2);
    src.stop(now + duration + 0.02);

    // Electronic click
    const click = ctx.createOscillator();
    click.type = 'square';
    click.frequency.setValueAtTime(880, now);
    click.frequency.exponentialRampToValueAtTime(240, now + 0.03);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.11, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    click.connect(cg);
    cg.connect(this.masterGain);
    click.start(now);
    click.stop(now + 0.04);
  }

  private playBatteryDead(ctx: AudioContext): void {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.72);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(800, now);
    lp.frequency.exponentialRampToValueAtTime(120, now + 0.72);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  private playFootstep(
    ctx: AudioContext,
    intensity: number,
    sprint: boolean
  ): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const pitchJitter = 0.92 + Math.random() * 0.16;

    // Floor thud
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const baseFreq = (sprint ? 115 : 88) * pitchJitter;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + (sprint ? 0.11 : 0.17));

    const g = ctx.createGain();
    const vol = Math.min(0.65, (sprint ? 0.44 : 0.34) * intensity);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (sprint ? 0.13 : 0.2));

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);

    // Shoe scuff transient
    const scuff = ctx.createBufferSource();
    scuff.buffer = this.noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = sprint ? 720 : 410;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(vol * 0.45, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    scuff.connect(filt);
    filt.connect(sg);
    sg.connect(this.masterGain);
    scuff.start(now, Math.random());
    scuff.stop(now + 0.09);
  }

  private playVentClank(ctx: AudioContext, intensity: number): void {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    const freqs = [412, 685, 1140];
    const jitter = 0.94 + Math.random() * 0.12;

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(f * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.88 * jitter, now + 0.26);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f * 1.1;
      bp.Q.value = 6;

      const g = ctx.createGain();
      g.gain.setValueAtTime((0.18 / (idx + 1)) * intensity, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.28 + idx * 0.04);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  private playVentEnter(ctx: AudioContext): void {
    this.playVentClank(ctx, 1.25);
    setTimeout(() => {
      if (this.ctx) this.playFootstep(this.ctx, 1.2, false);
    }, 110);
  }

  private playDepart(ctx: AudioContext): void {
    // Ascending metallic ceiling vent climb-up rattle + receding muffled steps
    this.playVentClank(ctx, 0.72);
    const steps = [150, 400, 680];
    const vols = [0.55, 0.32, 0.15];
    steps.forEach((delay, idx) => {
      setTimeout(() => {
        if (this.ctx && !this.muted) {
          if (idx === 0) {
            this.playVentClank(this.ctx, 0.48);
          }
          this.playFootstep(this.ctx, vols[idx], false);
        }
      }, delay);
    });
  }

  private playBlanketRustle(ctx: AudioContext, pullingUp: boolean): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(pullingUp ? 420 : 680, now);
    filt.frequency.linearRampToValueAtTime(pullingUp ? 840 : 320, now + 0.22);
    filt.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    src.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random());
    src.stop(now + 0.28);
  }

  private playHeartbeat(ctx: AudioContext, intensity: number): void {
    if (!this.masterGain) return;
    const now = ctx.currentTime;

    const beat = (offset: number, peakFreq: number, vol: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(peakFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(30, now + offset + 0.14);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(vol * intensity, now + offset + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    };

    beat(0, 62, 0.42);
    beat(0.18, 52, 0.28);
  }

  private playJumpscare(ctx: AudioContext): void {
    if (!this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const dur = 1.05;

    // 1. Harsh dissonant metallic shriek cluster
    const shriekFreqs = [310, 443, 622, 877];
    shriekFreqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.18, now + 0.15);
      osc.frequency.linearRampToValueAtTime(f * 0.72, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.002, now + dur);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    });

    // 2. Piercing scream noise burst
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.Q.value = 0.7;

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.7, now);
    ng.gain.exponentialRampToValueAtTime(0.002, now + dur);

    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.masterGain);
    src.start(now);
    src.stop(now + dur + 0.03);

    // 3. Sub-bass slam
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(120, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.55);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.75, now);
    sg.gain.exponentialRampToValueAtTime(0.002, now + 0.6);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.65);
  }

  private playVictoryChime(ctx: AudioContext): void {
    if (!this.masterGain) return;
    const now = ctx.currentTime;
    // Dormitory 06:00 morning bell chime (E5 -> C5 -> D5 -> G4 -> C5)
    const notes = [
      { f: 659.25, t: 0, d: 0.55 },
      { f: 523.25, t: 0.45, d: 0.55 },
      { f: 587.33, t: 0.9, d: 0.55 },
      { f: 392.0, t: 1.35, d: 0.85 },
      { f: 523.25, t: 2.05, d: 1.1 },
    ];

    notes.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + t);
      g.gain.linearRampToValueAtTime(0.24, now + t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + t + d);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + t);
      osc.stop(now + t + d + 0.05);
    });
  }
}

export const soundEngine = new HorrorSoundEngine();
