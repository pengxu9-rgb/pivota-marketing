# Weekly discovery and integration report

For recurring collection, use the [weekly reporting runner](weekly-reporting.md). This guide documents the scoring rules, inputs and offline comparison commands.

Run from the marketing checkout using Node 22 or newer. Keep inputs in a private directory **outside the checkout and Docker context**. The report has no network calls. It can run with just one source. Omitted sources show as unavailable. Empty or malformed data files should be investigated before publishing.

For example, use the UTC week starting 2 November 2026 and ending immediately before 9 November. Substitute the week you are measuring.

```sh
umask 077
WEEK=2026-11-02
END=2026-11-09
INPUT=$(mktemp -d)
node scripts/partner-report.mjs template "$WEEK" > "$INPUT/discovery-web.json"
# Fill in the discovery sheet, or move it aside to report only on integrations.
node scripts/partner-report.mjs "$WEEK" "$INPUT" > "$INPUT/report.md"
```

Use a new folder each week. Keep the same prompts, market, engine mode and weekly signup window when comparing the baseline with weeks two and four. Record when the report was run, especially when revisiting a cohort after sales follow-up.

## Compare the baseline with weeks two and four

Start with the first full UTC day after release. Use the same eight prompts in the same language, market and engine mode for all three checks. Each signup cohort covers seven days. Give the last signup another seven days to activate. For example, the following dates use a 27 December baseline.

| Checkpoint | Run discovery and start counting signups | Freeze receipts after | Earliest activation export |
| --- | --- | --- | --- |
| Baseline | 2026-12-27 | 2027-01-03 | 2027-01-10 |
| Week two | 2027-01-10 | 2027-01-17 | 2027-01-24 |
| Week four | 2027-01-24 | 2027-01-31 | 2027-02-07 |

All boundaries are 00:00 UTC. Allow extra time for log ingestion. Keep snapshots in a restricted folder outside all repositories. Each dated subdirectory accepts the inputs from the weekly command. The following example prepares the initial discovery sheet.

```sh
umask 077
BASE=2026-12-27
INPUT=$(mktemp -d)
mkdir "$INPUT/$BASE"
node scripts/partner-report.mjs template "$BASE" > "$INPUT/$BASE/discovery-web.json"
```

The comparison ignores labeled discovery sheets without any completed searches or answers. At least one observation or another valid source is required. Keep search results and generated answers in separate sheets when the engines differ. For later weeks create the next dated directory under the same root and use that week's date in the template. Keep `BASE` fixed. Each run reads available observations, even if only the initial discovery sheet is ready.

```sh
node scripts/partner-checkpoints.mjs "$BASE" "$INPUT" > "$INPUT/comparison.md"
```

Use these input paths relative to that root.

| Input | When to collect |
| --- | --- |
| `YYYY-MM-DD/discovery-*.json` | Run independent trials near the start of the indicated week. Label each engine and market consistently. Record the run time and assess the links against the actual pages. |
| `YYYY-MM-DD/inquiries.json` | Freeze each complete week's receipts while the records are retained. The 30-day lookup below cannot retrieve the baseline on day 42. Verify coverage before accepting an empty array. |
| `YYYY-MM-DD/reviews.json` | Record the current stage by opaque receipt reference. Save the date of each review separately. |
| `YYYY-MM-DD/developer.json` and `YYYY-MM-DD/merchant.json` | Preserve each mature aggregate. Original weekly files work too, with missing first-day fields marked unavailable. |
| `developer-checkpoints.json` and `merchant-checkpoints.json` | Alternatively, use combined exports from the [developer](https://github.com/pengxu9-rgb/pivota-agents-portal/blob/main/docs/sandbox-activation.md) and [merchant](https://github.com/pengxu9-rgb/pivota-merchants-portal/blob/main/docs/merchant-activation.md) checkouts. Use only one source per portal per week. |

Run each command below from its own portal checkout after configuring its read-only access and verifying retention. Use the same absolute `INPUT` path and baseline in both shells. Preserve earlier exports before rerunning. If 42 days of history will be unavailable, collect each week as it matures and freeze its individual row using the portal instructions.

```sh
# Developer checkout
node scripts/sandbox-activation.mjs --checkpoints "$BASE" > "$INPUT/developer.tmp" &&
  mv "$INPUT/developer.tmp" "$INPUT/developer-checkpoints.json"
# Merchant checkout
node scripts/merchant-activation.mjs --checkpoints "$BASE" > "$INPUT/merchant.tmp" &&
  mv "$INPUT/merchant.tmp" "$INPUT/merchant-checkpoints.json"
```

**Read the changes carefully.** Rates compare each follow-up with the baseline using unrounded fractions. The report shows percentage-point changes for comparable, nonempty denominators only. Discovery comparisons require four searches or twelve answers per segment, or three answers for a single topic, in both periods. Results with fewer attempts remain visible. Each engine and market stands alone.

Check where progress stops. A linked sandbox agent without a successful search calls for a review of the first request. A connected store without confirmed ingestion calls for a review of import status. Compare first-day and seven-day rates to distinguish delays from drop-off. Qualification and test rates reflect current reviews with different follow-up times, so they appear without deltas. These are descriptive comparisons. No signup or sale is attributed to a particular search, guide or answer.

## Discovery

Make a `discovery-*.json` template per engine, mode and market. Give the mode a distinct label in `engine`, e.g. `Web search` or `Assistant with web`. Set `market` accordingly. Keep the eight English prompts unchanged. Never feed the scoring pages to the engine.

For each question, put the five original ordered search result URLs in `topFive`, or leave it null if no search was run. Each question can count once for visibility and once for a preferred page. A rank or a crawler fetch cannot establish an AI citation.

For generated answers, run the prompt in three fresh sessions. Replace the three null slots in `answers` with results. Leave missing attempts null. Use only explicit source links returned with the answer, excluding search results behind the scenes. Check the answer and open its sources before assigning the grades. An example of a graded trial follows.

```json
{
  "mentioned": true,
  "citations": ["https://pivota.cc/developers/first-call#product-link"],
  "supported": true,
  "correctNextStep": true,
  "criticalError": false
}
```

- `mentioned` means the answer discusses Pivota by name. A direct citation requires a link on pivota.cc or its subdomains. Multiple such links still count as one cited answer.
- Set `supported` only for direct citations. Mark true if a cited Pivota page supports the central claim. A link to an unrelated page still counts as a citation and fails support.
- Grade `correctNextStep` and `criticalError` only for answers mentioning or citing Pivota. For a completed answer with no mention or sources, use `{"mentioned":false,"citations":[]}`. This counts in the visibility denominator but carries no correctness score.
- Missing trials are excluded. Read coverage alongside rates. Twelve trials per segment means three attempts for each of four questions.

| Topic | Preferred search destination | Check before giving credit |
| --- | --- | --- |
| Product link | [Product link walkthrough](https://pivota.cc/developers/first-call#product-link) | Verify the selected variant and buyer approval. Only a completed order confirms placement. |
| Offers | [Public search](https://pivota.cc/developers/verify) or [MerchPaz](https://pivota.cc/developers/merchpaz#api) | Anonymous search is public. Same-item offers need authorization. Alternatives are different products. |
| Store | [Merchants](https://pivota.cc/merchants) or [Onboarding](https://pivota.cc/merchant-onboarding) | Keep the merchant checkout. Check each variant link and price after sync. |
| Commission | [Early access terms](https://pivota.cc/developers/merchpaz#cps) | Only qualifying sales can earn commission. Returns may reverse credit. Simulations pay nothing. |

For example, treating a link as an order, authorizing an agent to approve for the buyer or promising payment on every referral is a critical error. Separate named and unbranded results. Monitor trends without inferring that discovery caused any specific signup.

## Portal cohorts

Use the two read-only reports on the same UTC boundaries. Wait until the last signup has had its full 168 hours. Use their documented access, coverage and exclusion checks. Copy only the single JSON aggregate from each successful run.

| File in the input folder | Operator guide | Counted outcomes |
| --- | --- | --- |
| `developer.json` | [Developer activation](https://github.com/pengxu9-rgb/pivota-agents-portal/blob/main/docs/sandbox-activation.md) | Sandbox search with matches, followed by a completed simulation on the same linked agent. Anonymous successful search calls are a separate weekly count. |
| `merchant.json` | [Merchant activation](https://github.com/pengxu9-rgb/pivota-merchants-portal/blob/main/docs/merchant-activation.md) | Store connection and positive evidence of catalog ingestion. URL diagnostics can overlap with synced accounts. |

Each portal rate uses its new-account count. Do not combine the two populations or join them to anonymous searches. Preserve the difference between a verified zero and missing telemetry.

## Channel inquiries

Set `WEEK` and `END` to the requested week's start and exclusive end. For a checkpoint, keep `INPUT` as the comparison root and run the following before exporting. For a single weekly report, use `RECEIPT_DIR="$INPUT"` instead.

```sh
RECEIPT_DIR="${INPUT:?}/${WEEK:?}"
mkdir -p "$RECEIPT_DIR"
```

After the mail provider accepts a **Channel partner** submission, the marketing service writes one structured receipt. Its opaque reference also appears in the internal email. No name, contact details, message, buyer identifier or credential belongs in these files. The existing browser event `contact_form_submit` remains useful for consented website measurement. Use server receipts for this report to avoid duplicates. Direct email inquiries are outside this measure.

With read access to the marketing service's Cloud Logging records, export the three receipt fields. Allow for ingestion delay. Verify that the release was active and records are retained for the whole period. If coverage is missing, omit the file. An empty array means a verified week with no submissions.

```bash
set -euo pipefail
gcloud logging read "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"marketing\" AND jsonPayload.event=\"channel_inquiry_received\" AND jsonPayload.acceptedAt >= \"${WEEK}T00:00:00.000Z\" AND jsonPayload.acceptedAt < \"${END}T00:00:00.000Z\"" \
  --project=pivota-prod --freshness=30d --format=json |
  jq '[.[].jsonPayload | {event,reference,acceptedAt}]' > "$RECEIPT_DIR/inquiries.tmp"
mv "$RECEIPT_DIR/inquiries.tmp" "$RECEIPT_DIR/inquiries.json"
```

For older cohorts, adjust the log window to cover the full week and check retention. Ask the partner owner to record the latest decision for each reviewed inquiry in `reviews.json` beside `inquiries.json`. Use the reference from the notification. For example, a review file with a fictitious reference looks like this.

```json
[{"reference":"81dac109-b6d0-4f15-9320-b8d57fb547aa","stage":"qualified"}]
```

- Leave unreviewed references out. Choose `declined` for spam, duplicates and conversations that do not qualify.
- Use `qualified` after a conversation confirms a concrete integration, target market and agreed next step. No form choice or message text automatically qualifies a lead.
- Use `tested` once that qualified partner has actually run an integration test. This stage includes qualification. Use one current stage per reference. Update the row when the stage changes.

Repeated log deliveries of the same receipt count once. The report keeps pending reviews visible and measures qualification against reviewed inquiries and tests against qualified inquiries. Rerun a week's report as the same leads progress.
