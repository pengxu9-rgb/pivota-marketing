// Only the private reporting host runs these commands. Never forward a child's
// stdout, stderr, query, environment or error object to a user or CI log.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkCohort, countInquiries } from "./partner-report.mjs";

const exporters = {
  developer: "../../pivota-agents-portal/scripts/sandbox-activation.mjs",
  merchant: "../../pivota-merchants-portal/scripts/merchant-activation.mjs",
};

function read(command, args, env) {
  return JSON.parse(execFileSync(command, args, {
    encoding: "utf8", stdio: "pipe", timeout: 360_000, maxBuffer: 16 * 1024 * 1024, env,
  }));
}

export function portalRow(portal, period, row) {
  checkCohort(portal, row, period, true);
  const fields = portal === "developer"
    ? ["linked", "searched", "activated24h", "activated", "anonymousSearches"]
    : ["connected24h", "connected", "synced24h", "synced", "diagnostics"];
  return Object.fromEntries(["start", "end", "newAccounts", ...fields].map(k => [k, row[k]]));
}

export function exportPortal(portal, period, env = process.env, query = read) {
  const needed = portal === "developer"
    ? ["PROD_PGSERVICE", "SANDBOX_PGSERVICE", "QA_USER_IDS", "COVERAGE_START", "COVERAGE_END"]
    : ["MERCHANT_PGSERVICE"];
  if (!needed.every(k => env[k]?.trim())) throw new Error("Missing reporting configuration");
  const script = fileURLToPath(new URL(exporters[portal], import.meta.url));
  const options = { ...env };
  delete options.MERCHANT_PGSERVICE;
  delete options.MARKETING_RECEIPTS_FROM;
  if (portal === "merchant") {
    options.PGSERVICE = env.MERCHANT_PGSERVICE;
    for (const name of ["PROD_PGSERVICE", "SANDBOX_PGSERVICE", "QA_USER_IDS", "COVERAGE_START", "COVERAGE_END"]) {
      delete options[name];
    }
  }
  return portalRow(portal, period, query(process.execPath, [script, "--week", period.start], options));
}

const project = "pivota-prod";
const service = 'resource.type="cloud_run_revision" AND resource.labels.service_name="marketing"';
const day = 86_400_000;

const hour = day / 24;
const iso = ms => new Date(ms).toISOString();
const between = (start, end) => 'timestamp >= "' + iso(start) + '" AND timestamp < "' + iso(end) + '"';
const requests = 'log_id("run.googleapis.com/requests")';
const revisionFields = "timestamp,resource.labels.revision_name";

// No user-controlled text, query or provider error is safe to return to the brief.
function fail(code) {
  throw Object.assign(new Error("Unverified inquiry evidence"), { code });
}

function logReader(query) {
  const run = (args, format) => query("gcloud", ["logging", ...args, "--project=" + project, "--quiet", format]);
  return {
    describe: (...args) => run(args, "--format=json"),
    rows(filter, fields, limit, code) {
      const result = run(["read", service + " AND " + filter, "--limit=" + (limit + 1)], "--format=json(" + fields + ")");
      if (!Array.isArray(result) || result.length > limit) fail(code);
      return result;
    },
    receipts(filter) {
      return run(["read", service + " AND " + filter, "--freshness=30d"],
        "--format=json(jsonPayload.event,jsonPayload.acceptedAt,jsonPayload.reference,resource.labels.revision_name)");
    },
  };
}

function checkRouting(log, age) {
  const sink = log.describe("sinks", "describe", "_Default");
  const bucket = log.describe("buckets", "describe", "_Default", "--location=global");
  const auditOnly = /^NOT LOG_ID\("(?:cloud|external)audit\.googleapis\.com\/(?:activity|system_event|access_transparency)"\)$/;
  if (bucket.lifecycleState !== "ACTIVE" || !(Number(bucket.retentionDays) * day > age) ||
      sink.destination !== "logging.googleapis.com/projects/pivota-prod/locations/global/buckets/_Default" ||
      sink.disabled || sink.exclusions?.some(e => !e.disabled) ||
      (sink.filter && !sink.filter.split(/\s+AND\s+/).every(f => auditOnly.test(f.trim())))) {
    throw new Error("Verify marketing log coverage");
  }
}

function observed(row, start, end, code) {
  const ms = Date.parse(row?.timestamp);
  if (typeof row?.timestamp !== "string" || !row.timestamp.endsWith("Z") || !(ms >= start && ms < end)) fail(code);
  return ms;
}

function revision(row, code) {
  const name = row?.resource?.labels?.revision_name;
  if (typeof name !== "string" || !/^marketing-[a-z0-9-]+$/.test(name)) fail(code);
  return name;
}

// The five Cloud Run release numbers from the first covered day predate
// instrumentation. Their exception applies only to independently quiet traffic.
const legacy = name => /^marketing-0003[5-9]-[a-z0-9]{3}$/.test(name);
const slot = (name, ms) => name + "/" + Math.floor(ms / hour);

function checkTraffic(log, start, end) {
  const active = new Set();
  for (let at = start; at < end; at += day) {
    const hours = new Set();
    const rows = log.rows(requests + " AND " + between(at, at + day), revisionFields, 50_000, "REQUEST_COVERAGE");
    for (const row of rows) {
      const ms = observed(row, at, at + day, "REQUEST_COVERAGE");
      const name = revision(row, "REQUEST_COVERAGE");
      hours.add(Math.floor(ms / hour));
      if (!legacy(name)) active.add(slot(name, ms));
    }
    if (hours.size !== 24) fail("REQUEST_COVERAGE");
  }

  const { pulses, outcomes } = readSignals(log, start, end);
  for (const key of active) if (!pulses.has(key)) fail("APPLICATION_COVERAGE");
  return { active, outcomes };
}

function readSignals(log, start, end) {
  const markers = log.rows('log_id("run.googleapis.com/stdout") AND ' + between(start, end) +
    ' AND (jsonPayload.event="channel_inquiry_heartbeat" OR jsonPayload.event="demo_non_channel_accepted")',
    revisionFields + ",jsonPayload.event", 10_000, "APPLICATION_COVERAGE");
  const pulses = new Set();
  const outcomes = [];
  const seen = new Set();
  for (const marker of markers) {
    const ms = observed(marker, start, end, "APPLICATION_COVERAGE");
    const name = revision(marker, "APPLICATION_COVERAGE");
    if (marker.jsonPayload?.event === "channel_inquiry_heartbeat") pulses.add(slot(name, ms));
    else if (marker.jsonPayload?.event === "demo_non_channel_accepted") {
      const key = name + "/" + ms;
      if (seen.has(key)) fail("FORM_COVERAGE");
      seen.add(key);
      outcomes.push({ name, ms });
    } else fail("APPLICATION_COVERAGE");
  }
  return { pulses, outcomes };
}

// Cloud Run timestamps requests at start. Include the preceding hour (the
// maximum service timeout). Match accepted outcomes to the same revision
// inside the observed request duration, allowing one second of clock skew.
// The URL is filtered by Logging and is never returned to the reporter.
function readForms(log, start, end) {
  const form = requests + ' AND httpRequest.requestMethod="POST" AND ' + between(start, end) +
    ' AND (httpRequest.requestUrl =~ "(?i)^(https?://[^/]+)?/+(api/+demo([/?#]|$)|[^?#]*%|[^?#]*[.][.]/)"' +
    ' OR NOT httpRequest.requestUrl:*)';
  const rows = log.rows(form, "timestamp,httpRequest.status,httpRequest.latency,resource.labels.revision_name",
    10_000, "FORM_COVERAGE");
  const forms = [];
  for (const row of rows) {
    const ms = observed(row, start, end, "FORM_COVERAGE");
    const name = revision(row, "FORM_COVERAGE");
    // Only pre-delivery validation failures return 400 from this handler.
    if (row.httpRequest?.status === 400) continue;
    const elapsed = row.httpRequest?.latency;
    if (typeof elapsed !== "string" || !/^\d+(?:\.\d{1,9})?s$/.test(elapsed)) fail("FORM_COVERAGE");
    const duration = Math.ceil(Number(elapsed.slice(0, -1)) * 1000);
    if (duration > hour) fail("FORM_COVERAGE");
    forms.push({ name, ms, finish: ms + duration, status: row.httpRequest.status });
  }
  return forms;
}

function checkForms(log, start, end, { active, outcomes }, seen) {
  const forms = readForms(log, start - hour, end);
  const pending = forms.filter(row => row.finish + 1 >= start);
  for (const row of pending) {
    if (row.status !== 200 || legacy(row.name) ||
        (row.ms >= start && !active.has(slot(row.name, row.ms)))) fail("FORM_COVERAGE");
  }

  // A neighboring outcome can explain a crossing POST only if no other form
  // could have generated it. An unpaired in-window outcome always fails.
  const eligible = new Set(pending);
  function reconcile(events, adjacent = false) {
    for (const event of events) {
      const matches = forms.filter(row => row.name === event.name &&
        row.ms - 1000 <= event.ms && event.ms <= row.finish + 1000);
      const target = matches.find(row => eligible.has(row));
      if (!target && adjacent) continue;
      if (!target || matches.length !== 1 || target.matched) fail("FORM_COVERAGE");
      if (adjacent && (event.ms < start ? target.ms >= start : target.finish < end)) fail("FORM_COVERAGE");
      target.matched = true;
    }
  }
  reconcile(outcomes);
  // Only read across a boundary when an unresolved form actually spans it.
  // Pull potential competitors from the adjacent side before matching.
  function adjacent(from, until, prior) {
    const extra = readSignals(log, from, until).outcomes;
    readReceipts(log, from, until, extra, seen);
    if (!extra.length) fail("FORM_COVERAGE");
    const competitors = prior ? readForms(log, from - hour - 1000, start - hour)
      : readForms(log, end, until + 1000);
    forms.push(...competitors);
    reconcile(extra, true);
  }
  if (pending.some(row => !row.matched && row.ms < start)) adjacent(start - hour, start, true);
  if (pending.some(row => !row.matched && row.finish >= end)) adjacent(end, end + hour, false);
  if (pending.some(row => !row.matched)) fail("FORM_COVERAGE");
}

function readReceipts(log, start, end, outcomes, seen) {
  const logged = between(start, end);
  log.rows(logged + ' AND (textPayload:"Could not record channel inquiry" OR textPayload:"channel_inquiry_received"' +
    ' OR textPayload:"demo_non_channel_accepted" OR (jsonPayload.event="channel_inquiry_received" AND NOT jsonPayload.acceptedAt:*))',
    "timestamp", 0, "RECEIPT_FAILURE");
  // Match by log time as well as acceptance time to catch malformed and delayed records.
  const accepted = 'jsonPayload.acceptedAt >= "' + iso(start) + '" AND jsonPayload.acceptedAt < "' + iso(end) + '"';
  const entries = log.receipts('jsonPayload.event="channel_inquiry_received" AND ((' + logged + ') OR (' + accepted + '))');
  if (!Array.isArray(entries)) fail("RECEIPT_FAILURE");
  const receipts = [];
  for (const row of entries) {
    const { event, acceptedAt, reference } = row?.jsonPayload ?? {};
    if (event !== "channel_inquiry_received" || typeof acceptedAt !== "string" ||
        !Number.isFinite(Date.parse(acceptedAt)) || iso(Date.parse(acceptedAt)) !== acceptedAt) fail("RECEIPT_FAILURE");
    if (acceptedAt < iso(start) || acceptedAt >= iso(end)) continue;
    const name = revision(row, "RECEIPT_FAILURE");
    const prior = seen.get(reference);
    if (prior && (prior.name !== name || prior.acceptedAt !== acceptedAt)) fail("RECEIPT_FAILURE");
    if (!prior) outcomes.push({ name, ms: Date.parse(acceptedAt) });
    seen.set(reference, { name, acceptedAt });
    receipts.push({ event, acceptedAt, reference });
  }
  try { countInquiries(receipts, [], { start: iso(start), end: iso(end) }); }
  catch { fail("RECEIPT_FAILURE"); }
  return receipts;
}

// Use the same per-day coverage checks for daily and Sunday. No partial
// week, missing read or unmatched form may silently become a verified zero.
export function exportReceipts(period, now, query = read) {
  const start = Date.parse(period.start);
  const end = Date.parse(period.end);
  if (!Number.isFinite(now) || !Number.isFinite(start) || !Number.isFinite(end) ||
      iso(start).slice(0, 10) !== period.start || iso(end).slice(0, 10) !== period.end ||
      ![day, 7 * day].includes(end - start) || now < end + hour || now - (start - 2 * hour - 1000) >= 30 * day) {
    throw new Error("Outside receipt window");
  }
  const log = logReader(query);
  checkRouting(log, now - (start - 2 * hour - 1000));
  const traffic = checkTraffic(log, start, end);
  const seen = new Map();
  const receipts = readReceipts(log, start, end, traffic.outcomes, seen);
  checkForms(log, start, end, traffic, seen);
  return receipts;
}
