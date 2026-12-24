let context;
let master;
let oscillators = [];
let active = false;

function ensureAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error("Web Audio is not supported in this browser.");
  if (!context) {
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = 0.0001;
    master.connect(context.destination);
    const voices = [
      { ratio: 1, level: 0.105, type: "sine" },
      { ratio: 1.5, level: 0.035, type: "sine" },
      { ratio: 2, level: 0.018, type: "triangle" },
    ];
    oscillators = voices.map(({ ratio, level, type }) => {
      const oscillator = context.createOscillator();
      const voiceGain = context.createGain();
      oscillator.type = type;
      voiceGain.gain.value = level;
      oscillator.connect(voiceGain).connect(master);
      oscillator.start();
      return { oscillator, ratio };
    });
  }
  return context;
}

export async function startTone(frequency, volume = 0.16) {
  const audio = ensureAudio();
  if (audio.state === "suspended") await audio.resume();
  oscillators.forEach(({ oscillator, ratio }) => oscillator.frequency.setTargetAtTime(frequency * ratio, audio.currentTime, 0.12));
  master.gain.setTargetAtTime(Math.max(0.0001, Math.min(0.35, volume)), audio.currentTime, 0.3);
  active = true;
}

export function setTone(frequency) {
  if (!context || !active) return;
  oscillators.forEach(({ oscillator, ratio }) => oscillator.frequency.setTargetAtTime(frequency * ratio, context.currentTime, 0.16));
}

export function setVolume(volume) {
  if (!context || !active) return;
  master.gain.setTargetAtTime(Math.max(0.0001, Math.min(0.35, volume)), context.currentTime, 0.1);
}

export function stopTone() {
  if (!context || !active) return;
  master.gain.setTargetAtTime(0.0001, context.currentTime, 0.18);
  active = false;
}
