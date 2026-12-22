// Triple-layer holiday sound engine:
// 1. Primary MP3 (`./audio/santa-tell-me.mp3` or VITE_AUDIO_URL) with smooth fade-in
// 2. Official YouTube IFrame API player ("Santa Tell Me - Ariana Grande", videoId: nlR0MkrRklg)
// 3. Built-in Web Audio polyphonic celesta/bell holiday melody & interactive sound effects (SFX)

export type MusicSourceMode = 'mp3' | 'youtube' | 'chime';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (vol: number) => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onError?: () => void;
            onStateChange?: (e: { data: number; target: YTPlayer }) => void;
          };
        }
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const SANTA_TELL_ME_YT_ID = 'nlR0MkrRklg';

class HolidaySoundEngine {
  private ctx: AudioContext | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private chimeTimer: number | null = null;
  private chimeStep = 0;
  private loadingMp3 = false;

  public mode: MusicSourceMode = 'mp3';
  public isPlaying = false;
  public volume = 0.55;
  public sfxEnabled = true;
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public async startHolidayMusic(): Promise<void> {
    this.ensureContext();
    if (this.loadingMp3) return;
    if (this.isPlaying && this.mode === 'mp3' && this.htmlAudio) {
      if (this.htmlAudio.paused) {
        this.htmlAudio.play().catch(() => {});
      }
      return;
    }

    const audioUrl = (import.meta.env.VITE_AUDIO_URL as string | undefined)?.trim() || '/audio/santa-tell-me.mp3';

    // Try primary local MP3 first (supports immediate playback via canplay)
    this.loadingMp3 = true;
    this.mode = 'mp3';
    this.isPlaying = true;
    const mp3Ok = await this.tryPlayMp3(audioUrl);
    this.loadingMp3 = false;
    if (mp3Ok) {
      this.mode = 'mp3';
      this.isPlaying = true;
      this.notify();
      return;
    }

    // Fallback to YouTube Official "Santa Tell Me - Ariana Grande" + subtle start chime
    const ytOk = await this.tryStartYouTube();
    if (ytOk) {
      this.mode = 'youtube';
      this.isPlaying = true;
      this.notify();
      return;
    }

    // Final guaranteed offline fallback: Polyphonic Festive Celesta Melody
    this.startCelestaLoop();
    this.mode = 'chime';
    this.isPlaying = true;
    this.notify();
  }

  private tryPlayMp3(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        if (this.htmlAudio) {
          this.htmlAudio.pause();
        }
        const audio = new Audio();
        audio.src = url;
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0.02;
        let settled = false;

        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };

        const timeout = window.setTimeout(() => finish(false), 5000);

        const tryStartPlayback = () => {
          window.clearTimeout(timeout);
          audio
            .play()
            .then(() => {
              this.htmlAudio = audio;
              this.fadeInHtmlAudio(audio, this.volume);
              finish(true);
            })
            .catch(() => finish(false));
        };

        audio.addEventListener('canplay', tryStartPlayback, { once: true });

        audio.addEventListener(
          'error',
          () => {
            window.clearTimeout(timeout);
            finish(false);
          },
          { once: true }
        );

        audio.load();
      } catch {
        resolve(false);
      }
    });
  }

  private fadeInHtmlAudio(audio: HTMLAudioElement, targetVolume: number): void {
    let current = 0.02;
    const step = targetVolume / 20;
    const id = window.setInterval(() => {
      if (!this.isPlaying || this.mode !== 'mp3') {
        window.clearInterval(id);
        return;
      }
      current = Math.min(targetVolume, current + step);
      audio.volume = current;
      if (current >= targetVolume) {
        window.clearInterval(id);
      }
    }, 100);
  }

  private tryStartYouTube(): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !navigator.onLine) {
        resolve(false);
        return;
      }

      if (this.ytPlayer && this.ytReady) {
        try {
          this.ytPlayer.unMute();
          this.ytPlayer.setVolume(Math.round(this.volume * 100));
          this.ytPlayer.playVideo();
          resolve(true);
          return;
        } catch {
          // Recreate below
        }
      }

      let container = document.getElementById('yt-santa-tell-me-host');
      if (!container) {
        container = document.createElement('div');
        container.id = 'yt-santa-tell-me-host';
        container.style.position = 'fixed';
        container.style.width = '1px';
        container.style.height = '1px';
        container.style.bottom = '0';
        container.style.right = '0';
        container.style.opacity = '0.01';
        container.style.pointerEvents = 'none';
        container.style.zIndex = '-1';
        const inner = document.createElement('div');
        inner.id = 'yt-santa-player';
        container.appendChild(inner);
        document.body.appendChild(container);
      }

      let settled = false;
      const settle = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      const timeout = window.setTimeout(() => settle(false), 4200);

      const mountPlayer = () => {
        if (!window.YT || !window.YT.Player) {
          settle(false);
          return;
        }
        try {
          this.ytPlayer = new window.YT.Player('yt-santa-player', {
            height: '60',
            width: '60',
            videoId: SANTA_TELL_ME_YT_ID,
            playerVars: {
              autoplay: 1,
              controls: 0,
              loop: 1,
              playlist: SANTA_TELL_ME_YT_ID,
              playsinline: 1,
              rel: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: (e) => {
                window.clearTimeout(timeout);
                this.ytReady = true;
                try {
                  e.target.unMute();
                  e.target.setVolume(Math.round(this.volume * 100));
                  e.target.playVideo();
                  settle(true);
                } catch {
                  settle(false);
                }
              },
              onError: () => {
                window.clearTimeout(timeout);
                // Automatically switch to built-in celesta melody if YouTube embed is blocked
                this.startCelestaLoop();
                this.mode = 'chime';
                this.isPlaying = true;
                this.notify();
                settle(false);
              },
              onStateChange: (e) => {
                // State 0 = ended -> replay
                if (e.data === 0) {
                  e.target.playVideo();
                }
              },
            },
          });
        } catch {
          window.clearTimeout(timeout);
          settle(false);
        }
      };

      if (window.YT && window.YT.Player) {
        mountPlayer();
      } else {
        const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
        const prevCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (prevCallback) prevCallback();
          mountPlayer();
        };
        if (!existing) {
          const tag = document.createElement('script');
          tag.src = 'https://www.youtube.com/iframe_api';
          tag.onerror = () => {
            window.clearTimeout(timeout);
            settle(false);
          };
          document.head.appendChild(tag);
        }
      }
    });
  }

  public async loadCustomMp3File(file: File): Promise<boolean> {
    this.ensureContext();
    this.pauseCurrentOnly();
    const blobUrl = URL.createObjectURL(file);
    const ok = await this.tryPlayMp3(blobUrl);
    if (ok) {
      this.mode = 'mp3';
      this.isPlaying = true;
      this.notify();
      return true;
    }
    return false;
  }

  public switchToChimeMode(): void {
    this.pauseCurrentOnly();
    this.mode = 'chime';
    this.isPlaying = true;
    this.startCelestaLoop();
    this.notify();
  }

  private pauseCurrentOnly(): void {
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
    }
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
  }

  public togglePlay(): void {
    if (this.isPlaying) {
      this.pauseCurrentOnly();
      this.isPlaying = false;
      this.notify();
    } else {
      this.ensureContext();
      if (this.mode === 'mp3' && this.htmlAudio) {
        this.htmlAudio.play().catch(() => {});
        this.isPlaying = true;
      } else if (this.mode === 'youtube' && this.ytPlayer && this.ytReady) {
        this.ytPlayer.playVideo();
        this.isPlaying = true;
      } else if (this.mode === 'chime') {
        this.startCelestaLoop();
        this.isPlaying = true;
      } else {
        this.startHolidayMusic();
        return;
      }
      this.notify();
    }
  }

  public setVolume(val: number): void {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.volume;
    }
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.setVolume(Math.round(this.volume * 100));
      } catch {
        // ignore
      }
    }
    this.notify();
  }

  // Built-in festive music-box / celesta holiday progression (G major / E minor festive motif)
  private startCelestaLoop(): void {
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
    }
    // Uplifting holiday pop-bell motif inspired by upbeat Christmas bells
    const notes = [
      587.33, 659.25, 739.99, 783.99, 783.99, 880.0, 783.99, 739.99,
      659.25, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 587.33,
      659.25, 739.99, 783.99, 987.77, 880.0, 783.99, 739.99, 659.25,
      587.33, 739.99, 783.99, 0,
    ];

    this.chimeStep = 0;
    this.chimeTimer = window.setInterval(() => {
      if (!this.isPlaying || this.mode !== 'chime') return;
      const freq = notes[this.chimeStep % notes.length];
      this.chimeStep++;
      if (freq > 0) {
        this.playBellNote(freq, 0.52, this.volume * 0.18);
        if (this.chimeStep % 4 === 1) {
          this.playBellNote(freq * 0.5, 0.85, this.volume * 0.09);
        }
      }
    }, 340);
  }

  private playBellNote(freq: number, duration: number, gainPeak: number): void {
    const ctx = this.ensureContext();
    if (!ctx || gainPeak <= 0.001) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.22, now);

    osc1.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  // ==================== INTERACTIVE FESTIVE SFX ====================
  public playBlizzardSweepSfx(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 1.45;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    // Smooth pink-ish arctic wind noise
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.6, now);
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1050, now + 0.52);
    filter.frequency.exponentialRampToValueAtTime(340, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.05);

    // Subtle crystalline frost chimes riding the winter wind
    const windChimes = [1046.5, 1318.5, 1567.98, 2093.0];
    windChimes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playBellNote(f, 0.55, 0.065);
      }, 160 + idx * 95);
    });
  }

  public playGiftUnwrapSfx(): void {
    if (!this.sfxEnabled) return;
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    arpeggio.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playBellNote(f, 0.65, 0.14);
      }, idx * 70);
    });
  }

  public playWishLaunchSfx(): void {
    if (!this.sfxEnabled) return;
    const sparkle = [659.25, 783.99, 987.77, 1174.66, 1567.98];
    sparkle.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playBellNote(f, 0.55, 0.13);
      }, idx * 65);
    });
  }

  public playOrnamentSelectSfx(): void {
    if (!this.sfxEnabled) return;
    this.playBellNote(1046.5, 0.35, 0.09);
    window.setTimeout(() => this.playBellNote(1318.5, 0.4, 0.07), 55);
  }

  public playHeartSfx(): void {
    if (!this.sfxEnabled) return;
    this.playBellNote(880, 0.25, 0.08);
    window.setTimeout(() => this.playBellNote(1174.66, 0.32, 0.09), 50);
  }
}

export const soundEngine = new HolidaySoundEngine();
