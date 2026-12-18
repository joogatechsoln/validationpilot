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

const RESULT_LOOK = { Pass: 'success', Fail: 'removed', 'Not run': 'default' };

const LEGEND = [
  ['verified', 'Tests pass and a protocol is linked'],
  ['open', 'A linked test failed or has not been run'],
  ['impacted', 'An open change request affects it, so re-verify'],
  ['untested', 'No test case is linked'],
  ['no-protocol', 'No qualification protocol is linked'],
];

const KeyLinks = ({ keys }) =>
  keys.length ? (
    <Stack>
      {keys.map((k) => (
        <Link key={k} href={`/browse/${k}`}>
          {k}
        </Link>
      ))}
    </Stack>
  ) : (
    <Text>-</Text>
  );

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
      { key: 'prot', content: <KeyLinks keys={r.protocols} /> },
      {
        key: 'tests',
        content: r.tests.length ? (
          <Stack space="space.050">
            {r.tests.map((t) => (
              <Inline key={t.key} space="space.100" alignBlock="center">
                <Link href={`/browse/${t.key}`}>{t.key}</Link>
                <Lozenge appearance={RESULT_LOOK[t.result] || 'default'}>{t.result}</Lozenge>
              </Inline>
            ))}
          </Stack>
        ) : (
          <Text>-</Text>
        ),
      },
      { key: 'chg', content: <KeyLinks keys={r.changes} /> },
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
  const [onlyGaps, setOnlyGaps] = useState(false);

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
      <Heading as="h2">
        {data.projectKey ? `Validation traceability: ${data.projectKey}` : 'Validation traceability'}
      </Heading>
      <Inline space="space.200" alignBlock="center">
        <Text>
          {data.counts.requirements} requirements: {data.counts.verified} verified, {data.counts.withGaps} with gaps
        </Text>
        <Button onClick={load}>Refresh</Button>
        <Button isDisabled={data.rows.length === 0} onClick={() => setOnlyGaps(!onlyGaps)}>
          {onlyGaps ? 'Show all requirements' : 'Show gaps only'}
        </Button>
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
        <Stack space="space.200">
          <DynamicTable
            head={head}
            rows={toRows(onlyGaps ? data.rows.filter((r) => r.flags.length) : data.rows)}
          />
          <Stack space="space.100">
            <Heading as="h4">How to read the statuses</Heading>
            {LEGEND.map(([f, text]) => (
              <Inline key={f} space="space.100" alignBlock="center">
                <Lozenge appearance={LOOK[f]}>{LABEL[f]}</Lozenge>
                <Text>{text}</Text>
              </Inline>
            ))}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);