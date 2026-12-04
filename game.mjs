import { createRound } from './round.mjs';

const round = createRound();
const by = (id) => document.getElementById(id);
const action = by('action');
const clock = () => performance.now();
const pending = new Map();
let frame = 0;
let last = null;
let displayedSignal = -1;
let flash = '';
const cells = Array.from({ length: 9 }, (_, i) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cell';
  btn.innerHTML = '<span class="key" aria-hidden="true"></span><span class="mark" aria-hidden="true">·</span>';
  btn.firstElementChild.textContent = String(i + 1);
  btn.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.button === 0) pending.set(event.pointerId, { i, signal: displayedSignal });
  });
  btn.addEventListener('pointerup', (event) => {
    const down = pending.get(event.pointerId);
    pending.delete(event.pointerId);
    if (down?.i === i) strike(i, down.signal);
  });
  btn.addEventListener('click', (event) => {
    // Native click from keyboard or assistive technology. Pointer was handled once on release.
    if (event.detail === 0 && !event.pointerType) strike(i, displayedSignal);
  });
  by('board').append(btn);
  return btn;
});

function strike(cell, signal) {
  if (document.hidden) return;
  const outcome = round.press(cell, signal, clock());
  if (outcome === 'miss') flash = 'Miss. Combo reset.';
  if (outcome === 'hit') flash = 'Hit.';
  render();
}
function render() {
  const state = round.snapshot(clock());
  const { phase, score, combo, best, median, remaining, target, signal } = state;
  const phaseChanged = last?.phase !== phase;
  const targetChanged = phaseChanged || last?.signal !== signal;
  const canAct = ['idle', 'paused', 'finished'].includes(phase);
  by('phase').textContent = { idle: 'STANDBY', countdown: 'GET READY', active: 'LIVE', paused: 'PAUSED', finished: 'ROUND COMPLETE' }[phase];
  const seconds = phase === 'countdown' ? String(Math.ceil(remaining / 1000)) : (Math.ceil(remaining / 100) / 10).toFixed(1);
  if (by('timer').textContent !== seconds) by('timer').textContent = seconds;
  by('progress').value = phase === 'countdown' ? 30000 : remaining;
  by('score').textContent = String(score);
  by('combo-label').textContent = phase === 'finished' ? 'BEST COMBO' : 'COMBO';
  by('combo').textContent = String(phase === 'finished' ? best : combo);
  by('median').textContent = median === null ? '—' : `${Math.round(median)} ms`;
  action.hidden = !canAct;
  if (canAct) action.textContent = { idle: 'Start round', paused: 'Resume', finished: 'Play again' }[phase];
  if (phaseChanged || flash) {
    by('hint').textContent = flash || { idle: 'Tap or click the diamond. On a keyboard, use 1–9 as marked.', countdown: 'Wait for the first diamond.', active: 'Tap the diamond or use its numbered key.', paused: 'The clock is stopped. Resume when ready.', finished: 'Round complete. Ready for another?' }[phase];
    flash = '';
  }
  if (targetChanged) {
    cells.forEach((btn, i) => {
      const hot = target === i;
      btn.classList.toggle('hot', hot);
      btn.setAttribute('aria-label', hot ? `Cell ${i + 1}: target diamond` : `Cell ${i + 1}`);
      btn.setAttribute('aria-disabled', String(phase !== 'active'));
      btn.tabIndex = phase === 'active' ? 0 : -1;
      btn.lastElementChild.textContent = hot ? '◆' : '·';
    });
    displayedSignal = phase === 'active' ? signal : -1;
    if (phase === 'active') by('announce').textContent = `Target ${target + 1}`;
    if (phase === 'paused') by('announce').textContent = 'Paused. Choose Resume when ready.';
    if (phase === 'finished') by('announce').textContent = `Round complete. ${score} hits. Best combo ${best}.`;
  }
  if (phaseChanged && phase === 'active' && document.activeElement === by('board')) {
    cells[0].focus({ preventScroll: true });
  }
  if (phaseChanged && phase === 'finished' && !document.hidden) action.focus({ preventScroll: true });
  last = state;
  if (frame) cancelAnimationFrame(frame);
  frame = (!document.hidden && (phase === 'active' || phase === 'countdown')) ? requestAnimationFrame(render) : 0;
}
action.addEventListener('click', () => {
  if (document.hidden) return;
  const phase = round.snapshot(clock()).phase;
  if (phase === 'paused') round.resume(clock());
  else if (phase === 'idle' || phase === 'finished') round.start(clock());
  pending.clear();
  flash = '';
  render();
  if (last.phase === 'active') cells[0].focus({ preventScroll: true });
  else by('board').focus({ preventScroll: true });
});
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (/^[1-9]$/.test(event.key) && last?.phase === 'active') {
    event.preventDefault();
    if (!event.repeat) strike(Number(event.key) - 1, displayedSignal);
  } else if (event.repeat && (event.key === 'Enter' || event.key === ' ') && cells.includes(document.activeElement)) {
    event.preventDefault();
  }
});
for (const type of ['pointerup', 'pointercancel']) {
  document.addEventListener(type, (event) => pending.delete(event.pointerId));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    round.pause(clock());
    pending.clear();
  }
  render();
  if (!document.hidden && last?.phase === 'paused') action.focus({ preventScroll: true });
});
const motion = by('motion');
motion.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
const syncMotion = () => { document.documentElement.dataset.motion = motion.checked ? 'reduce' : 'normal'; };
motion.addEventListener('change', syncMotion);
syncMotion();
render();
