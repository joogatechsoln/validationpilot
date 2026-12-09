import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, impactOf, kindOf, normaliseResult } from './classify.js';

// Synthetic seed data: an invented "Temperature Monitoring System". Keys are placeholders.
const item = (key, kind, summary, extra = {}) => ({ key, kind, summary, linkedKeys: [], ...extra });
const items = [
  item('KAN-2', 'requirement', 'Record storage temperature every 5 minutes', { linkedKeys: ['KAN-8', 'KAN-14'] }),
  item('KAN-3', 'requirement', 'Alert staff when temperature leaves 2-8 C', { linkedKeys: ['KAN-9', 'KAN-10', 'KAN-15'] }),
  item('KAN-4', 'requirement', 'Restrict access to authorised users', { linkedKeys: ['KAN-11', 'KAN-15', 'KAN-17'] }),
  item('KAN-5', 'requirement', 'Keep an audit trail of setting changes', { linkedKeys: ['KAN-12', 'KAN-15'] }),
  item('KAN-6', 'requirement', 'Back up data daily', { linkedKeys: ['KAN-13'] }),
  item('KAN-7', 'requirement', 'Export reports as PDF'),
  item('KAN-8', 'test', 'Verify 5 minute interval', { result: 'Pass' }),
  item('KAN-9', 'test', 'Verify high alarm', { result: 'Pass' }),
  item('KAN-10', 'test', 'Verify low alarm', { result: 'Fail' }),
  item('KAN-11', 'test', 'Verify unique logins', { result: 'Pass' }),
  item('KAN-12', 'test', 'Verify audit trail entry', { result: 'Not run' }),
  item('KAN-13', 'test', 'Verify daily backup', { result: 'Pass' }),
  item('KAN-14', 'protocol', 'IQ: install and verify system'),
  item('KAN-15', 'protocol', 'OQ: alarms, access, audit trail'),
  item('KAN-16', 'change', 'Add two-factor login for administrators', { done: false, linkedKeys: ['KAN-4'] }),
];
const status = (res, key) => res.rows.find((r) => r.key === key).status;

test('classifies the seed data', () => {
  const res = classify(items);
  assert.equal(res.counts.requirements, 6);
  assert.equal(status(res, 'KAN-2'), 'verified');
  assert.equal(status(res, 'KAN-3'), 'open');        // one test fails
  assert.equal(status(res, 'KAN-4'), 'impacted');    // open change request
  assert.equal(status(res, 'KAN-5'), 'open');        // test not run
  assert.equal(status(res, 'KAN-6'), 'no-protocol'); // tests pass, no protocol
  assert.equal(status(res, 'KAN-7'), 'untested');    // nothing linked
  assert.equal(res.counts.verified, 1);
  assert.equal(res.counts.withGaps, 5);
});

test('untested requirement also reports the missing protocol', () => {
  const gap = classify(items).gaps.find((g) => g.key === 'KAN-7');
  assert.deepEqual(gap.problems, ['No linked test case', 'No linked qualification protocol']);
});

test('a finished change request no longer impacts a requirement', () => {
  const done = items.map((i) => (i.key === 'KAN-16' ? { ...i, done: true } : i));
  assert.equal(status(classify(done), 'KAN-4'), 'verified');
});

test('impact of a change lists tests to re-run', () => {
  const res = impactOf(items, 'KAN-16');
  assert.equal(res.requirements.length, 1);
  assert.deepEqual(res.requirements[0].testsToRerun, ['KAN-11']);
  assert.equal(impactOf(items, 'KAN-2'), null);
});

test('links work in either direction', () => {
  const oneWay = [
    item('A-1', 'requirement', 'Req'),
    item('A-2', 'test', 'Test', { result: 'Pass', linkedKeys: ['A-1'] }),
    item('A-3', 'protocol', 'IQ', { linkedKeys: ['A-1'] }),
  ];
  assert.equal(status(classify(oneWay), 'A-1'), 'verified');
});

test('kindOf uses type name first, then labels', () => {
  assert.equal(kindOf({ typeName: 'Test Case' }), 'test');
  assert.equal(kindOf({ typeName: 'Task', labels: ['vp-requirement'] }), 'requirement');
  assert.equal(kindOf({ typeName: 'Task', labels: [] }), null);
});

test('unknown or empty results count as Not run', () => {
  assert.equal(normaliseResult(undefined), 'Not run');
  assert.equal(normaliseResult('PASS'), 'Pass');
  assert.equal(normaliseResult('failed'), 'Fail');
});