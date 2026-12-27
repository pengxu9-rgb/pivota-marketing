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

// A successful query returning [] is insufficient. Verify retention, routing
// and activity across the week before accepting any count, including zero.
export function exportReceipts(period, now, query = read) {
  const start = Date.parse(period.start);
  if (now < Date.parse(period.end) || now - start >= 30 * day) throw new Error("Outside receipt window");
  const logs = (...args) => query("gcloud", ["logging", ...args, "--project=" + project, "--quiet",
    args.includes("--limit=1") ? "--format=json(timestamp)" : "--format=json"]);
  const sink = logs("sinks", "describe", "_Default");
  const bucket = logs("buckets", "describe", "_Default", "--location=global");
  const auditOnly = /^NOT LOG_ID\("(?:cloud|external)audit\.googleapis\.com\/(?:activity|system_event|access_transparency)"\)$/;
  if (bucket.lifecycleState !== "ACTIVE" || !(Number(bucket.retentionDays) * day > now - start) ||
      sink.destination !== "logging.googleapis.com/projects/pivota-prod/locations/global/buckets/_Default" ||
      sink.disabled || sink.exclusions?.some(e => !e.disabled) ||
      (sink.filter && !sink.filter.split(/\s+AND\s+/).every(f => auditOnly.test(f.trim())))) {
    throw new Error("Verify marketing log coverage");
  }
  for (let at = start; at < Date.parse(period.end); at += day) {
    const window = ' AND timestamp >= "' + new Date(at).toISOString() +
      '" AND timestamp < "' + new Date(at + day).toISOString() + '"';
    const sample = logs("read", service + window, "--limit=1");
    const time = Date.parse(sample[0]?.timestamp);
    if (!(time >= at && time < at + day)) throw new Error("Missing marketing heartbeat");
  }
  const logged = 'timestamp >= "' + period.start + 'T00:00:00Z" AND timestamp < "' + period.end + 'T00:00:00Z"';
  const window = " AND " + logged;
  const stdout = logs("read", service + window + ' AND log_id("run.googleapis.com/stdout")', "--limit=1");
  if (!Array.isArray(stdout) || !stdout.length) throw new Error("Missing application log stream");
  const failed = logs("read", service + window +
    ' AND (textPayload:"Could not record channel inquiry" OR textPayload:"channel_inquiry_received"' +
    ' OR (jsonPayload.event="channel_inquiry_received" AND NOT jsonPayload.acceptedAt:*))', "--limit=1");
  if (!Array.isArray(failed) || failed.length) throw new Error("Receipt logging failed");
  // Include in-week logs even when acceptedAt is malformed. Delayed records
  // belong to the week of acceptance, regardless of log ingestion time.
  const accepted = 'jsonPayload.acceptedAt >= "' + period.start + 'T00:00:00.000Z"' +
    ' AND jsonPayload.acceptedAt < "' + period.end + 'T00:00:00.000Z"';
  const entries = logs("read", service + ' AND jsonPayload.event="channel_inquiry_received"' +
    " AND ((" + logged + ") OR (" + accepted + "))", "--freshness=30d");
  const receipts = entries.map(({ jsonPayload: { event, acceptedAt, reference } }) => {
    if (typeof acceptedAt !== "string" || !Number.isFinite(Date.parse(acceptedAt)) ||
        new Date(acceptedAt).toISOString() !== acceptedAt) throw new Error("Invalid receipt timestamp");
    return { event, acceptedAt, reference };
  }).filter(row => row.acceptedAt >= period.start && row.acceptedAt < period.end);
  countInquiries(receipts, [], period);
  return receipts;
}
