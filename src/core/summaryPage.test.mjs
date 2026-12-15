import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSummaryHtml, buildSummaryText, summaryTitle } from './summaryPage.js';
import { classify } from './classify.js';

const item = (key, kind, summary, extra = {}) => ({ key, kind, summary, linkedKeys: [], ...extra });
const items = [
  item('V-1', 'requirement', 'Alarm <b>when</b> hot & cold', { linkedKeys: ['V-2'] }),
  item('V-2', 'test', 'Verify alarm', { result: 'Fail' }),
  item('V-3', 'requirement', 'Export'),
];
const res = classify(items);
const args = { scopeLabel: 'V2', stamp: '2026-12-14 08:00 UTC', ...res };

test('html escapes user text and shows counts and statuses', () => {
  const html = buildSummaryHtml(args);
  assert.ok(!html.includes('<b>when</b>'));
  assert.ok(html.includes('&lt;b&gt;when&lt;/b&gt; hot &amp; cold'));
  assert.match(html, /2 requirements: 0 verified, 2 with gaps/);
  assert.match(html, /V-2 \(Fail\)/);
  assert.match(html, /DRAFT/);
});

test('html says when there are no gaps', () => {
  const clean = classify([
    item('A-1', 'requirement', 'R', { linkedKeys: ['A-2', 'A-3'] }),
    item('A-2', 'test', 'T', { result: 'Pass' }),
    item('A-3', 'protocol', 'P'),
  ]);
  assert.match(buildSummaryHtml({ scopeLabel: 'A', stamp: 's', ...clean }), /No gaps found/);
});

test('text fallback and title', () => {
  const text = buildSummaryText(args);
  assert.match(text, /V-3: No linked test case; No linked qualification protocol/);
  assert.equal(summaryTitle('V2', 'x'), 'Validation summary - V2 - x');
});