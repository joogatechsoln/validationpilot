import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseIssues, buildJql, readFieldValue, testResultsMissing } from './normalise.js';
import { classify } from '../core/classify.js';

const F = 'customfield_10042';
const issue = (key, type, summary, extra = {}) => ({
  key,
  fields: { summary, issuetype: { name: type }, labels: [], status: { statusCategory: { key: 'new' } }, issuelinks: [], ...extra },
});
const raw = [
  issue('KAN-3', 'Requirement', 'Record temperature', { issuelinks: [{ outwardIssue: { key: 'KAN-9' } }, { outwardIssue: { key: 'KAN-15' } }] }),
  issue('KAN-9', 'Test Case', 'Verify interval', { [F]: { value: 'Pass' }, issuelinks: [{ inwardIssue: { key: 'KAN-3' } }] }),
  issue('KAN-15', 'Qualification Protocol', 'IQ', { issuelinks: [{ inwardIssue: { key: 'KAN-3' } }] }),
  issue('KAN-1', 'Task', 'Unrelated'),
  issue('KAN-20', 'Task', 'Labelled requirement', { labels: ['vp-requirement'] }),
];

test('normalises raw Jira issues and drops unrelated ones', () => {
  const items = normaliseIssues(raw, F);
  assert.deepEqual(items.map((i) => i.key), ['KAN-3', 'KAN-9', 'KAN-15', 'KAN-20']);
  assert.equal(items.find((i) => i.key === 'KAN-9').result, 'Pass');
  assert.deepEqual(items.find((i) => i.key === 'KAN-3').linkedKeys, ['KAN-9', 'KAN-15']);
});

test('feeds the core: verified requirement from raw Jira data', () => {
  const res = classify(normaliseIssues(raw, F));
  assert.equal(res.rows.find((r) => r.key === 'KAN-3').status, 'verified');
  assert.equal(res.rows.find((r) => r.key === 'KAN-20').status, 'untested');
});

test('done status category marks an item done', () => {
  const done = issue('KAN-17', 'Change Request', 'CR', { status: { statusCategory: { key: 'done' } } });
  assert.equal(normaliseIssues([done], F)[0].done, true);
});

test('readFieldValue handles select, text and empty', () => {
  assert.equal(readFieldValue({ value: 'Fail' }), 'Fail');
  assert.equal(readFieldValue('Pass'), 'Pass');
  assert.equal(readFieldValue(null), undefined);
});

test('buildJql validates the project key', () => {
  assert.match(buildJql('KAN'), /^project = "KAN" AND/);
  assert.doesNotMatch(buildJql(), /project =/);
  assert.throws(() => buildJql('KAN" OR 1=1'));
});

test('warns about missing results only when nothing supplies them', () => {
  const t = (result) => ({ key: 'X-1', kind: 'test', result });
  assert.equal(testResultsMissing([t(undefined)], false), true);
  assert.equal(testResultsMissing([t('Pass')], false), false); // labels supplied a result
  assert.equal(testResultsMissing([t(undefined)], true), false); // field exists
  assert.equal(testResultsMissing([], false), false);
});