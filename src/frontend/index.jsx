import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  DynamicTable,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const LABEL = {
  verified: 'Verified',
  open: 'Open',
  impacted: 'Impacted',
  untested: 'Untested',
  'no-protocol': 'No protocol',
};
const LOOK = {
  verified: 'success',
  open: 'removed',
  impacted: 'moved',
  untested: 'removed',
  'no-protocol': 'inprogress',
};

const head = {
  cells: [
    { key: 'req', content: 'Requirement' },
    { key: 'prot', content: 'Protocol' },
    { key: 'tests', content: 'Tests' },
    { key: 'chg', content: 'Open changes' },
    { key: 'status', content: 'Status' },
  ],
};

const toRows = (rows) =>
  rows.map((r) => ({
    key: r.key,
    cells: [
      {
        key: 'req',
        content: (
          <Stack>
            <Link href={`/browse/${r.key}`}>{r.key}</Link>
            <Text>{r.summary}</Text>
          </Stack>
        ),
      },
      { key: 'prot', content: <Text>{r.protocols.join(', ') || '-'}</Text> },
      {
        key: 'tests',
        content: (
          <Text>
            {r.tests.length ? r.tests.map((t) => `${t.key} (${t.result})`).join(', ') : '-'}
          </Text>
        ),
      },
      { key: 'chg', content: <Text>{r.changes.join(', ') || '-'}</Text> },
      {
        key: 'status',
        content: (
          <Inline space="space.050" shouldWrap>
            {(r.flags.length ? r.flags : ['verified']).map((f) => (
              <Lozenge key={f} appearance={LOOK[f]}>
                {LABEL[f]}
              </Lozenge>
            ))}
          </Inline>
        ),
      },
    ],
  }));

const App = () => {
  const [state, setState] = useState({ loading: true });
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState(null);
  const [drafting, setDrafting] = useState(false);
  const [draftMsg, setDraftMsg] = useState(null);

  const load = useCallback(async () => {
    setState({ loading: true });
    try {
      setState({ loading: false, data: await invoke('getMatrix') });
    } catch (err) {
      setState({ loading: false, data: { ok: false, error: String(err) } });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const seed = useCallback(async () => {
    setSeeding(true);
    setSeedMsg(null);
    let created = false;
    try {
      const r = await invoke('seedSample');
      if (r.ok) {
        created = true;
        setSeedMsg({ appearance: 'success', text: `Created ${r.created} sample work items and ${r.links} links.` });
      } else {
        setSeedMsg({ appearance: 'error', text: r.error });
      }
    } catch (err) {
      setSeedMsg({ appearance: 'error', text: String(err) });
    }
    // Jira search is eventually consistent, so give it a moment before reloading.
    if (created) await new Promise((resolve) => setTimeout(resolve, 3000));
    setSeeding(false);
    await load();
  }, [load]);

  const draft = useCallback(async () => {
    setDrafting(true);
    setDraftMsg(null);
    try {
      const r = await invoke('draftSummary');
      setDraftMsg({ appearance: r.ok ? 'success' : 'error', text: r.summary, link: r.link });
    } catch (err) {
      setDraftMsg({ appearance: 'error', text: String(err) });
    }
    setDrafting(false);
  }, []);

  if (state.loading) return <Spinner label="Loading traceability matrix" />;
  const data = state.data;

  if (!data?.ok) {
    return (
      <Stack space="space.200">
        <SectionMessage title="The matrix could not be loaded" appearance="error">
          <Text>{data?.error || 'Unknown error'}</Text>
        </SectionMessage>
        <Button onClick={load}>Try again</Button>
      </Stack>
    );
  }

  return (
    <Stack space="space.200">
      <Heading as="h2">Validation traceability</Heading>
      <Inline space="space.200" alignBlock="center">
        <Text>
          {data.counts.requirements} requirements: {data.counts.verified} verified, {data.counts.withGaps} with gaps
        </Text>
        <Button onClick={load}>Refresh</Button>
        <Button isDisabled={drafting || data.rows.length === 0} onClick={draft}>
          Draft summary in Confluence
        </Button>
      </Inline>
      {draftMsg && (
        <SectionMessage appearance={draftMsg.appearance}>
          <Stack space="space.100">
            <Text>{draftMsg.text}</Text>
            {draftMsg.link && <Link href={draftMsg.link}>Open the draft in Confluence</Link>}
          </Stack>
        </SectionMessage>
      )}
      {data.resultWarning && (
        <SectionMessage appearance="warning">
          <Text>
            No test results were found (no Test result field and no vp-pass, vp-fail or vp-not-run
            labels), so all tests count as Not run.
          </Text>
        </SectionMessage>
      )}
      {seedMsg && (
        <SectionMessage appearance={seedMsg.appearance}>
          <Text>{seedMsg.text}</Text>
        </SectionMessage>
      )}
      {data.rows.length === 0 ? (
        <SectionMessage title="No requirements found in this space" appearance="information">
          <Stack space="space.100">
            <Text>
              Add Requirement, Test Case, Qualification Protocol and Change Request work items, or label
              ordinary work items with vp-requirement, vp-test, vp-protocol and vp-change. To see the app
              working right away, add a small sample data set.
            </Text>
            <Button appearance="primary" isDisabled={seeding} onClick={seed}>
              Set up sample data
            </Button>
          </Stack>
        </SectionMessage>
      ) : (
        <DynamicTable head={head} rows={toRows(data.rows)} />
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);