import Resolver from '@forge/resolver';
import { fetchItems } from '../jira/reader.js';
import { testResultsMissing } from '../jira/normalise.js';
import { seedSample } from '../jira/seeder.js';
import { classify } from '../core/classify.js';
import { draftSummary } from '../confluence/draft.js';

const resolver = new Resolver();

// Builds the traceability matrix for the space the page is open in.
resolver.define('getMatrix', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;
  try {
    const { items, resultFieldFound } = await fetchItems({ projectKey });
    const result = classify(items);
    return { ok: true, projectKey, resultWarning: testResultsMissing(items, resultFieldFound), ...result };
  } catch (err) {
    console.error('getMatrix failed', err.message);
    return { ok: false, error: err.message };
  }
});

// Creates the sample data, but only in a space that has no traceability items yet.
resolver.define('seedSample', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;
  try {
    const { items } = await fetchItems({ projectKey });
    if (items.length > 0) {
      return { ok: false, error: 'This space already has traceability work items, so sample data was not added.' };
    }
    const out = await seedSample(projectKey);
    return { ok: true, ...out };
  } catch (err) {
    console.error('seedSample failed', err.message);
    return { ok: false, error: err.message };
  }
});

// Same draft as the Rovo action, from a button on the page (works without Rovo).
resolver.define('draftSummary', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;
  try {
    return await draftSummary({ projectKey });
  } catch (err) {
    console.error('draftSummary (page) failed', err.message);
    return { ok: false, summary: `The summary could not be drafted: ${err.message}` };
  }
});

export const handler = resolver.getDefinitions();