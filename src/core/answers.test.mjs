import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gapAnswer, impactAnswer } from './answers.js';

const item = (key, kind, summary, extra = {}) => ({ key, kind, summary, linkedKeys: [], ...extra });
const items = [
  item('V-1', 'requirement', 'Login', { linkedKeys: ['V-2', 'V-3', 'V-4'] }),
  item('V-2', 'test', 'Verify login', { result: 'Pass' }),
  item('V-3', 'protocol', 'OQ'),
  item('V-4', 'change', 'Add two-factor login', { done: false }),
  item('V-5', 'change', 'Unlinked change', { done: false }),
  item('V-6', 'requirement', 'Export'),
];

test('gap answer lists gaps with problems', () => {
  const a = gapAnswer(items);
  assert.match(a.summary, /2 requirements checked: 0 verified, 2 with gaps/);
  assert.equal(a.gaps.find((g) => g.key === 'V-1').status, 'impacted');
  assert.equal(a.note, undefined);
});

test('gap answer on an empty site says nothing was found', () => {
  const a = gapAnswer([]);
  assert.deepEqual(a.gaps, []);
  assert.match(a.summary, /No traceability work items/);
});

test('gap answer carries the missing-results note', () => {
  assert.match(gapAnswer(items, { resultsMissing: true }).note, /Not run/);
});

test('impact answer lists requirements, tests and protocols', () => {
  const a = impactAnswer(items, 'v-4'); // lower case is accepted
  assert.match(a.summary, /affects 1 requirement\./);
  assert.deepEqual(a.requirements[0].testsToRerun, ['V-2']);
  assert.deepEqual(a.requirements[0].protocols, ['V-3']);
});

test('impact answer handles unlinked, unknown and malformed keys', () => {
  assert.match(impactAnswer(items, 'V-5').summary, /not linked to any requirement/);
  assert.match(impactAnswer(items, 'V-1').summary, /No change request with the key V-1/);
  assert.match(impactAnswer(items, 'banana').summary, /change request key such as/);
  assert.match(impactAnswer(items, undefined).summary, /change request key such as/);
});