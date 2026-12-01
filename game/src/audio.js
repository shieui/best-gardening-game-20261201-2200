// Sunny Hollow Garden — sounds: tiny WebAudio chimes, no audio files at all.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** One soft note: oscillator + gain envelope, nothing more. */
function note(freq, at, dur, type, vol) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ac.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, ac.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.05);
}

export function playPlant() {
  note(392, 0, 0.12, 'triangle', 0.1);
  note(523, 0.07, 0.16, 'triangle', 0.1);
}

export function playWater() {
  // A falling patter of droplets.
  for (let i = 0; i < 5; i += 1) note(880 - i * 90, i * 0.05, 0.07, 'sine', 0.07);
}

export function playHarvest() {
  note(523, 0, 0.1, 'triangle', 0.12);
  note(659, 0.08, 0.1, 'triangle', 0.12);
  note(784, 0.16, 0.22, 'triangle', 0.12);
}

export function playCoin() {
  note(988, 0, 0.09, 'square', 0.05);
  note(1319, 0.07, 0.18, 'square', 0.05);
}

export function playError() {
  note(196, 0, 0.18, 'sawtooth', 0.05);
}

export function playDay() {
  note(330, 0, 0.14, 'triangle', 0.09);
  note(415, 0.1, 0.14, 'triangle', 0.09);
  note(494, 0.2, 0.24, 'triangle', 0.09);
}

export function playSeason() {
  [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.22, 'triangle', 0.1));
}
