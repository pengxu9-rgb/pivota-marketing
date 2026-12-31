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
const hour = 3_600_000;
const start = Date.parse(period.start);
const at = ms => new Date(ms).toISOString();
const resource = revision => ({ labels: { revision_name: revision || "marketing-00040-abc" } });
const marker = (timestamp, event = "channel_inquiry_heartbeat", revision) => ({
  timestamp, resource: resource(revision), jsonPayload: { event },
});
const post = (timestamp = event.acceptedAt, status = 200, latency = "1.2s") => ({
  timestamp, resource: resource(), httpRequest: { status, latency },
});

function cloud(options = {}) {
  return (cmd, args) => {
    assert.equal(cmd, "gcloud");
    assert.ok(args.includes("--project=pivota-prod") && args.includes("--quiet"));
    if (args[1] === "sinks") return { ...sink, ...options.sink };
    if (args[1] === "buckets") return { lifecycleState: "ACTIVE", retentionDays: 30, ...options.bucket };
    const filter = args[2];
    assert.match(filter, /service_name="marketing"/);
    const fields = f => assert.equal(args.at(-1), "--format=json(" + f + ")");
    if (filter.includes('timestamp < "2026-12-27T00:00:00.000Z"')) return [];
    if (filter.includes("Could not record")) {
      fields("timestamp");
      assert.ok(args.includes("--limit=1"));
      return options.failure ? [{}] : [];
    }
    if (filter.includes('httpRequest.requestMethod="POST"')) {
      fields("timestamp,httpRequest.status,httpRequest.latency,resource.labels.revision_name");
      assert.ok(filter.includes("2026-12-26T23:00:00.000Z"));
      assert.ok(filter.includes("api/+demo"));
      return options.forms ?? (options.entries?.length ? [post()] : []);
    }
    if (filter.includes("run.googleapis.com/requests")) {
      fields("timestamp,resource.labels.revision_name");
      const from = Date.parse(filter.match(/timestamp >= "([^"]+)"/)[1]);
      const rows = Array.from({ length: 24 }, (_, i) => ({
        timestamp: at(from + i * hour), resource: resource(options.revision),
      }));
      if (rows[0].timestamp.startsWith(options.gap)) rows.splice(8, 1);
      return options.requestRows ?? rows.concat(options.extraRevision && from === start
        ? [{ timestamp: at(start), resource: resource(options.extraRevision) }] : []);
    }
    if (filter.includes("run.googleapis.com/stdout")) {
      fields("timestamp,resource.labels.revision_name,jsonPayload.event");
      assert.ok(filter.includes("channel_inquiry_heartbeat") && filter.includes("demo_non_channel_accepted"));
      return options.signals ?? (options.noStdout ? [] :
        Array.from({ length: 168 }, (_, i) => marker(at(start + i * hour))).concat(options.extra || []));
    }
    fields("jsonPayload.event,jsonPayload.acceptedAt,jsonPayload.reference,resource.labels.revision_name");
    assert.ok(args.includes("--freshness=30d") && !args.includes("--limit=1"));
    assert.match(filter, /acceptedAt >= "2026-12-27T00:00:00.000Z" AND jsonPayload.acceptedAt < "2027-01-03T00:00:00.000Z"/);
    return (options.entries ?? []).map(e => ({ resource: resource(), ...e }));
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

test("every UTC hour and every serving revision-hour needs independent evidence", () => {
  const rejects = (options, code) => assert.throws(() => exportReceipts(period, now, cloud(options)), { code });
  rejects({ requestRows: Array(50_001).fill({}) }, "REQUEST_COVERAGE");
  rejects({ gap: "2026-12-30" }, "REQUEST_COVERAGE");
  rejects({ requestRows: [{ timestamp: at(start - hour) }] }, "REQUEST_COVERAGE");
  rejects({ signals: [marker(at(start))] }, "APPLICATION_COVERAGE");
  rejects({ signals: [marker(at(start), "startup")] }, "APPLICATION_COVERAGE");
  rejects({ extraRevision: "marketing-00041-def" }, "APPLICATION_COVERAGE");
  rejects({ signals: Array(10_001).fill({}) }, "APPLICATION_COVERAGE");
  const combined = { extraRevision: "marketing-00041-def",
    extra: [marker(at(start), "channel_inquiry_heartbeat", "marketing-00041-def")] };
  assert.deepEqual(exportReceipts(period, now, cloud(combined)), []);
  for (const input of [{ start: "invalid", end: period.end }, { ...period, end: period.start },
    { ...period, end: "2026-12-29" }]) assert.throws(() => exportReceipts(input, now, cloud()), /window/);
  assert.throws(() => exportReceipts(period, Date.parse(period.end) + hour - 1, cloud()), /window/);
});

test("legacy releases can certify quiet traffic only with complete request coverage", () => {
  const options = { revision: "marketing-00039-abc", noStdout: true };
  assert.deepEqual(exportReceipts(period, now, cloud(options)), []);
  for (const change of [{ gap: "2026-12-28" }, { failure: true }, { forms: [post()] },
    { entries: [{ jsonPayload: event }] }, { revision: "marketing-00040-new" }]) {
    assert.throws(() => exportReceipts(period, now, cloud({ ...options, ...change })));
  }
});

test("reconcile every successful POST including anonymous demos and duplicate deliveries", () => {
  const entry = { jsonPayload: event };
  const other = marker(at(start + hour), "demo_non_channel_accepted");
  const read = options => exportReceipts(period, now, cloud(options));
  assert.deepEqual(read({ forms: [post(other.timestamp)], extra: [other] }), []);
  assert.deepEqual(read({ forms: [post(event.acceptedAt, 400)] }), []);
  assert.deepEqual(read({ forms: [post(), post(other.timestamp)], extra: [other], entries: [entry, entry] }),
    [event, event]);
  for (const options of [{ forms: [post()] }, { forms: [post(event.acceptedAt, 500)] }, { extra: [other] },
    { forms: [], entries: [entry] }, { forms: [post(), post()], entries: [entry, entry] },
    { forms: [post(at(start + 2 * hour))], entries: [entry] }, { forms: Array(10_001).fill({}) }]) {
    assert.throws(() => read(options), { code: "FORM_COVERAGE" });
  }
});

test("separate previous UTC completions from submissions crossing midnight", () => {
  const before = at(start - 5_000);
  const midnight = { ...event, acceptedAt: at(start) };
  const rows = forms => exportReceipts(period, now, cloud({ forms }));
  assert.deepEqual(rows([post(before)]), []);
  assert.throws(() => rows([post(before, 200, "invalid")]), { code: "FORM_COVERAGE" });
  assert.throws(() => rows([post(before, 200, "6s")]), { code: "FORM_COVERAGE" });
  assert.deepEqual(exportReceipts(period, now, cloud({
    forms: [post(before, 200, "6s")], entries: [{ jsonPayload: midnight }],
  })), [midnight]);
});

test("duplicate markers, mixed revisions and incompatible response times cannot hide lost receipts", () => {
  const time = at(start + 120_000);
  const other = marker(time, "demo_non_channel_accepted");
  const mixed = "marketing-00041-abc";
  const reject = options => assert.throws(() => exportReceipts(period, now, cloud(options)),
    { code: "FORM_COVERAGE" });
  reject({ forms: [post(at(start), 200, "0.05s"), post(time, 200, "0.05s")], extra: [other, other] });
  reject({ forms: [post(at(start), 200, "0.05s")], extra: [other] });
  reject({ forms: [post(time), post(time)], extra: [other, marker(at(start + 120_500), "demo_non_channel_accepted")] });
  reject({ forms: [post(time)], extraRevision: mixed, extra: [
    marker(at(start), "channel_inquiry_heartbeat", mixed), marker(time, "demo_non_channel_accepted", mixed),
  ] });
  // A quiet old release in the rollout hour cannot suppress a matched new-release submission.
  assert.deepEqual(exportReceipts(period, now, cloud({ extraRevision: "marketing-00039-abc",
    forms: [post(time)], extra: [other] })), []);
});

test("one missing pulse within an otherwise covered week leaves the whole week unavailable", () => {
  const signals = Array.from({ length: 168 }, (_, h) => marker(at(start + h * hour)));
  signals.splice(92, 1);
  assert.throws(() => exportReceipts(period, now, cloud({ signals })), { code: "APPLICATION_COVERAGE" });
});

// The same request and outcomes are observed from both sides of Sunday midnight.
function boundaryFixture({ forms, signals = [], entries = [], gap = false }) {
  return (cmd, args) => {
    if (args[1] !== "read") return cloud()(cmd, args);
    const filter = args[2];
    const from = Date.parse(filter.match(/timestamp >= "([^"]+)"/)[1]);
    const until = Date.parse(filter.match(/timestamp < "([^"]+)"/)[1]);
    const inside = time => from <= Date.parse(time) && Date.parse(time) < until;
    if (filter.includes("Could not record")) return [];
    if (filter.includes('httpRequest.requestMethod="POST"')) return forms.filter(r => inside(r.timestamp));
    const rows = [];
    for (let ms = from; ms < until; ms += hour) rows.push(marker(at(ms)));
    if (filter.includes("run.googleapis.com/stdout")) return rows.concat(signals.filter(r => inside(r.timestamp)));
    if (filter.includes("run.googleapis.com/requests")) return gap ? rows.slice(1) : rows;
    if (filter.includes("jsonPayload.acceptedAt")) {
      return entries.filter(r => inside(r.timestamp) || inside(r.jsonPayload.acceptedAt));
    }
    throw new Error("Unexpected query");
  };
}

const boundary = Date.parse(period.end);
const crossing = post(at(boundary - 1000), 200, "2s");
const requestWindow = (days, after) => {
  const cut = boundary + (after ? 0 : -days * 24 * hour);
  return { start: at(cut).slice(0, 10), end: at(cut + days * 24 * hour).slice(0, 10) };
};
const boundaryRun = (days, after, options) => exportReceipts(requestWindow(days, after),
  boundary + 8 * 24 * hour, boundaryFixture({ forms: [crossing], ...options }));

test("only the UTC day and week of acceptance count a form spanning Sunday midnight", () => {
  for (const offset of [-500, 0, 500]) {
    const acceptedAt = at(boundary + offset);
    const jsonPayload = { ...event, acceptedAt };
    const delayed = { resource: resource(), timestamp: at(boundary + 2000), jsonPayload };
    const signals = [marker(acceptedAt, "demo_non_channel_accepted")];
    for (const days of [1, 7]) {
      for (const after of [true, false]) {
        const expected = after === (offset >= 0) ? [jsonPayload] : [];
        assert.deepEqual(boundaryRun(days, after, { entries: [delayed] }), expected);
        assert.deepEqual(boundaryRun(days, after, { signals }), []);
      }
    }
  }
});

test("an adjacent observation cannot stand in for a missing outcome or incomplete coverage", () => {
  for (const after of [true, false]) {
    const adjacent = boundary + (after ? -500 : 500);
    const signal = marker(at(adjacent), "demo_non_channel_accepted");
    const other = post(at(boundary + (after ? -2000 : 100)), 200, after ? "1.5s" : "0.6s");
    for (const options of [
      { signals: [] },
      { signals: [signal, signal] },
      { signals: [signal], forms: [crossing, other] },
      { signals: [marker(at(adjacent), "demo_non_channel_accepted", "marketing-00041-abc")] },
      { signals: [marker(at(adjacent + (after ? -60_000 : 60_000)), "demo_non_channel_accepted")] },
    ]) assert.throws(() => boundaryRun(1, after, options), { code: "FORM_COVERAGE" });
    assert.throws(() => boundaryRun(7, after, { signals: [signal], gap: true }), { code: "REQUEST_COVERAGE" });
    const malformed = { resource: resource(), timestamp: at(boundary + (after ? 100 : -100)),
      jsonPayload: { ...event, acceptedAt: "invalid" } };
    assert.throws(() => boundaryRun(7, after, { signals: [signal], entries: [malformed] }),
      { code: "RECEIPT_FAILURE" });
  }
});
