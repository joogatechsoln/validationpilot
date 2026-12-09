import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSeedPlan } from './seedPlan.js';
import { normaliseIssues, resultFromLabels } from './normalise.js';
import { classify } from '../core/classify.js';

// Turn the plan into raw Jira-like issues (ordinary "Task" type, labels only, no custom field).
function rawFromPlan() {
  const { items, links } = buildSeedPlan();
  const key = Object.fromEntries(items.map((it, i) => [it.ref, `DEMO-${i + 1}`]));
  return items.map((it) => ({
    key: key[it.ref],
    fields: {
      summary: it.summary,
      issuetype: { name: 'Task' },
      labels: it.labels,
      status: { statusCategory: { key: 'new' } },
      issuelinks: links
        .filter(([a, b]) => a === it.ref || b === it.ref)
        .map(([a, b]) => (a === it.ref ? { outwardIssue: { key: key[b] } } : { inwardIssue: { key: key[a] } })),
    },
  }));
}

test('plan has 15 items and 11 links', () => {
  const { items, links } = buildSeedPlan();
  assert.equal(items.length, 15);
  assert.equal(links.length, 11);
});

test('label-only data produces the same six statuses as the KAN seed', () => {
  const res = classify(normaliseIssues(rawFromPlan(), null));
  assert.deepEqual(
    res.rows.map((r) => r.status),
    ['verified', 'open', 'impacted', 'open', 'no-protocol', 'untested']
  );
  assert.deepEqual(res.rows[5].flags, ['untested', 'no-protocol']);
  assert.equal(res.counts.verified, 1);
});

test('result labels map to results', () => {
  assert.equal(resultFromLabels(['x', 'vp-fail']), 'Fail');
  assert.equal(resultFromLabels(['vp-not-run']), 'Not run');
  assert.equal(resultFromLabels([]), undefined);
});