// Procedural sound, no audio files: dripping water, a low temple drone, and
// small bright sounds for everything the lantern touches. Starts on the
// first key or click, as browsers require; M mutes.

let context = null;
let master = null;
let muted = false;
let dripTimer = 0;

export function ensureAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(context.destination);
  startTempleDrone();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, seconds, type, volume, slideTo) {
  if (!context) return;
  const at = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + seconds);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + seconds + 0.02);
}

function noiseBurst(seconds, volume, lowpass) {
  if (!context) return;
  const at = context.currentTime;
  const frames = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = context.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master);
  source.start(at);
}

function startTempleDrone() {
  // Two detuned low sines breathing against each other: the flooded dark.
  for (const freq of [55, 55.7, 110.4]) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.035;
    lfo.frequency.value = 0.07 + freq / 4000;
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(master);
    osc.start();
    lfo.start();
  }
}

/** Occasional water drips while a run is on screen. Call once per frame. */
export function dripAmbience(dt) {
  if (!context || muted) return;
  dripTimer -= dt;
  if (dripTimer <= 0) {
    dripTimer = 1.6 + Math.random() * 3.4;
    tone(900 + Math.random() * 700, 0.16, 'sine', 0.05, 320);
  }
}

export function playStep(sprinting) {
  noiseBurst(0.05, sprinting ? 0.05 : 0.032, 900);
}

export function playShard() {
  tone(1318, 0.22, 'sine', 0.12);
  setTimeout(() => tone(1975, 0.3, 'sine', 0.1), 70);
}

export function playKey() {
  tone(880, 0.14, 'triangle', 0.14);
  setTimeout(() => tone(1174, 0.22, 'triangle', 0.12), 90);
}

export function playDoor() {
  noiseBurst(0.7, 0.16, 300);
  tone(82, 0.7, 'sawtooth', 0.05, 55);
}

export function playFlask() {
  tone(520, 0.25, 'sine', 0.1, 780);
}

export function playCaught() {
  tone(392, 0.4, 'sawtooth', 0.12, 196);
  noiseBurst(0.25, 0.1, 1400);
}

export function playLowOil() {
  tone(660, 0.18, 'triangle', 0.09);
  setTimeout(() => tone(660, 0.18, 'triangle', 0.09), 240);
}

export function playFinish() {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => tone(freq, 0.7, 'triangle', 0.13), i * 130);
  });
}

export function playClick() {
  tone(740, 0.07, 'triangle', 0.08);
}
