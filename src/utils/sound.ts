class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public speak(text: string) {
    if (this.muted) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Clear queued speech
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Find a female voice to match our beautiful dealer
        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find(v => 
          v.name.toLowerCase().includes('female') || 
          v.name.toLowerCase().includes('samantha') || 
          v.name.toLowerCase().includes('zira') || 
          v.name.toLowerCase().includes('google uk english female') ||
          v.name.toLowerCase().includes('google us english') ||
          v.name.toLowerCase().includes('hazel')
        );
        
        if (femaleVoice) {
          utterance.voice = femaleVoice;
        }
        
        utterance.rate = 1.05; // Lively, professional dealer pace
        utterance.pitch = 1.15; // Pleasant high-fidelity feminine pitch
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Speech synthesis failed:', e);
    }
  }

  public isMuted() {
    return this.muted;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, gainStart: number, delay = 0) {
    this.init();
    if (!this.ctx || this.muted) return;

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);

      gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime + delay);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + duration);
    } catch (e) {
      console.warn('Sound error:', e);
    }
  }

  public playTick() {
    // A nice short high-frequency wooden block / click
    this.playTone(1800, 'sine', 0.05, 0.2);
  }

  public playChip() {
    // Combined high-pitch click sound for realistic plastic chip clinking
    this.playTone(3200, 'sine', 0.08, 0.25);
    this.playTone(2400, 'sine', 0.06, 0.15, 0.01);
  }

  public playCardDeal() {
    // Soft noise-like sound for card sweeping
    this.init();
    if (!this.ctx || this.muted) return;
    try {
      const bufferSize = this.ctx.sampleRate * 0.15; // 150ms
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, this.ctx.currentTime);
      filter.Q.setValueAtTime(3, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    } catch (e) {
      // Fallback
      this.playTone(300, 'triangle', 0.1, 0.1);
    }
  }

  public playCardFlip() {
    // Higher snap sound followed by soft friction
    this.playTone(800, 'sine', 0.04, 0.15);
    this.playTone(400, 'triangle', 0.08, 0.1, 0.02);
  }

  public playBell() {
    // Deep casino bell sound
    this.playTone(587.33, 'sine', 0.8, 0.3); // D5
    this.playTone(880, 'sine', 0.6, 0.15, 0.02); // A5
  }

  public playStartBetting() {
    // Fun ascending double chime
    this.playTone(523.25, 'sine', 0.3, 0.2); // C5
    this.playTone(659.25, 'sine', 0.4, 0.2, 0.12); // E5
  }

  public playWin() {
    // Grand happy major chord
    const now = 0;
    this.playTone(523.25, 'triangle', 0.4, 0.2, now); // C5
    this.playTone(659.25, 'triangle', 0.4, 0.2, now + 0.08); // E5
    this.playTone(783.99, 'triangle', 0.4, 0.2, now + 0.16); // G5
    this.playTone(1046.50, 'triangle', 0.6, 0.25, now + 0.24); // C6
  }

  public playDragonRoar() {
    this.init();
    if (!this.ctx || this.muted) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 1.8;

      // 1. Noise source for breath/flame hiss
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      // Lowpass filter for the rumbling noise
      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(350, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(100, now + duration);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      // 2. Low Frequency Oscillators for deep chest vibration
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(90, now);
      osc1.frequency.exponentialRampToValueAtTime(45, now + duration);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(135, now);
      osc2.frequency.exponentialRampToValueAtTime(55, now + duration);

      // LFO for growl vibration effect (tremolo)
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 14; // 14 Hz rumbling modulation
      lfoGain.gain.value = 0.6; // moderate tremolo depth

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.45, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // Connect LFO to modulate the main oscGain
      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);

      // Filter for oscillators to keep it thick and dark
      const oscFilter = this.ctx.createBiquadFilter();
      oscFilter.type = 'lowpass';
      oscFilter.frequency.setValueAtTime(400, now);
      oscFilter.frequency.exponentialRampToValueAtTime(120, now + duration);

      // Master Gain
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.65, now);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // Connections
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);

      osc1.connect(oscFilter);
      osc2.connect(oscFilter);
      oscFilter.connect(oscGain);
      oscGain.connect(masterGain);

      masterGain.connect(this.ctx.destination);

      // Start all
      noise.start(now);
      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      // Stop all
      noise.stop(now + duration);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
      lfo.stop(now + duration);
    } catch (e) {
      console.warn('Dragon roar synth error:', e);
      this.playTone(80, 'sawtooth', 1.5, 0.4);
    }
  }

  public playTigerRoar() {
    this.init();
    if (!this.ctx || this.muted) return;

    try {
      const now = this.ctx.currentTime;
      const duration = 1.4;

      // 1. Noise source for high pitch breath raspiness
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(600, now);
      noiseFilter.Q.setValueAtTime(2, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(250, now + duration);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.25, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      // 2. High frequency modulated sawtooth wave for aggressive animal sound
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(110, now);
      osc1.frequency.exponentialRampToValueAtTime(65, now + duration);

      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(112, now); // slightly detuned for chorus thickness
      osc2.frequency.exponentialRampToValueAtTime(66, now + duration);

      // Fast growling LFO
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 28; // 28 Hz rapid roar growl
      lfoGain.gain.value = 0.8; // Heavy tremolo depth

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.55, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);

      const oscFilter = this.ctx.createBiquadFilter();
      oscFilter.type = 'lowpass';
      oscFilter.frequency.setValueAtTime(500, now);
      oscFilter.frequency.exponentialRampToValueAtTime(150, now + duration);

      // Master Gain
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.7, now);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      // Connections
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);

      osc1.connect(oscFilter);
      osc2.connect(oscFilter);
      oscFilter.connect(oscGain);
      oscGain.connect(masterGain);

      masterGain.connect(this.ctx.destination);

      // Start all
      noise.start(now);
      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      // Stop all
      noise.stop(now + duration);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
      lfo.stop(now + duration);
    } catch (e) {
      console.warn('Tiger roar synth error:', e);
      this.playTone(100, 'sawtooth', 1.0, 0.4);
    }
  }

  public playLoss() {
    // Sad descending minor chord
    const now = 0;
    this.playTone(392.00, 'sine', 0.4, 0.2, now); // G4
    this.playTone(349.23, 'sine', 0.4, 0.2, now + 0.1); // F4
    this.playTone(311.13, 'sine', 0.5, 0.2, now + 0.2); // Eb4
    this.playTone(261.63, 'sine', 0.7, 0.2, now + 0.3); // C4
  }
}

export const soundManager = new SoundManager();
