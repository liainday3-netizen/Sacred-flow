let context;
let master;
let oscillator;
let subOscillator;
let gain;
let subGain;
let active = false;

function ensureAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error("Web Audio is not supported in this browser.");
  if (!context) {
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = 0.0001;
    master.connect(context.destination);
    oscillator = context.createOscillator();
    oscillator.type = "sine";
    gain = context.createGain();
    gain.gain.value = 0.16;
    oscillator.connect(gain).connect(master);
    oscillator.start();
    subOscillator = context.createOscillator();
    subOscillator.type = "sine";
    subGain = context.createGain();
    subGain.gain.value = 0.045;
    subOscillator.connect(subGain).connect(master);
    subOscillator.start();
  }
  return context;
}

export async function startTone(frequency, volume = 0.22) {
  const audio = ensureAudio();
  if (audio.state === "suspended") await audio.resume();
  oscillator.frequency.setTargetAtTime(frequency, audio.currentTime, 0.08);
  subOscillator.frequency.setTargetAtTime(Math.max(30, frequency / 2), audio.currentTime, 0.08);
  master.gain.setTargetAtTime(Math.max(0.0001, Math.min(0.45, volume)), audio.currentTime, 0.2);
  active = true;
}

export function setTone(frequency) {
  if (!context || !active) return;
  oscillator.frequency.setTargetAtTime(frequency, context.currentTime, 0.12);
  subOscillator.frequency.setTargetAtTime(Math.max(30, frequency / 2), context.currentTime, 0.12);
}

export function setVolume(volume) {
  if (!context || !active) return;
  master.gain.setTargetAtTime(Math.max(0.0001, Math.min(0.45, volume)), context.currentTime, 0.08);
}

export function stopTone() {
  if (!context || !active) return;
  master.gain.setTargetAtTime(0.0001, context.currentTime, 0.12);
  active = false;
}
