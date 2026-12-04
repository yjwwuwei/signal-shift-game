import { nextTarget } from './targets.mjs';

export function createRound({ random = Math.random } = {}) {
  let phase = 'idle', deadline = 0, shownAt = 0, lastTime = -Infinity;
  let held = null, target = -1, signal = 0, combo = 0, best = 0, misses = 0;
  let hits = [];
  const nowAt = (time) => {
    if (!Number.isFinite(time)) throw new TypeError('Expected a finite clock reading');
    lastTime = Math.max(lastTime, time);
    return lastTime;
  };
  function reveal(time) {
    target = nextTarget(target, random());
    signal += 1;
    shownAt = time;
  }
  function advance(time) {
    if (phase === 'countdown' && time >= deadline) {
      phase = 'active';
      deadline += 30000;
      if (time < deadline) reveal(time);
    }
    if (phase === 'active' && time >= deadline) {
      phase = 'finished';
      target = -1;
    }
  }
  function start(at) {
    const time = nowAt(at);
    if (phase !== 'idle' && phase !== 'finished') return;
    phase = 'countdown';
    deadline = time + 3000;
    target = -1;
    combo = best = misses = 0;
    hits = [];
    held = null;
  }
  function pause(at) {
    const time = nowAt(at);
    advance(time);
    if (phase !== 'countdown' && phase !== 'active') return;
    held = { phase, remaining: deadline - time, at: time };
    phase = 'paused';
  }
  function resume(at) {
    const time = nowAt(at);
    if (phase !== 'paused') return;
    phase = held.phase;
    deadline = time + held.remaining;
    if (phase === 'active') {
      shownAt += time - held.at;
      signal += 1;
    }
    held = null;
  }
  function press(cell, seenSignal, at) {
    const time = nowAt(at);
    advance(time);
    if (phase !== 'active' || seenSignal !== signal ||
        !Number.isInteger(cell) || cell < 0 || cell > 8) return 'ignored';
    if (cell !== target) {
      misses++;
      combo = 0;
      return 'miss';
    }
    hits.push(time - shownAt);
    combo++;
    best = Math.max(best, combo);
    reveal(time);
    return 'hit';
  }
  function median() {
    if (!hits.length) return null;
    const ordered = [...hits].sort((a, b) => a - b);
    const mid = Math.floor(ordered.length / 2);
    return ordered.length % 2 ? ordered[mid] : (ordered[mid - 1] + ordered[mid]) / 2;
  }
  function snapshot(at) {
    const time = nowAt(at);
    advance(time);
    return {
      phase,
      remaining: phase === 'paused' ? held.remaining :
        phase === 'countdown' || phase === 'active' ? Math.max(0, deadline - time) :
        phase === 'idle' ? 30000 : 0,
      target: phase === 'active' ? target : -1,
      signal, score: hits.length, combo, best, misses,
      median: phase === 'finished' ? median() : null,
    };
  }
  return { start, pause, resume, press, snapshot };
}
