# Weekly discovery and integration report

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

After the mail provider accepts a **Channel partner** submission, the marketing service writes one structured receipt. Its opaque reference also appears in the internal email. No name, contact details, message, buyer identifier or credential belongs in these files. The existing browser event `contact_form_submit` remains useful for consented website measurement. Use server receipts for this report to avoid duplicates. Direct email inquiries are outside this measure.

With read access to the marketing service's Cloud Logging records, export the three receipt fields. Allow for ingestion delay. Verify that the release was active and records are retained for the whole period. If coverage is missing, omit the file. An empty array means a verified week with no submissions.

```bash
set -euo pipefail
gcloud logging read "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"marketing\" AND jsonPayload.event=\"channel_inquiry_received\" AND jsonPayload.acceptedAt >= \"${WEEK}T00:00:00.000Z\" AND jsonPayload.acceptedAt < \"${END}T00:00:00.000Z\"" \
  --project=pivota-prod --freshness=30d --format=json |
  jq '[.[].jsonPayload | {event,reference,acceptedAt}]' > "$INPUT/inquiries.tmp"
mv "$INPUT/inquiries.tmp" "$INPUT/inquiries.json"
```

For older cohorts, adjust the log window to cover the full week and check retention. Ask the partner owner to record the latest decision for each reviewed inquiry in `reviews.json`. Use the reference from the notification. For example, a review file with a fictitious reference looks like this.

```json
[{"reference":"81dac109-b6d0-4f15-9320-b8d57fb547aa","stage":"qualified"}]
```

- Leave unreviewed references out. Choose `declined` for spam, duplicates and conversations that do not qualify.
- Use `qualified` after a conversation confirms a concrete integration, target market and agreed next step. No form choice or message text automatically qualifies a lead.
- Use `tested` once that qualified partner has actually run an integration test. This stage includes qualification. Use one current stage per reference. Update the row when the stage changes.

Repeated log deliveries of the same receipt count once. The report keeps pending reviews visible and measures qualification against reviewed inquiries and tests against qualified inquiries. Rerun a week's report as the same leads progress.
