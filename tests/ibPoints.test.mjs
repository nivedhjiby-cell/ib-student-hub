import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE_MATRIX,
  MAX_POINTS,
  computeTarget,
  evaluateDiploma,
} from '../src/utils/ibPoints.js';

const six = (grades, levels = ['HL', 'HL', 'HL', 'SL', 'SL', 'SL']) =>
  grades.map((grade, i) => ({ grade, level: levels[i] }));

const base = { ee: 'B', tok: 'B', cas: true };

test('a clean 33-point result passes every condition', () => {
  const r = evaluateDiploma({ ...base, subjects: six([5, 6, 5, 5, 6, 4]) });
  assert.equal(r.total, 33);
  assert.equal(r.subjectPoints, 31);
  assert.equal(r.corePoints, 2);
  assert.equal(r.passed, true);
});

test('core matrix matches the published EE/TOK combinations', () => {
  assert.equal(CORE_MATRIX.A.A, 3);
  assert.equal(CORE_MATRIX.A.B, 3);
  assert.equal(CORE_MATRIX.B.A, 3);
  assert.equal(CORE_MATRIX.B.B, 2);
  assert.equal(CORE_MATRIX.C.C, 1);
  assert.equal(CORE_MATRIX.D.D, 0);
  assert.equal(CORE_MATRIX.E.A, null);
  assert.equal(CORE_MATRIX.A.E, null);
  assert.equal(CORE_MATRIX.N.A, null);
});

test('24 points with a grade 1 still fails, and says why', () => {
  const r = evaluateDiploma({ ...base, subjects: six([1, 7, 7, 3, 2, 2]) });
  assert.equal(r.total, 24);
  assert.equal(r.passed, false);
  const one = r.checks.find((c) => c.id === 'no-one');
  assert.equal(one.ok, false);
  assert.match(one.reason, /grade 1/);
});

test('exactly 12 HL points passes the HL condition', () => {
  const r = evaluateDiploma({ ...base, subjects: six([4, 4, 4, 6, 6, 6]) });
  assert.equal(r.hlPoints, 12);
  assert.equal(r.checks.find((c) => c.id === 'hl').ok, true);
});

test('11 HL points fails the HL condition', () => {
  const r = evaluateDiploma({ ...base, subjects: six([4, 4, 3, 7, 7, 6]) });
  assert.equal(r.hlPoints, 11);
  assert.equal(r.checks.find((c) => c.id === 'hl').ok, false);
});

test('four HL subjects count only the best three toward 12', () => {
  const levels = ['HL', 'HL', 'HL', 'HL', 'SL', 'SL'];
  const r = evaluateDiploma({ ...base, subjects: six([5, 5, 2, 2, 6, 5], levels) });
  assert.equal(r.hlPoints, 12, '5 + 5 + 2 = 12; the fourth HL is ignored');
  assert.equal(r.checks.find((c) => c.id === 'hl').ok, true);
  assert.equal(r.checks.find((c) => c.id === 'split').ok, true);
});

test('an E in the EE with 7s everywhere is still a failing condition', () => {
  const r = evaluateDiploma({ ...base, ee: 'E', tok: 'A', subjects: six([7, 7, 7, 7, 7, 7]) });
  assert.equal(r.total, 42);
  assert.equal(r.corePoints, 0);
  assert.equal(r.coreFailing, true);
  assert.equal(r.checks.find((c) => c.id === 'no-e').ok, false);
  assert.equal(r.passed, false);
});

test('three grade 2s fails and reports the count', () => {
  const r = evaluateDiploma({ ...base, subjects: six([2, 2, 2, 7, 7, 6]) });
  const c = r.checks.find((x) => x.id === 'two-twos');
  assert.equal(c.ok, false);
  assert.equal(c.detail, '3');
  assert.match(c.reason, /limit is two/);
});

test('more than three grades of 3 or below fails', () => {
  const r = evaluateDiploma({ ...base, subjects: six([3, 3, 3, 3, 7, 7]) });
  const c = r.checks.find((x) => x.id === 'three-low');
  assert.equal(c.ok, false);
  assert.equal(c.detail, '4');
});

test('two SL subjects only need 5 points', () => {
  const levels = ['HL', 'HL', 'HL', 'HL', 'SL', 'SL'];
  const r = evaluateDiploma({ ...base, subjects: six([7, 7, 7, 6, 3, 2], levels) });
  assert.equal(r.slPoints, 5);
  assert.equal(r.checks.find((c) => c.id === 'sl').ok, true);
});

test('an N in any subject fails even with a high total', () => {
  const r = evaluateDiploma({ ...base, subjects: six([7, 7, 7, 7, 7, 'N']) });
  assert.equal(r.total, 37);
  assert.equal(r.checks.find((c) => c.id === 'graded').ok, false);
  assert.equal(r.passed, false);
});

test('an N in TOK is a failing condition', () => {
  const r = evaluateDiploma({ ...base, tok: 'N', subjects: six([7, 7, 7, 7, 7, 7]) });
  assert.equal(r.checks.find((c) => c.id === 'no-n-core').ok, false);
  assert.equal(r.passed, false);
});

test('CAS not completed fails only the CAS condition', () => {
  const r = evaluateDiploma({ ...base, cas: false, subjects: six([5, 6, 5, 5, 6, 4]) });
  assert.equal(r.checks.find((c) => c.id === 'cas').ok, false);
  assert.equal(r.total, 33);
});

test('the maximum is 45 points', () => {
  const r = evaluateDiploma({ ee: 'A', tok: 'A', cas: true, subjects: six([7, 7, 7, 7, 7, 7]) });
  assert.equal(r.total, MAX_POINTS);
  assert.equal(r.passed, true);
});

test('target mode finds a route and flags an impossible target', () => {
  const possible = computeTarget({
    subjects: six([5, 5, 5, 5, 5, 5]), ee: 'C', tok: 'C', cas: true, target: 36,
  });
  assert.equal(possible.achievable, true);
  assert.equal(possible.final.total >= 36, true);

  const impossible = computeTarget({
    subjects: six([1, 1, 1, 1, 1, 1]), ee: 'N', tok: 'N', cas: true, target: 45,
  });
  assert.equal(impossible.achievable, false);
  assert.ok(impossible.shortfall > 0);
});

test('target mode rejects an out-of-range target', () => {
  const r = computeTarget({ subjects: six([5, 5, 5, 5, 5, 5]), ee: 'B', tok: 'B', cas: true, target: 99 });
  assert.equal(r.valid, false);
});
