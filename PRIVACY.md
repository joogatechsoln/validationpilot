# ValidationPilot Privacy Policy

Last updated: December 15, 2026

ValidationPilot is an Atlassian Forge app for Jira and Confluence. It was built for the Codegeist 2026 hackathon. This policy explains what the app does with your data.

## Summary

- ValidationPilot runs on the Atlassian Forge platform, inside your Atlassian site.
- It does **not** store your data and does **not** send your data to any server outside Atlassian.
- It only acts when someone opens the app page or asks the ValidationPilot agent, and it acts with that person's own Jira and Confluence permissions.

## What the app reads

When the ValidationPilot page is opened, or its Rovo agent actions are used, the app reads from Jira:

- work items of the types Requirement, Qualification Protocol, Test Case and Change Request, and work items that carry the labels `vp-requirement`, `vp-protocol`, `vp-test` or `vp-change`
- for those items: key, summary, work type, labels, status, links to other work items, and the value of a "Test result" field (or the `vp-pass`, `vp-fail` and `vp-not-run` labels)
- the list of Jira fields, to find the "Test result" field

The app reads only what the signed-in user is already allowed to see.

## What the app writes

The app writes to your site only when a user clicks a button or confirms an agent action:

- **Set up sample data** creates a small set of invented work items and links in an empty space.
- **Draft summary in Confluence** (button or agent action) reads the list of Confluence spaces and creates one **draft** page, which contains a summary of the traceability data. The page stays a draft until a person reviews and publishes it.

Everything the app creates lives in your Jira and Confluence site, and you can delete it like any other content.

## Permissions (Forge scopes)

| Scope | Why it is needed |
|---|---|
| `read:jira-work` | Read work items, links and fields for the matrix and the agent |
| `write:jira-work` | Create the sample work items and links |
| `read:space:confluence` | Find a space to create the draft page in |
| `write:page:confluence` | Create the draft summary page |

## Storage and sharing

- The app does not use Forge storage, and it keeps no database or copy of your work items.
- The app declares no external network access. Your data is not sent to the app developer or to any third party.

## Rovo agent

If your site has Rovo, the ValidationPilot agent can call the app's actions. The results of those actions are then handled by Rovo and the Atlassian platform under Atlassian's own terms and privacy policy. ValidationPilot does not receive or keep those conversations.

## Logs

Forge records basic logs for app invocations, such as which action ran and error messages. The app does not deliberately write work item content to logs, but an error message returned by Jira or Confluence may include a short technical detail. Atlassian manages these logs under its Forge logging terms.

## Your choices

- Uninstalling the app stops all access. Because the app stores nothing, there is no app data to export or delete.
- Content the app created (sample work items, draft pages) can be deleted by you in Jira and Confluence.

## Changes

If this policy changes, the new version and date will be posted in this file.

## Contact

Questions about this policy: [ADD YOUR CONTACT EMAIL HERE]
