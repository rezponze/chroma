class SoundService {
  private ctx: AudioContext | null = null;
  public soundEnabled: boolean = true;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playChime() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.22);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch {}
  }

  playPop() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {}
  }

  /**
   * Magical sparkling harp/celesta arpeggio when a Stage 1 secret-shape plate is completed
   */
  playPlateMagic() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      // Pentatonic major9 sparkle: C5, E5, G5, B5, D6, G6
      const sparkleNotes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
      sparkleNotes.forEach((freq, i) => {
        const start = (this.ctx?.currentTime || 0) + i * 0.055;
        const oscMain = this.ctx!.createOscillator();
        const oscShimmer = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        oscMain.type = 'triangle';
        oscMain.frequency.setValueAtTime(freq, start);

        // High octave harmonic for fairy-dust bell shimmer
        oscShimmer.type = 'sine';
        oscShimmer.frequency.setValueAtTime(freq * 2, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.38);

        oscMain.connect(gain);
        oscShimmer.connect(gain);
        gain.connect(this.ctx!.destination);

        oscMain.start(start);
        oscShimmer.start(start);
        oscMain.stop(start + 0.4);
        oscShimmer.stop(start + 0.4);
      });
    } catch {}
  }

  /**
   * Enchanting wand & stardust cascade when a Stage 2 coloring drawing is completed
   */
  playDrawingMagic() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      // Ascending Lydian magical cascade: C5, E5, G5, B5, D6, F#6, G6, C7
      const cascade = [523.25, 659.25, 783.99, 987.77, 1174.66, 1479.98, 1567.98, 2093.0];
      cascade.forEach((freq, i) => {
        const start = (this.ctx?.currentTime || 0) + i * 0.065;
        const osc1 = this.ctx!.createOscillator();
        const osc2 = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, start);

        // Slightly detuned triangle for warm magical chorus
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 1.003, start);

        const duration = i === cascade.length - 1 ? 0.7 : 0.42;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx!.destination);

        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + duration + 0.02);
        osc2.stop(start + duration + 0.02);
      });
    } catch {}
  }

  playFanfare() {
    if (!this.soundEnabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, i) => {
        const now = (this.ctx?.currentTime || 0) + i * 0.09;
        const osc = this.ctx!.createOscillator();
        const shimmer = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        shimmer.type = 'sine';
        shimmer.frequency.setValueAtTime(freq * 1.5, now);

        gain.gain.setValueAtTime(0.005, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.5);

        osc.connect(gain);
        shimmer.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now);
        shimmer.start(now);
        osc.stop(now + 0.52);
        shimmer.stop(now + 0.52);
      });
    } catch {}
  }
}

export const sound = new SoundService();
