// Sonidos sintetizados con Web Audio (no hay archivos de audio).

export const audio = { muted: false, ctx: null };

export function audioCtx() {
  try {
    audio.ctx = audio.ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
  } catch (e) { }
  return audio.ctx;
}

// Pitido: frecuencia, duración, forma de onda, volumen y deslizamiento de tono
export function snd(f, d, type = 'square', v = .03, slide = 0) {
  if (audio.muted || !audioCtx()) return;
  try {
    const ac = audio.ctx, o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
  } catch (e) { }
}

// Explosión: ruido filtrado
export function boom(v = .2, d = .45) {
  if (audio.muted || !audioCtx()) return;
  try {
    const ac = audio.ctx, n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = v;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  } catch (e) { }
}
