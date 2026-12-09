// The sample data set (an invented "Temperature Monitoring System") as plain data.
// Pure: no network. seeder.js turns it into real work items and links.

const KIND_LABEL = {
  requirement: 'vp-requirement',
  protocol: 'vp-protocol',
  test: 'vp-test',
  change: 'vp-change',
};
const RESULT_LABEL = { Pass: 'vp-pass', Fail: 'vp-fail', 'Not run': 'vp-not-run' };
export const SAMPLE_LABEL = 'vp-sample';

const item = (ref, kind, summary, result) => ({
  ref,
  summary,
  labels: [KIND_LABEL[kind], SAMPLE_LABEL, ...(result ? [RESULT_LABEL[result]] : [])],
});

export function buildSeedPlan() {
  const items = [
    item('R1', 'requirement', 'Record storage temperature every 5 minutes'),
    item('R2', 'requirement', 'Alert staff when temperature leaves 2-8 C'),
    item('R3', 'requirement', 'Restrict access to authorised users'),
    item('R4', 'requirement', 'Keep an audit trail of setting changes'),
    item('R5', 'requirement', 'Back up data daily'),
    item('R6', 'requirement', 'Export reports as PDF'),
    item('T1', 'test', 'Verify 5 minute recording interval', 'Pass'),
    item('T2', 'test', 'Verify high temperature alarm', 'Pass'),
    item('T3', 'test', 'Verify low temperature alarm', 'Fail'),
    item('T4', 'test', 'Verify unique user logins', 'Pass'),
    item('T5', 'test', 'Verify audit trail entry', 'Not run'),
    item('T6', 'test', 'Verify daily backup job', 'Pass'),
    item('P1', 'protocol', 'IQ: install and verify system'),
    item('P2', 'protocol', 'OQ: alarms, access and audit trail'),
    item('C1', 'change', 'Add two-factor login for administrators'),
  ];
  const links = [
    ['R1', 'T1'], ['R1', 'P1'],
    ['R2', 'T2'], ['R2', 'T3'], ['R2', 'P2'],
    ['R3', 'T4'], ['R3', 'P2'], ['R3', 'C1'],
    ['R4', 'T5'], ['R4', 'P2'],
    ['R5', 'T6'],
    // R6 has no links on purpose (a gap for the demo)
  ];
  return { items, links };
}