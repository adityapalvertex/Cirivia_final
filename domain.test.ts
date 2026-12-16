import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateHandle, pairId, windows, best, freeHours, decideLock, toggleVote } from '../src/index.ts';
import type { Grid, Person, ConfirmedPlan } from '../src/index.ts';

const grid = (spec: Record<number, [number, number]>): Grid => {
  const g: Grid = Array.from({ length: 7 }, () => Array(24).fill(false));
  for (const [d, [s, e]] of Object.entries(spec)) for (let h = s; h < e; h++) g[+d]![h] = true;
  return g;
};
const A: Person = { id: 'a', grid: grid({ 1: [9, 17], 2: [18, 22] }) };
const B: Person = { id: 'b', grid: grid({ 1: [12, 20], 2: [8, 9] }) };
const NOW = { d: 0, h: 11 };

test('handle: format, self, friend, normalisation', () => {
  assert.deepEqual(validateHandle(' @Zoya.K ', '@aanya', []), { ok: true, handle: 'zoya.k' });
  assert.equal((validateHandle('a!', '@aanya') as any).reason, 'format');
  assert.equal((validateHandle('ab', '@aanya') as any).reason, 'format');
  assert.equal((validateHandle('x'.repeat(25), '@aanya') as any).reason, 'format');
  assert.equal((validateHandle('@AANYA', '@aanya') as any).reason, 'self');
  assert.equal((validateHandle('kabir', '@aanya', ['@Kabir']) as any).reason, 'friend');
});

test('pairId is order independent', () => {
  assert.equal(pairId('u2', 'u1'), 'u1_u2');
  assert.equal(pairId('u1', 'u2'), pairId('u2', 'u1'));
});

test('overlap: intersection of two people, min 2h', () => {
  assert.deepEqual(windows([A, B], [], NOW), [{ d: 1, s: 12, e: 17, len: 5 }]);
});

test('overlap: empty selection yields nothing, unknown person blocks', () => {
  assert.deepEqual(windows([], [], NOW), []);
  assert.deepEqual(windows([A, undefined], [], NOW), []);
});

test('overlap: past hours today are excluded', () => {
  const p: Person = { id: 'p', grid: grid({ 0: [8, 20] }) };
  assert.deepEqual(windows([p], [], { d: 0, h: 11 }), [{ d: 0, s: 11, e: 20, len: 9 }]);
});

test('overlap: confirmed plan blocks only people going', () => {
  const plan: ConfirmedPlan = { status: 'confirmed', slot: { d: 1, s: 12, e: 15 }, going: ['a'] };
  assert.deepEqual(windows([A, B], [plan], NOW), [{ d: 1, s: 15, e: 17, len: 2 }]);
  assert.deepEqual(windows([B], [plan], NOW)[0], { d: 1, s: 12, e: 20, len: 8 });
  const voting: ConfirmedPlan = { ...plan, status: 'voting' };
  assert.deepEqual(windows([A, B], [voting], NOW), [{ d: 1, s: 12, e: 17, len: 5 }]);
});

test('best sorts longest first then earliest; freeHours counts booked out', () => {
  const w = best([{ d: 2, s: 9, e: 11, len: 2 }, { d: 1, s: 9, e: 14, len: 5 }, { d: 0, s: 9, e: 11, len: 2 }]);
  assert.deepEqual(w.map((x) => [x.d, x.len]), [[1, 5], [0, 2], [2, 2]]);
  assert.equal(freeHours(A, []), 12);
  assert.equal(freeHours(A, [{ status: 'confirmed', slot: { d: 1, s: 9, e: 11 }, going: ['a'] }]), 10);
});

test('lock: host only, no votes, winner, tie', () => {
  const o = (id: string, votes: string[]) => ({ id, votes });
  assert.equal(decideLock([o('1', ['x'])], 'h', 'x').kind, 'not-host');
  assert.equal(decideLock([o('1', []), o('2', [])], 'h', 'h').kind, 'no-votes');
  assert.deepEqual(decideLock([o('1', ['x']), o('2', ['x', 'y'])], 'h', 'h'), { kind: 'winner', optionId: '2' });
  assert.deepEqual(decideLock([o('1', ['x']), o('2', ['y'])], 'h', 'h'), { kind: 'tie', optionIds: ['1', '2'] });
});

test('toggleVote is immutable and per-person', () => {
  const opts = [{ id: '1', votes: ['x'] }, { id: '2', votes: [] as string[] }];
  const next = toggleVote(opts, '1', 'y');
  assert.deepEqual(next[0]!.votes, ['x', 'y']);
  assert.deepEqual(opts[0]!.votes, ['x']);
  assert.deepEqual(toggleVote(next, '1', 'x')[0]!.votes, ['y']);
});
