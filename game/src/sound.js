// Tiny WebAudio engine hum and countdown beeps; created on first user input
// so the browser allows it, and silent in screenshot mode.
export function makeSound() {
  let ctx = null, osc = null, gain = null;
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new AudioContext();
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 55;
      gain.gain.value = 0;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      return true;
    } catch { return false; }
  }
  return {
    engine(speedKmh, racing) {
      if (!ensure()) return;
      const t = ctx.currentTime;
      osc.frequency.setTargetAtTime(55 + speedKmh * 0.85, t, 0.06);
      gain.gain.setTargetAtTime(racing ? 0.035 : 0, t, 0.1);
    },
    beep(high) {
      if (!ensure()) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square";
      o.frequency.value = high ? 880 : 440;
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      o.connect(g).connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.2);
    },
  };
}
