/**
 * Tiny synthesized sound effects (Web Audio API) — no audio files, nothing to license or download.
 * Browsers only allow audio after a user gesture, so call `unlockAudio()` from a click handler.
 */
type Ctx = AudioContext;
let ctx: Ctx | null = null;

export function unlockAudio() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* audio unavailable — the game works silently */
  }
}

function tone(freq: number, ms: number, vol = 0.18, type: OscillatorType = "sine", delayMs = 0) {
  if (!ctx) return;
  try {
    const t = ctx.currentTime + delayMs / 1000;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + ms / 1000 + 0.03);
  } catch {
    /* ignore */
  }
}

export const sfx = {
  /** countdown 3-2-1 and the last seconds of a round */
  tick: () => tone(660, 120, 0.16, "triangle"),
  /** round starts */
  go: () => tone(990, 320, 0.2, "triangle"),
  /** a rep was counted */
  rep: () => {
    tone(880, 80, 0.14, "sine");
    tone(1320, 110, 0.14, "sine", 70);
  },
  /** time's up */
  end: () => {
    tone(784, 160, 0.2, "triangle");
    tone(523, 360, 0.2, "triangle", 180);
  },
};

const KEY = "fitness-ai:sound";
export function loadSoundOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
export function saveSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
}
