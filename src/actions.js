// Rovo action handlers. They only call the shared core (D-013).
import { fetchItems } from './jira/reader.js';
import { testResultsMissing } from './jira/normalise.js';
import { gapAnswer, impactAnswer } from './core/answers.js';
import { draftSummary as makeDraft } from './confluence/draft.js';

// Rovo passes the action inputs in the payload; read them defensively.
const input = (payload, name) => payload?.[name] ?? payload?.inputs?.[name];

export const checkGaps = async (payload) => {
  console.log('checkGaps called');
  try {
    const projectKey = String(input(payload, 'projectKey') || '').trim() || undefined;
    const { items, resultFieldFound } = await fetchItems({ projectKey });
    return gapAnswer(items, { resultsMissing: testResultsMissing(items, resultFieldFound) });
  } catch (err) {
    console.error('checkGaps failed', err.message);
    return { summary: `The gap check could not run: ${err.message}`, gaps: [] };
  }
};

export const assessImpact = async (payload) => {
  console.log('assessImpact called');
  try {
    const { items } = await fetchItems({});
    return impactAnswer(items, input(payload, 'changeKey'));
  } catch (err) {
    console.error('assessImpact failed', err.message);
    return { summary: `The impact check could not run: ${err.message}`, requirements: [] };
  }
};

export const draftSummary = async (payload) => {
  console.log('draftSummary called');
  try {
    const projectKey = String(input(payload, 'projectKey') || '').trim() || undefined;
    const spaceKey = String(input(payload, 'spaceKey') || '').trim() || undefined;
    return await makeDraft({ projectKey, spaceKey });
  } catch (err) {
    console.error('draftSummary failed', err.message);
    return { ok: false, summary: `The summary could not be drafted: ${err.message}` };
  }
};