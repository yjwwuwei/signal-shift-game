import assert from 'node:assert/strict';
import test from 'node:test';
import { nextTarget } from '../targets.mjs';

test('the first draw gives each of the nine cells an equal interval', () => {
  for (let cell = 0; cell < 9; cell++) {
    assert.equal(nextTarget(-1, cell / 9), cell);
    assert.equal(nextTarget(-1, (cell + 0.5) / 9), cell);
  }
});

test('subsequent draws skip the previous cell without bias', () => {
  const board = Array.from({ length: 9 }, (_, cell) => cell);
  for (const prev of board) {
    const expected = board.filter((cell) => cell !== prev);
    const actual = expected.map((_, draw) => nextTarget(prev, (draw + 0.5) / 8));
    assert.deepEqual(actual, expected);
    assert.equal(nextTarget(prev, 0), expected[0]);
    assert.equal(nextTarget(prev, 1 - Number.EPSILON / 2), expected.at(-1));
  }
});

test('invalid state and random values are rejected', () => {
  for (const prev of [-2, 9, 0.5, NaN, Infinity, '3', null, undefined]) {
    assert.throws(() => nextTarget(prev, 0.25), RangeError);
  }
  for (const roll of [-0.01, 1, 1.01, NaN, Infinity, '0.2', null, undefined]) {
    assert.throws(() => nextTarget(2, roll), RangeError);
  }
});
