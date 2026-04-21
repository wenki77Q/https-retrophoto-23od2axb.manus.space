/**
 * Audio Generator
 * 
 * Generates retro-style background music using Web Audio API
 * - Ambient background music for the booth
 * - Smooth, loopable melodies
 * - Retro synthesizer sounds
 */

export class AudioGenerator {
  private audioContext: AudioContext;
  private isPlaying = false;
  private oscillators: OscillatorNode[] = [];
  private gainNodes: GainNode[] = [];
  private masterGain: GainNode;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.connect(this.audioContext.destination);
    this.masterGain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
  }

  /**
   * Generate retro ambient background music
   * Plays a loopable 8-bar melody with retro synth sounds
   */
  playAmbientMusic() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // Create a loopable melody
    this.playMelodyLoop();
  }

  private playMelodyLoop() {
    const now = this.audioContext.currentTime;
    const tempo = 1.2; // seconds per beat

    // Define a retro-style melody (frequencies in Hz)
    const melody = [
      { freq: 261.63, duration: 0.5 }, // C4
      { freq: 329.63, duration: 0.5 }, // E4
      { freq: 392.0, duration: 0.5 },  // G4
      { freq: 440.0, duration: 1 },    // A4
      { freq: 392.0, duration: 0.5 },  // G4
      { freq: 329.63, duration: 0.5 }, // E4
      { freq: 293.66, duration: 1 },   // D4
      { freq: 261.63, duration: 1 },   // C4
    ];

    let currentTime = now;
    melody.forEach((note) => {
      this.playNote(note.freq, currentTime, note.duration * tempo, 0.15);
      currentTime += note.duration * tempo;
    });

    // Add bass line
    const bassLine = [
      { freq: 130.81, duration: 2 }, // C3
      { freq: 146.83, duration: 2 }, // D3
      { freq: 130.81, duration: 2 }, // C3
      { freq: 110.0, duration: 2 },  // A2
    ];

    currentTime = now;
    bassLine.forEach((note) => {
      this.playNote(note.freq, currentTime, note.duration * tempo, 0.08, 'sine');
      currentTime += note.duration * tempo;
    });

    // Loop the melody
    const loopDuration = melody.reduce((sum, note) => sum + note.duration * tempo, 0);
    setTimeout(() => {
      if (this.isPlaying) {
        this.playMelodyLoop();
      }
    }, loopDuration * 1000);
  }

  private playNote(
    frequency: number,
    startTime: number,
    duration: number,
    volume: number = 0.2,
    waveType: OscillatorType = 'triangle'
  ) {
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();

    osc.type = waveType;
    osc.frequency.setValueAtTime(frequency, startTime);

    // Add slight frequency modulation for warmth
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.99, startTime + duration * 0.5);
    osc.frequency.exponentialRampToValueAtTime(frequency, startTime + duration);

    // Filter for warmth
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, startTime);
    filter.frequency.exponentialRampToValueAtTime(1500, startTime + duration);

    // Envelope
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + duration * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration);

    this.oscillators.push(osc);
    this.gainNodes.push(gain);
  }

  /**
   * Stop all music
   */
  stopMusic() {
    this.isPlaying = false;
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch (e) {
        // Already stopped
      }
    });
    this.oscillators = [];
    this.gainNodes = [];
  }

  /**
   * Set master volume (0 to 1)
   */
  setVolume(volume: number) {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.masterGain.gain.setValueAtTime(clampedVolume * 0.3, this.audioContext.currentTime);
  }

  /**
   * Get current volume (0 to 1)
   */
  getVolume(): number {
    return this.masterGain.gain.value / 0.3;
  }

  /**
   * Check if music is playing
   */
  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Resume audio context if suspended
   */
  async resumeContext() {
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }
}

// Create singleton instance
let audioGeneratorInstance: AudioGenerator | null = null;

export function getAudioGenerator(): AudioGenerator {
  if (!audioGeneratorInstance) {
    audioGeneratorInstance = new AudioGenerator();
  }
  return audioGeneratorInstance;
}
