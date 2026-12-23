// Sesler kodla üretilir; dosya yok. İlk dokunuştan sonra çalışır.
(function (root) {
  let ctx = null, muted = false, noise = null;
  const wake = () => {
    try {
      ctx = ctx || new (root.AudioContext || root.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* ses yok */ }
  };
  addEventListener('pointerdown', wake, { capture: true });
  function tone(freq, to, len, type, vol, delay = 0) {
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  }
  function hiss(freq, len, vol) {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t); s.stop(t + len);
  }
  const SOUNDS = {
    odun: () => { hiss(700, 0.09, 0.5); tone(190, 90, 0.08, 'triangle', 0.25); },
    tas: () => { hiss(2600, 0.07, 0.35); tone(520, 300, 0.05, 'square', 0.06); },
    vur: () => { hiss(1200, 0.08, 0.3); tone(240, 110, 0.09, 'sawtooth', 0.1); },
    yara: () => tone(220, 70, 0.22, 'sawtooth', 0.18),
    devril: () => { hiss(300, 0.35, 0.6); tone(120, 50, 0.3, 'triangle', 0.3); },
    topla: () => { tone(660, 660, 0.07, 'triangle', 0.12); tone(990, 990, 0.09, 'triangle', 0.12, 0.07); },
    atil: () => hiss(1800, 0.18, 0.2),
    para: () => { tone(1320, 1320, 0.06, 'square', 0.05); tone(1760, 1760, 0.12, 'square', 0.05, 0.06); },
    insa: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.14, i * 0.09)),
  };
  root.SFX = {
    play(name) { if (!muted && ctx && ctx.state === 'running') SOUNDS[name](); },
    set muted(v) { muted = v; },
  };
})(this);
