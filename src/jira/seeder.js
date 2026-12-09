// Creates the sample data in the space the page is open in (needs write:jira-work).
import api, { route } from '@forge/api';
import { buildSeedPlan } from './seedPlan.js';

const PREFERRED_TYPES = ['Task', 'Story', 'Bug'];

async function jiraJson(path, res) {
  if (!res.ok) {
    let detail = '';
    try { detail = JSON.stringify(await res.json()).slice(0, 300); } catch (e) { /* ignore */ }
    throw new Error(`${path} failed (HTTP ${res.status}) ${detail}`);
  }
  const text = await res.text(); // some successful calls (e.g. issueLink) return an empty body
  return text ? JSON.parse(text) : null;
}

async function pickIssueType(projectKey) {
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes`
  );
  const data = await jiraJson('issue types', res);
  const types = (data.issueTypes || data.values || []).filter((t) => !t.subtask);
  const names = types.map((t) => t.name);
  const chosen = PREFERRED_TYPES.find((n) => names.includes(n)) || names[0];
  if (!chosen) throw new Error('This space has no ordinary work type to create sample items with.');
  return chosen;
}

async function relatesLinkName() {
  const res = await api.asUser().requestJira(route`/rest/api/3/issueLinkType`);
  const data = await jiraJson('link types', res);
  const types = data.issueLinkTypes || [];
  return (types.find((t) => /relate/i.test(t.name)) || types[0] || {}).name || 'Relates';
}

export async function seedSample(projectKey) {
  if (!projectKey) throw new Error('No space was found for this page.');
  const { items, links } = buildSeedPlan();
  const issueType = await pickIssueType(projectKey);
  const linkName = await relatesLinkName();

  // Sequential on purpose: keeps the keys in a tidy order (requirements first, then tests, ...).
  const created = [];
  for (const it of items) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          project: { key: projectKey },
          issuetype: { name: issueType },
          summary: it.summary,
          labels: it.labels,
        },
      }),
    });
    const data = await jiraJson('create work item', res);
    created.push([it.ref, data.key]);
  }
  const keyOf = Object.fromEntries(created);

  await Promise.all(
    links.map(async ([a, b]) => {
      const res = await api.asUser().requestJira(route`/rest/api/3/issueLink`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: { name: linkName },
          inwardIssue: { key: keyOf[a] },
          outwardIssue: { key: keyOf[b] },
        }),
      });
      await jiraJson('create link', res);
    })
  );
  return { created: created.length, links: links.length, issueType };
}