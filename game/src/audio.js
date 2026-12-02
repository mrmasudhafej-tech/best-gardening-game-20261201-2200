// Sunpetal Hollow — tiny WebAudio sounds, generated on the spot.
// No audio files are loaded; every chirp is an oscillator, so the
// game stays a handful of static files with no network request.

let audioContext = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (audioContext) return audioContext;
  const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioCtx) return null;
  audioContext = new AudioCtx();
  return audioContext;
}

function tone(frequency, durationMs, type = "sine", volume = 0.08, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const start = ctx.currentTime + when;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationMs / 1000);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + durationMs / 1000);
}

export function playSound(name) {
  if (name === "plant") tone(520, 120, "triangle", 0.09);
  else if (name === "water") {
    tone(880, 90, "sine", 0.05);
    tone(660, 140, "sine", 0.05, 0.07);
    tone(520, 160, "sine", 0.05, 0.14);
  } else if (name === "harvest") {
    tone(660, 100, "triangle", 0.09);
    tone(880, 140, "triangle", 0.09, 0.09);
  } else if (name === "sell") {
    tone(740, 90, "square", 0.05);
    tone(980, 120, "square", 0.05, 0.08);
  } else if (name === "day") {
    tone(392, 120, "sine", 0.07);
    tone(523, 160, "sine", 0.07, 0.1);
  } else if (name === "deny") tone(180, 130, "sawtooth", 0.04);
  else if (name === "click") tone(700, 60, "sine", 0.05);
}
