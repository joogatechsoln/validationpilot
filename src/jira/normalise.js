// Pure helpers: turn raw Jira issues into the shape the core logic expects.
// No Forge or network calls here, so this can be unit tested.
import { kindOf } from '../core/classify.js';

// Single-select fields come back as { value: 'Pass' }, text fields as a string.
export function readFieldValue(raw) {
  if (raw == null) return undefined;
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object') return raw.value ?? raw.name ?? undefined;
  return String(raw);
}

// Fallback when there is no Test result field: labels vp-pass / vp-fail / vp-not-run.
const RESULT_LABELS = { 'vp-pass': 'Pass', 'vp-fail': 'Fail', 'vp-not-run': 'Not run' };
export function resultFromLabels(labels = []) {
  for (const l of labels) {
    const hit = RESULT_LABELS[String(l).trim().toLowerCase()];
    if (hit) return hit;
  }
  return undefined;
}

export function normaliseIssues(rawIssues, resultFieldId) {
  const items = [];
  for (const issue of rawIssues || []) {
    const f = issue.fields || {};
    const kind = kindOf({ typeName: f.issuetype?.name, labels: f.labels || [] });
    if (!kind) continue; // not part of the traceability model
    items.push({
      key: issue.key,
      summary: f.summary || '',
      kind,
      result: (resultFieldId ? readFieldValue(f[resultFieldId]) : undefined) ?? resultFromLabels(f.labels || []),
      done: f.status?.statusCategory?.key === 'done',
      linkedKeys: (f.issuelinks || [])
        .map((l) => (l.outwardIssue || l.inwardIssue)?.key)
        .filter(Boolean),
    });
  }
  return items;
}

const WORK_TYPES = ['Requirement', 'Qualification Protocol', 'Test Case', 'Change Request'];
const LABELS = ['vp-requirement', 'vp-protocol', 'vp-test', 'vp-change'];

// Builds the JQL for the model. projectKey is optional and validated to keep JQL safe.
export function buildJql(projectKey) {
  const model =
    `(issuetype in (${WORK_TYPES.map((t) => `"${t}"`).join(', ')}) ` +
    `OR labels in (${LABELS.map((l) => `"${l}"`).join(', ')}))`;
  if (projectKey) {
    if (!/^[A-Za-z][A-Za-z0-9_]{1,19}$/.test(projectKey)) {
      throw new Error('Invalid project key');
    }
    return `project = "${projectKey}" AND ${model} ORDER BY key ASC`;
  }
  return `${model} ORDER BY key ASC`;
}

// True only when tests exist but no result could be read from the field or from labels.
export function testResultsMissing(items, resultFieldFound) {
  const tests = items.filter((i) => i.kind === 'test');
  return !resultFieldFound && tests.length > 0 && tests.every((t) => t.result === undefined);
}