// Rovo action handlers. They only call the shared core (D-013).
import { fetchItems } from './jira/reader.js';
import { classify } from './core/classify.js';
import { testResultsMissing } from './jira/normalise.js';

export const checkGaps = async () => {
  console.log('checkGaps called');
  try {
    const { items, resultFieldFound } = await fetchItems();
    if (!items.length) {
      return {
        summary: 'No traceability work items were found (no Requirement, Test Case, Qualification Protocol or Change Request items, and no vp- labels).',
        gaps: [],
      };
    }
    const { gaps, counts } = classify(items);
    return {
      summary: `${counts.requirements} requirements checked: ${counts.verified} verified, ${counts.withGaps} with gaps.`,
      note: testResultsMissing(items, resultFieldFound)
        ? 'No test results were found, so all tests count as Not run.'
        : undefined,
      gaps,
    };
  } catch (err) {
    console.error('checkGaps failed', err.message);
    return { summary: `The gap check could not run: ${err.message}`, gaps: [] };
  }
};