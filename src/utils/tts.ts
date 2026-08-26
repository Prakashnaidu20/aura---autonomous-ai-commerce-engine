// Utility for Text-to-Speech (TTS) voice feedback in AURA

export interface TTSState {
  isSpeaking: boolean;
  lastSpokenText: string | null;
  isEnabled: boolean;
}

class TTSService {
  private isSpeaking = false;
  private isEnabled = true;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private listeners: ((state: { isSpeaking: boolean; text: string | null; isEnabled: boolean }) => void)[] = [];
  private lastSpokenText: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('aura_tts_enabled');
      if (stored !== null) {
        this.isEnabled = stored === 'true';
      }
    }
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public getIsEnabled(): boolean {
    return this.isEnabled;
  }

  public setIsEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('aura_tts_enabled', String(enabled));
    }
    if (!enabled) {
      this.stop();
    }
    this.notify();
  }

  public toggleEnabled(): boolean {
    this.setIsEnabled(!this.isEnabled);
    return this.isEnabled;
  }

  public subscribe(cb: (state: { isSpeaking: boolean; text: string | null; isEnabled: boolean }) => void) {
    this.listeners.push(cb);
    cb({ isSpeaking: this.isSpeaking, text: this.lastSpokenText, isEnabled: this.isEnabled });
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((l) =>
      l({
        isSpeaking: this.isSpeaking,
        text: this.lastSpokenText,
        isEnabled: this.isEnabled,
      })
    );
  }

  /**
   * Formats shopping query for natural speech (e.g. ₹80,000 -> 80,000 rupees)
   */
  public formatForSpeech(query: string): string {
    let clean = query
      .replace(/₹\s*([0-9,]+)/g, '$1 rupees')
      .replace(/rs\.?\s*([0-9,]+)/gi, '$1 rupees')
      .replace(/inr\s*([0-9,]+)/gi, '$1 rupees')
      .replace(/[^\w\s.,!?-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return clean;
  }

  /**
   * Generates a conversational confirmation phrase for shopping search queries
   */
  public generateSearchConfirmation(query: string): string {
    const cleanQuery = this.formatForSpeech(query);
    if (!cleanQuery) return 'Understood. Searching the product catalog for you now.';

    // Concise, confident confirmation
    return `Got it. Searching catalog for: ${cleanQuery}`;
  }

  /**
   * Speaks the given confirmation text using Web Speech API
   */
  public speak(text: string, onEnd?: () => void): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isEnabled || !this.isSupported()) {
        this.lastSpokenText = text;
        this.notify();
        setTimeout(() => {
          this.lastSpokenText = null;
          this.notify();
          onEnd?.();
          resolve();
        }, 3000);
        return;
      }

      this.stop();

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05; // natural slightly brisk pace
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        // Select the best available English voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(
          (v) =>
            (v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Neural') || v.name.includes('Samantha') || v.name.includes('Karen') || v.name.includes('Daniel')))
        ) || voices.find((v) => v.lang.startsWith('en'));

        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.onstart = () => {
          this.isSpeaking = true;
          this.lastSpokenText = text;
          this.notify();
        };

        utterance.onend = () => {
          this.isSpeaking = false;
          this.currentUtterance = null;
          this.notify();
          onEnd?.();
          resolve();
        };

        utterance.onerror = (e) => {
          console.warn('TTS playback error:', e);
          this.isSpeaking = false;
          this.currentUtterance = null;
          this.notify();
          onEnd?.();
          resolve();
        };

        this.currentUtterance = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('SpeechSynthesis invocation failed:', err);
        this.isSpeaking = false;
        this.notify();
        onEnd?.();
        resolve();
      }
    });
  }

  public stop() {
    if (this.isSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    this.isSpeaking = false;
    this.currentUtterance = null;
    this.notify();
  }
}

export const ttsService = new TTSService();
