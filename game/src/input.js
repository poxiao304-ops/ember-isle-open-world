// Keyboard and touch input. WASD/arrows move, Shift sprints, E interacts, M mutes; on touch
// screens a draggable virtual joystick moves and round E / Sprint buttons mirror the keys.
const KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyM', 'Space', 'Enter', 'Escape', 'KeyR']);

export function createInput(els) {
  const held = new Set(), pressed = new Set();
  let joyX = 0, joyY = 0, joyId = null, touchSprint = false;

  const queue = (code) => pressed.add(code);
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !KEYS.has(e.code)) return;
    e.preventDefault();
    if (!e.repeat) { held.add(e.code); queue(e.code); }
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));

  function resetJoystick() {
    joyX = 0; joyY = 0; joyId = null; touchSprint = false;
    if (els.joyKnob) els.joyKnob.style.transform = 'translate(0px,0px)';
    if (els.joystick) els.joystick.classList.remove('active');
  }
  window.addEventListener('blur', () => { held.clear(); resetJoystick(); });

  // ---- virtual joystick ----
  function moveJoystick(e) {
    const r = els.joystick.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, max = r.width * 0.34;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > max) { dx = (dx / d) * max; dy = (dy / d) * max; }
    joyX = dx / max; joyY = dy / max;
    const l = Math.hypot(joyX, joyY);
    if (l > 1) { joyX /= l; joyY /= l; }
    if (els.joyKnob) els.joyKnob.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
  }
  function releaseJoystick(e) {
    if (joyId === null || (e && e.pointerId !== joyId)) return;
    resetJoystick();
  }
  if (els.joystick) {
    els.joystick.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      joyId = e.pointerId;
      try { els.joystick.setPointerCapture(e.pointerId); } catch { /* older browsers */ }
      els.joystick.classList.add('active');
      moveJoystick(e);
    });
    els.joystick.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) { e.preventDefault(); moveJoystick(e); } });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) els.joystick.addEventListener(type, releaseJoystick);
  }

  function holdButton(btn, down, up) {
    if (!btn) return;
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); btn.classList.add('pressed'); down(); });
    const release = () => { btn.classList.remove('pressed'); if (up) up(); };
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) btn.addEventListener(type, release);
  }
  holdButton(els.interactBtn, () => queue('KeyE'));
  holdButton(els.sprintBtn, () => { touchSprint = true; }, () => { touchSprint = false; });

  /** Movement vector, normalised to length <= 1. */
  function axis() {
    let x = joyX, y = joyY;
    if (held.has('KeyA') || held.has('ArrowLeft')) x -= 1;
    if (held.has('KeyD') || held.has('ArrowRight')) x += 1;
    if (held.has('KeyW') || held.has('ArrowUp')) y -= 1;
    if (held.has('KeyS') || held.has('ArrowDown')) y += 1;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }

  return {
    axis,
    sprinting: () => touchSprint || held.has('ShiftLeft') || held.has('ShiftRight'),
    consume: (code) => pressed.delete(code),
    clearPressed: () => pressed.clear(),
    press: (code) => queue(code),
  };
}
