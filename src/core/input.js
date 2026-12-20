// Mandos: teclado, barra táctil para mover y botón FUEGO.
import { W, clamp } from './base.js';
import { audioCtx } from './audio.js';

// keys: teclas pulsadas (en minúsculas) · trkX: destino marcado en la barra
// fire: botón FUEGO mantenido · tap: se pulsó disparar en este fotograma
// Medio ancho del mando de la barra (76 px en pages/*.html)
export const TRK_KNOB_HALF = 38;
export const input = { keys: {}, trkX: null, fire: false, tap: false };

// buttonSpace: si es true, Espacio pulsa el botón que tenga el foco (menús del juego)
export function setupInput({ track, fireBtn, onKey, onBlur, buttonSpace = true }) {
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (e.target.tagName === 'INPUT' && k !== ' ') return;
    // Espacio sobre un botón con foco lo pulsa; en el resto evitamos que la página se desplace
    if (['arrowleft', 'arrowright', ' '].includes(k) && !(buttonSpace && e.target.tagName === 'BUTTON')) e.preventDefault();
    const first = !input.keys[k];
    input.keys[k] = true;
    if (first && (k === ' ' || k === 'z')) input.tap = true;
    if (onKey) onKey(k, first, e);
  });
  addEventListener('keyup', e => { input.keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => {
    for (const k in input.keys) input.keys[k] = false;
    input.fire = false; fireBtn.classList.remove('on');
    if (onBlur) onBlur();
  });

  // Barra: la nave va hacia donde está el dedo, a la misma velocidad que con teclado.
  // El dedo manda el CENTRO del mando: los últimos TRK_KNOB_HALF px de cada lado cuentan como "a tope".
  const tset = e => { const r = track.getBoundingClientRect(); input.trkX = 18 + clamp((e.clientX - r.left - TRK_KNOB_HALF) / (r.width - 2 * TRK_KNOB_HALF), 0, 1) * (W - 36); };
  track.addEventListener('pointerdown', e => { track.setPointerCapture(e.pointerId); tset(e); });
  track.addEventListener('pointermove', e => { if (track.hasPointerCapture(e.pointerId)) tset(e); });
  track.addEventListener('pointerup', () => input.trkX = null);
  track.addEventListener('pointercancel', () => input.trkX = null);

  // FUEGO: mantenido dispara en cuanto hay cupo
  fireBtn.addEventListener('pointerdown', e => { e.preventDefault(); fireBtn.setPointerCapture(e.pointerId); input.fire = true; input.tap = true; fireBtn.classList.add('on'); audioCtx(); });
  const up = () => { input.fire = false; fireBtn.classList.remove('on'); };
  fireBtn.addEventListener('pointerup', up);
  fireBtn.addEventListener('pointercancel', up);
  fireBtn.addEventListener('lostpointercapture', up);
  fireBtn.addEventListener('contextmenu', e => e.preventDefault());
}

// Coloca el mando de la barra según la posición de la nave
export function placeKnob(knob, px) {
  const f = (px - 18) / (W - 36);
  knob.style.left = `calc(${f * 100}% + ${TRK_KNOB_HALF - f * 2 * TRK_KNOB_HALF}px)`;
}

export const firePressed = () => input.keys[' '] || input.keys.z || input.fire;
