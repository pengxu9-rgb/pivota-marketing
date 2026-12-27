import assert from "node:assert/strict";
import test from "node:test";
import { exportPortal, exportReceipts } from "./weekly-sources.mjs";

const period = { start: "2026-12-27", end: "2027-01-03" };
const now = Date.parse("2027-01-03T01:30:00Z");
const event = {
  event: "channel_inquiry_received", reference: "00000000-0000-4000-8000-000000000001",
  acceptedAt: "2026-12-27T04:00:00.000Z",
};
const sink = {
  destination: "logging.googleapis.com/projects/pivota-prod/locations/global/buckets/_Default",
  filter: 'NOT LOG_ID("cloudaudit.googleapis.com/activity") AND NOT LOG_ID("externalaudit.googleapis.com/activity")',
};
function cloud(options = {}) {
  return (cmd, args) => {
    assert.equal(cmd, "gcloud");
    assert.ok(args.includes("--project=pivota-prod") && args.includes("--quiet"));
    if (args[1] === "sinks") return { ...sink, ...options.sink };
    if (args[1] === "buckets") return { lifecycleState: "ACTIVE", retentionDays: 30, ...options.bucket };
    const filter = args[2];
    assert.match(filter, /service_name="marketing"/);
    if (filter.includes("log_id(")) return options.noStdout ? [] : [{ timestamp: period.start }];
    if (filter.includes("textPayload")) return options.failure ? [{}] : [];
    if (filter.includes("jsonPayload.event")) {
      assert.ok(args.includes("--freshness=30d") && !args.includes("--limit=1"));
      assert.match(filter, /acceptedAt >= "2026-12-27T00:00:00.000Z" AND jsonPayload.acceptedAt < "2027-01-03T00:00:00.000Z"/);
      return options.entries ?? [];
    }
    assert.ok(args.includes("--format=json(timestamp)") && args.includes("--limit=1"));
    const timestamp = filter.match(/timestamp >= "([^"]+)"/)[1];
    return timestamp.startsWith(options.gap) ? [] : [{ timestamp }];
  };
}

test("read only the requested receipts and retain the three approved fields", () => {
  const entries = [{ jsonPayload: { ...event, email: "example" }, extra: "private" }];
  assert.deepEqual(exportReceipts(period, now, cloud({ entries })), [event]);
  assert.deepEqual(exportReceipts(period, now, cloud()), []);
});

test("an unsafe log window, missing day, routing change or malformed result cannot quietly count as zero", () => {
  for (const options of [
    { sink: { disabled: true } }, { sink: { exclusions: [{}] } }, { sink: { destination: "other" } },
    { sink: { filter: 'resource.type="other"' } }, { bucket: { retentionDays: 7 } },
    { bucket: { lifecycleState: "DELETING" } }, { gap: "2026-12-31" }, { failure: true }, { noStdout: true },
    { entries: [{ jsonPayload: { ...event, acceptedAt: "invalid" } }] },
  ]) assert.throws(() => exportReceipts(period, now, cloud(options)));
  for (const day of ["2027-01-02", "2027-01-26"]) {
    assert.throws(() => exportReceipts(period, Date.parse(day), cloud()), /window/);
  }
});

test("use fixed companion CLIs, explicit profiles and only the agreed portal aggregate", () => {
  const accounts = { start: period.start, end: period.end, newAccounts: 3 };
  const developer = { ...accounts, linked: 2, searched: 1, activated: 1, activated24h: 0, anonymousSearches: 4 };
  const merchant = { ...accounts, connected24h: 0, connected: 1, synced24h: 0, synced: 1, diagnostics: 2 };
  const env = { MERCHANT_PGSERVICE: "replica", PROD_PGSERVICE: "prod", SANDBOX_PGSERVICE: "sandbox",
    QA_USER_IDS: "1", COVERAGE_START: period.start, COVERAGE_END: "2027-01-10" };
  for (const [key, counts] of Object.entries({ developer, merchant })) {
    const query = (node, [script, ...args], settings) => {
      assert.equal(node, process.execPath);
      assert.deepEqual(args, ["--week", period.start]);
      if (key === "developer") assert.match(script, /pivota-agents-portal\/scripts\/sandbox-activation.mjs$/);
      else {
        assert.match(script, /pivota-merchants-portal\/scripts\/merchant-activation.mjs$/);
        assert.equal(settings.PGSERVICE, "replica");
        assert.equal(settings.QA_USER_IDS, undefined);
      }
      return { ...counts, private: "ignored" };
    };
    assert.deepEqual(exportPortal(key, period, env, query), counts);
    assert.throws(() => exportPortal(key, period, {}, query), /configuration/);
    assert.throws(() => exportPortal(key, period, env, () => ({ ...counts, start: period.end })));
    assert.throws(() => exportPortal(key, period, env, () => ({ ...counts, newAccounts: 0 })));
  }
});

test("validate log-time matches before assigning receipts by acceptance week", () => {
  const query = entries => (cmd, args) => {
    if (args.includes("--freshness=30d") && !args[2].includes("timestamp >=")) return [];
    return cloud({ entries })(cmd, args);
  };
  const logged = acceptedAt => ({ timestamp: event.acceptedAt, jsonPayload: { ...event, acceptedAt } });
  for (const value of ["bad", null, "2026-12-27", "2026-12-27T00:00:00.000+00:00"]) {
    assert.throws(() => exportReceipts(period, now, query([logged(value)])));
  }
  const entries = [logged("2026-12-26T23:59:59.999Z"), logged("2027-01-03T00:00:00.000Z"),
    { ...logged(event.acceptedAt), timestamp: "2027-01-03T00:00:00.001Z" }];
  assert.deepEqual(exportReceipts(period, now, query(entries)), [event]);
});
