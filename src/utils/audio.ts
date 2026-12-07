import { AudioSettings } from '../types/app';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicInterval: number | null = null;
  private musicStep = 0;
  private settings: AudioSettings = {
    soundEnabled: true,
    musicEnabled: true,
    volume: 0.75,
    speechRate: 0.92,
  };

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings) {
    const musicChanged = next.musicEnabled !== this.settings.musicEnabled;
    const soundTurnedOff = !next.soundEnabled && this.settings.soundEnabled;
    this.settings = next;

    if (soundTurnedOff || !next.soundEnabled) {
      this.stopSpeech();
      this.stopMusic();
      return;
    }

    if (musicChanged) {
      if (next.musicEnabled) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    }
  }

  public playTone(
    freq: number,
    duration = 0.14,
    type: OscillatorType = 'sine',
    gainLevel = 0.12,
    delay = 0
  ) {
    if (!this.settings.soundEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      const peak = Math.max(0.001, gainLevel * this.settings.volume);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  }

  public playClick() {
    this.playTone(587.33, 0.08, 'triangle', 0.09);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.15, 0.09);
    this.playTone(783.99, 0.24, 'sine', 0.16, 0.18);
  }

  public playWrong() {
    this.playTone(310, 0.16, 'sine', 0.12, 0);
    this.playTone(255, 0.22, 'sine', 0.1, 0.12);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.16, idx * 0.11);
    });
  }

  public startMusic() {
    if (!this.settings.soundEnabled || !this.settings.musicEnabled) return;
    if (this.musicInterval !== null || typeof window === 'undefined') return;

    // Gentle cheerful pentatonic melody (C major pentatonic)
    const melody = [523.25, 659.25, 587.33, 783.99, 659.25, 523.25, 440.0, 587.33];
    this.musicInterval = window.setInterval(() => {
      if (!this.settings.soundEnabled || !this.settings.musicEnabled) return;
      const freq = melody[this.musicStep % melody.length];
      this.playTone(freq, 0.38, 'sine', 0.032, 0);
      this.musicStep += 1;
    }, 620);
  }

  public stopMusic() {
    if (this.musicInterval !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public speak(text: string, onEnd?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    if (!this.settings.soundEnabled || !text.trim()) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const idVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
      voices.find((v) => v.lang.toLowerCase().includes('id'));
    if (idVoice) {
      utterance.voice = idVoice;
    }
    utterance.lang = 'id-ID';
    utterance.rate = this.settings.speechRate;
    utterance.pitch = 1.06;
    utterance.volume = Math.min(1, Math.max(0, this.settings.volume));
    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };
    window.speechSynthesis.speak(utterance);
  }

  public pauseSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
  }

  public resumeSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioEngine = new AudioEngine();
