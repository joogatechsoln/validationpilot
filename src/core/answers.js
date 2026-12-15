// Builds the structured answers the Rovo actions return. Pure: no Jira or Forge calls.
import { classify, impactOf } from './classify.js';

export function gapAnswer(items, { resultsMissing = false } = {}) {
  if (!items.length) {
    return {
      summary:
        'No traceability work items were found (no Requirement, Test Case, Qualification Protocol or Change Request items, and no vp- labels).',
      gaps: [],
    };
  }
  const { gaps, counts } = classify(items);
  return {
    summary: `${counts.requirements} requirements checked: ${counts.verified} verified, ${counts.withGaps} with gaps.`,
    note: resultsMissing ? 'No test results were found, so all tests count as Not run.' : undefined,
    gaps,
  };
}

export function impactAnswer(items, changeKey) {
  const key = String(changeKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(key)) {
    return { summary: 'A change request key such as VD2-15 is needed.', requirements: [] };
  }
  const res = impactOf(items, key);
  if (!res) {
    return { summary: `No change request with the key ${key} was found in the traceability data.`, requirements: [] };
  }
  if (!res.requirements.length) {
    return {
      summary: `Change request ${key} (${res.change.summary}) is not linked to any requirement.`,
      change: res.change,
      requirements: [],
    };
  }
  const n = res.requirements.length;
  return {
    summary: `Change request ${key} (${res.change.summary}) affects ${n} requirement${n === 1 ? '' : 's'}. Re-verify them and re-run the listed tests.`,
    change: res.change,
    requirements: res.requirements,
  };
}