// Sprout & Seasons — a pocket synth: every sound is a few oscillators,
// no audio files, nothing fetched. Silent until the first click, as
// browsers require.

export function makeSfx() {
  let ctx = null;
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.08, slide = 0) {
    const c = ac();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }
  return {
    click: () => tone(660, 0.06, 'triangle', 0.05),
    plant: () => { tone(300, 0.12, 'sine', 0.07, 120); },
    water: () => { tone(900, 0.18, 'sine', 0.05, -500); tone(1200, 0.12, 'sine', 0.03, -400); },
    harvest: () => { tone(523, 0.1, 'triangle', 0.07); setTimeout(() => tone(784, 0.14, 'triangle', 0.07), 70); },
    pop: () => tone(220, 0.08, 'square', 0.05, -120),
    buy: () => { tone(880, 0.08, 'triangle', 0.06); setTimeout(() => tone(1174, 0.1, 'triangle', 0.06), 60); },
    sell: () => { tone(1046, 0.09, 'triangle', 0.07); setTimeout(() => tone(1318, 0.12, 'triangle', 0.07), 80); },
    day: () => { tone(392, 0.15, 'sine', 0.06, 196); },
  };
}
