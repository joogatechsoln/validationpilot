// Creates the validation summary as a DRAFT Confluence page (a human reviews and publishes it).
import api, { route } from '@forge/api';
import { fetchItems } from '../jira/reader.js';
import { classify } from '../core/classify.js';
import { buildSummaryHtml, buildSummaryText, summaryTitle } from '../core/summaryPage.js';

async function readJson(what, res) {
  const text = await res.text();
  if (!res.ok) throw new Error(`${what} failed (HTTP ${res.status}) ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

async function pickSpaceId(spaceKey) {
  let res;
  if (spaceKey) {
    if (!/^[A-Za-z0-9~_-]+$/.test(spaceKey)) throw new Error('Invalid Confluence space key');
    res = await api.asUser().requestConfluence(route`/wiki/api/v2/spaces?keys=${spaceKey}&limit=1`);
  } else {
    res = await api.asUser().requestConfluence(route`/wiki/api/v2/spaces?limit=50`);
  }
  const data = await readJson('Listing Confluence spaces', res);
  const spaces = (data?.results || []).filter((s) => !s.status || s.status === 'current');
  const chosen =
    spaces.find((s) => s.type === 'personal') || spaces.find((s) => s.type === 'global') || spaces[0];
  if (!chosen) throw new Error('No Confluence space is available to create the draft in.');
  return chosen.id;
}

export async function createDraftPage({ title, html, spaceKey }) {
  const spaceId = await pickSpaceId(spaceKey);
  const res = await api.asUser().requestConfluence(route`/wiki/api/v2/pages`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      spaceId,
      status: 'draft',
      title,
      body: { representation: 'storage', value: html },
    }),
  });
  const data = await readJson('Creating the draft page', res);
  const links = data?._links || {};
  const path = links.editui || links.webui;
  return { id: data?.id, link: links.base && path ? `${links.base}${path}` : undefined };
}

// Shared by the Rovo action and the page button (D-013).
export async function draftSummary({ projectKey, spaceKey } = {}) {
  const { items } = await fetchItems({ projectKey });
  if (!items.length) {
    return { ok: false, summary: 'There are no traceability work items to summarise, so no draft was created.' };
  }
  const classified = classify(items);
  const scopeLabel = projectKey || 'all spaces';
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  const title = summaryTitle(scopeLabel, stamp);
  const html = buildSummaryHtml({ scopeLabel, stamp, ...classified });
  try {
    const page = await createDraftPage({ title, html, spaceKey });
    return {
      ok: true,
      summary: `A DRAFT Confluence page was created: "${title}". It is visible only to you until you publish it. Review it and publish it yourself.`,
      title,
      link: page.link,
      counts: classified.counts,
    };
  } catch (err) {
    console.error('draftSummary failed', err.message);
    return {
      ok: false,
      summary: `The Confluence draft could not be created (${err.message}). No page was made. If ValidationPilot is not installed on Confluence on this site, install it there too and try again.`,
      summaryText: buildSummaryText({ scopeLabel, ...classified }),
    };
  }
}