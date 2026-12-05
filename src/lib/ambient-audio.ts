type SfxKind = "open" | "zoom-in" | "zoom-out" | "reset" | "success";

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientEl: HTMLAudioElement | null = null;
  private enabled = false;
  private lastZoomAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureAmbientElement(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.ambientEl) {
      const audio = new Audio("/ambient.mp3");
      audio.loop = true;
      audio.volume = 0.35;
      audio.preload = "none";
      this.ambientEl = audio;
    }
    return this.ambientEl;
  }

  setEnabled(next: boolean) {
    this.enabled = next;
    const audio = this.ensureAmbientElement();
    if (next) {
      this.ensureContext();
      if (audio) {
        void audio.play().catch(() => {});
      }
    } else if (audio) {
      audio.pause();
    }
  }

  play(kind: SfxKind) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const nowMs = performance.now();
    if (kind === "zoom-in" || kind === "zoom-out") {
      if (nowMs - this.lastZoomAt < 200) return;
      this.lastZoomAt = nowMs;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain);

    if (kind === "open") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (kind === "zoom-in" || kind === "zoom-out") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(kind === "zoom-in" ? 320 : 240, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === "reset") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(170, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (kind === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
