import Resolver from '@forge/resolver';
import { fetchItems } from '../jira/reader.js';
import { classify } from '../core/classify.js';

const resolver = new Resolver();

// Builds the traceability matrix for the space the page is open in.
resolver.define('getMatrix', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;
  try {
    const { items, resultFieldFound } = await fetchItems({ projectKey });
    const result = classify(items);
    return { ok: true, projectKey, resultFieldFound, ...result };
  } catch (err) {
    console.error('getMatrix failed', err.message);
    return { ok: false, error: err.message };
  }
});

export const handler = resolver.getDefinitions();