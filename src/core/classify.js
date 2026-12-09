// ValidationPilot core: pure logic, no Jira or Forge calls.
// Input: normalised work items. Output: traceability rows, gaps, impact.
// Used by the project page, the Rovo actions and the Confluence draft (D-013).

export const KINDS = ['requirement', 'protocol', 'test', 'change'];

const TYPE_NAMES = {
  'requirement': 'requirement',
  'qualification protocol': 'protocol',
  'test case': 'test',
  'change request': 'change',
};

const LABELS = {
  'vp-requirement': 'requirement',
  'vp-protocol': 'protocol',
  'vp-test': 'test',
  'vp-change': 'change',
};

// Decide what role a work item plays: work type name first, then labels (D-012 / Q8).
export function kindOf({ typeName = '', labels = [] }) {
  const byType = TYPE_NAMES[String(typeName).trim().toLowerCase()];
  if (byType) return byType;
  for (const l of labels) {
    const byLabel = LABELS[String(l).trim().toLowerCase()];
    if (byLabel) return byLabel;
  }
  return null;
}

export function normaliseResult(value) {
  const v = String(value ?? '').trim().toLowerCase();
  if (v === 'pass' || v === 'passed') return 'Pass';
  if (v === 'fail' || v === 'failed') return 'Fail';
  return 'Not run';
}

const keyNumber = (key) => Number(String(key).split('-').pop()) || 0;

function buildGraph(items) {
  const byKey = new Map(items.map((i) => [i.key, i]));
  const adj = new Map(items.map((i) => [i.key, new Set()]));
  for (const item of items) {
    for (const other of item.linkedKeys || []) {
      if (!byKey.has(other) || other === item.key) continue;
      adj.get(item.key).add(other); // links count in both directions
      adj.get(other).add(item.key);
    }
  }
  const linked = (key, kind) =>
    [...adj.get(key)].map((k) => byKey.get(k)).filter((x) => x.kind === kind);
  return { byKey, linked };
}

const PROBLEM_TEXT = {
  impacted: (r) => `Open change request ${r.changes.join(', ')} affects this requirement; re-verify`,
  open: (r) =>
    'Tests not passing: ' +
    r.tests.filter((t) => t.result !== 'Pass').map((t) => `${t.key} (${t.result})`).join(', '),
  untested: () => 'No linked test case',
  'no-protocol': () => 'No linked qualification protocol',
};

// Rules (D-012). Priority of the headline status: impacted > open > untested > no-protocol > verified.
export function classify(items) {
  const { linked } = buildGraph(items);
  const rows = items
    .filter((i) => i.kind === 'requirement')
    .sort((a, b) => keyNumber(a.key) - keyNumber(b.key))
    .map((req) => {
      const tests = linked(req.key, 'test')
        .sort((a, b) => keyNumber(a.key) - keyNumber(b.key))
        .map((t) => ({ key: t.key, summary: t.summary, result: normaliseResult(t.result) }));
      const protocols = linked(req.key, 'protocol').map((p) => p.key);
      const changes = linked(req.key, 'change').filter((c) => !c.done).map((c) => c.key);

      const flags = [];
      if (changes.length) flags.push('impacted');
      if (tests.some((t) => t.result !== 'Pass')) flags.push('open');
      if (!tests.length) flags.push('untested');
      if (!protocols.length) flags.push('no-protocol');

      return {
        key: req.key,
        summary: req.summary,
        protocols,
        tests,
        changes,
        flags,
        status: flags[0] ?? 'verified',
      };
    });

  const gaps = rows
    .filter((r) => r.flags.length)
    .map((r) => ({
      key: r.key,
      summary: r.summary,
      status: r.status,
      problems: r.flags.map((f) => PROBLEM_TEXT[f](r)),
    }));

  return {
    rows,
    gaps,
    counts: {
      requirements: rows.length,
      verified: rows.filter((r) => r.status === 'verified').length,
      withGaps: gaps.length,
    },
  };
}

// Which requirements and tests are affected by a given change request?
export function impactOf(items, changeKey) {
  const { byKey, linked } = buildGraph(items);
  const change = byKey.get(changeKey);
  if (!change || change.kind !== 'change') return null;
  const requirements = linked(changeKey, 'requirement')
    .sort((a, b) => keyNumber(a.key) - keyNumber(b.key))
    .map((req) => ({
      key: req.key,
      summary: req.summary,
      testsToRerun: linked(req.key, 'test').map((t) => t.key),
      protocols: linked(req.key, 'protocol').map((p) => p.key),
    }));
  return { change: { key: change.key, summary: change.summary }, requirements };
}