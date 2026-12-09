// Reads work items and links from Jira through the Forge API.
import api, { route } from '@forge/api';
import { normaliseIssues, buildJql } from './normalise.js';

let cachedFieldId; // the "Test result" custom field id differs on every site

async function findTestResultFieldId() {
  if (cachedFieldId !== undefined) return cachedFieldId;
  const res = await api.asUser().requestJira(route`/rest/api/3/field`);
  if (!res.ok) throw new Error(`Could not list Jira fields (HTTP ${res.status})`);
  const fields = await res.json();
  const match = fields.find((f) => String(f.name).trim().toLowerCase() === 'test result');
  cachedFieldId = match ? match.id : null;
  return cachedFieldId;
}

export async function fetchItems({ projectKey } = {}) {
  const resultFieldId = await findTestResultFieldId();
  const fields = ['summary', 'issuetype', 'labels', 'status', 'issuelinks'];
  if (resultFieldId) fields.push(resultFieldId);

  const jql = buildJql(projectKey);
  const raw = [];
  let nextPageToken;
  for (let page = 0; page < 20; page += 1) {
    const body = { jql, fields, maxResults: 100 };
    if (nextPageToken) body.nextPageToken = nextPageToken;
    const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Jira search failed (HTTP ${res.status})`);
    const data = await res.json();
    raw.push(...(data.issues || []));
    if (data.isLast || !data.nextPageToken) break;
    nextPageToken = data.nextPageToken;
  }
  return { items: normaliseIssues(raw, resultFieldId), resultFieldFound: Boolean(resultFieldId) };
}