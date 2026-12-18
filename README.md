<p align="center"><img src="docs/logo_400.png" alt="ValidationPilot logo" width="220"></p>

# ValidationPilot

**A Rovo agent and Forge app that turns Jira work items into a live validation traceability matrix, flags gaps and change impact, and drafts Confluence summaries for human approval.**

Built for Atlassian Codegeist 2026. Category: **Apps for Specialized Industries**. Bonus prize: **Best Agents (Rovo)**.

## The problem

Teams that validate computerised systems in regulated work (pharmaceuticals, healthcare, manufacturing) must show that every requirement is covered by a protocol and by passing tests, and that any change is assessed before release. In most teams this lives in spreadsheets that go stale. Before an audit, someone spends days rebuilding the picture by hand.

ValidationPilot reads the Jira work items the team already uses and shows the picture live, with fixed, explainable rules.

## What it does

1. **Traceability matrix** (a page inside every Jira space): each requirement with its qualification protocol, its tests and their results, and any open change request, plus a status.
2. **Gap and impact rules** that always give the same answer for the same data (see the table below).
3. **Rovo agent** with three actions: find gaps, assess the impact of a change request, and draft a validation summary. The agent answers only from the app's own results.
4. **Confluence draft with human approval:** the summary is created as a *draft* page. Rovo asks for confirmation before creating it, and a person reviews and publishes the page.
5. **Set up sample data:** one click creates an invented example (a temperature monitoring system) in an empty space, so you can see everything working straight away.

### Status rules

| Status | Meaning |
|---|---|
| **Verified** | At least one test, all tests pass, a qualification protocol is linked, and no open change request |
| **Open** | A linked test failed or has not been run |
| **Impacted** | A linked change request is not yet Done, so the requirement must be re-verified |
| **Untested** | No test case is linked |
| **No protocol** | No qualification protocol is linked |

A requirement can carry several statuses at once. Links can be of any type, for example "relates to". The meaning comes from the type of the linked work item.

Work items are recognised by work type name (Requirement, Qualification Protocol, Test Case, Change Request) or by labels (`vp-requirement`, `vp-protocol`, `vp-test`, `vp-change`). A test result is read from a "Test result" field (Pass, Fail, Not run) or from the labels `vp-pass`, `vp-fail`, `vp-not-run`.

## Quick start for judges (about 5 minutes)

You need an Atlassian cloud site with **Jira and Confluence** where you are an **admin**. A free site works. Rovo is optional (see below).

1. Open the installation link: **[Install ValidationPilot](https://developer.atlassian.com/console/install/69592e1e-5947-45f9-b9b4-081d1885045a?signature=AYABeMYg9MZVGGx3rfEvKc4oQEwAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBf369B4kcgX%2Bq52Toh3uexQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDO8I2blfeMj9xsPRaQIBEIA7bt7JW3QjPnV7PH6wbG1bV%2F1PN4WHiWk6R4mbJR3hKKjRdXpcoSgK5GsFkA0XeycbAUVL9UBeUFsi48UAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGYM33WJp3r7egywKr8WQMyAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM%2FGMeqHH27us4ujP2AgEQgDuLOY%2BUx5YxR4%2BcqqGSe44%2ByRwf%2Fsa%2BZG2RLyFgJ5isWcZdk%2B5vSt%2FiFFI9pmEGYNy2OckalQDTHEbrNwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQJmlq8t9O9E7rM6Y2t8QVoAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwMNli0QQDBimOJSYICARCAO1Ny%2BdfKZv9xCnASTjDkEYUFNGBbI8xj5r1JFFOL2YrxPeHqpD16i39cl5MzFAY1IoKu%2FheN6MyJcXPcAgAAAAAMAAAQAAAAAAAAAAAAAAAAAOjOYYuEEkr7m6KzmPbVLOn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI5GzBV7YawGETLC6EeoADkOawxHM9T3pw0UpRD3NIg5sJ5eLZmJFCB32MEyO8yZ8CqKa983Py6lgh5CtV0l0NvdMM%3D&product=jira&product=confluence)** and sign in as a site admin.
2. Click **Get app**, choose your site and click **Install**. If the dialog offers Confluence as well, install there too: the draft summary needs it. Everything else works with Jira alone.
3. If your site does not have Confluence yet, add it (free) from the app switcher (the grid icon at the top left), choose **More Atlassian apps**, then open the installation link again.
4. In Jira, create a space (a team-managed **Kanban** space is fine).
5. Open the **ValidationPilot** tab in that space.
6. Click **Set up sample data**. It creates 15 work items and 11 links, and the matrix appears.
7. Try **Show gaps only**, and click the keys to open the work items.
8. Click **Draft summary in Confluence**. Open the link, review the page and publish it.

The sample data is made so that every status appears once.

### If your site has Rovo (the agent)

Open Rovo chat, choose the **ValidationPilot** agent, and try these questions (use the key of the space you created, for example `ABC`):

- "Which requirements in ABC are not covered by tests?"
- "What is the impact of change request ABC-15?" (use the key of the sample change request, titled "Add two-factor login for administrators")
- "Draft a validation summary for ABC"

The agent asks you to confirm before it creates the draft page. If your site does not have Rovo, the matrix and the Confluence button work on their own.

## How it works

The logic lives in one shared core, used by the page, the Rovo actions and the Confluence draft:

```
src/
  core/        classify.js     status rules and change impact (pure, tested)
               answers.js      answers returned to the agent (pure, tested)
               summaryPage.js  builds the Confluence page content (pure, tested)
  jira/        reader.js       reads work items and links from Jira
               normalise.js    turns Jira data into the shape the core expects
               seedPlan.js, seeder.js   the sample data
  confluence/  draft.js        creates the draft page
  actions.js                   Rovo action handlers
  resolvers/   index.js        page backend
  frontend/    index.jsx       the matrix page (Forge UI Kit)
```

Forge modules used: `jira:projectPage` (UI Kit), `rovo:agent`, three `action` modules and the functions behind them. Atlassian products: Jira, Confluence, Rovo.

Design choices:
- **Rules, not guesses.** The agent calls actions that apply fixed rules. Its prompt forbids adding items the actions did not return.
- **Human in the loop.** The Confluence page is a draft, and nothing is published without a person.
- **Works without custom setup.** The labels and sample data mean it runs on a site with no custom work types.

## Permissions

| Permission (scope) | Why |
|---|---|
| `read:jira-work` | Read work items, links and fields for the matrix and the agent |
| `write:jira-work` | Create the sample work items and links, only when you click **Set up sample data** (and only in an empty space) |
| `read:space:confluence` | Find a space for the draft page |
| `write:page:confluence` | Create the draft summary page |

The app stores no data and makes no external calls. See [PRIVACY.md](PRIVACY.md).

## Tests

```
node --test src/core/classify.test.mjs src/core/answers.test.mjs src/core/summaryPage.test.mjs src/jira/normalise.test.mjs src/jira/seedPlan.test.mjs
```

## Notes

- The example data is invented. ValidationPilot supports review work; it does not make a system compliant and does not replace a company's quality procedures.
- Built with the Atlassian Forge platform.
