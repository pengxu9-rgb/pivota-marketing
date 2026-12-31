// Run only on the private reporting host. Discovery comes from the scheduler's
// independent web and answer trials. HTTP checks are never scored as citations.
import { randomUUID } from "node:crypto";
import {
  existsSync, linkSync, lstatSync, mkdirSync, readFileSync, realpathSync, unlinkSync, writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { checkSites } from "./discovery-health.mjs";
import { scoreDiscovery, template } from "./discovery.mjs";
import { countInquiries, week } from "./partner-report.mjs";
import { appendMeasures } from "./partner-checkpoints.mjs";
import { exportPortal, exportReceipts, portalRow } from "./weekly-sources.mjs";

const baseline = "2026-12-27";
const interval = 7 * 86_400_000;
const engines = { web: "Web search", codex: "Codex web" };
const market = "Unspecified";
const date = ms => new Date(ms).toISOString().slice(0, 10);

export function calendar(now) {
  const index = Math.floor((now.getTime() - Date.parse(baseline)) / interval);
  if (!(index >= 0)) throw new Error("Before baseline");
  const period = i => {
    const start = date(Date.parse(baseline) + i * interval);
    const { end } = week(start);
    return { start, end, mature: week(end).end, label: i ? start : "Baseline " + start };
  };
  // Never substitute an older week when the latest one has missing data.
  const window = lag => [...new Set([0, index - lag - 1, index - lag])].filter(i => i >= 0).map(period);
  // Two consecutive missed runs must not strand a week while logs still exist.
  const backlog = [4, 3, 2, 1].map(lag => index - lag).filter(i => i >= 0).map(period);
  return { current: period(index), discovery: window(0), receipts: window(1), activation: window(2), backlog };
}

function privateDir(root, ...parts) {
  let path = root;
  for (const part of ["", ...parts]) {
    if (part) {
      path = join(path, part);
      if (!existsSync(path)) mkdirSync(path, { mode: 0o700 });
    }
    const stat = lstatSync(path);
    if (!stat.isDirectory() || stat.mode & 0o077) throw new Error("Use a private directory");
  }
  return path;
}

function storage(path) {
  const root = privateDir(realpathSync(path));
  for (let p = root; p !== dirname(p); p = dirname(p)) {
    if (existsSync(join(p, ".git"))) throw new Error("Keep reports outside source control");
  }
  return root;
}

function read(path) {
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (!info) return;
  if (!info.isFile() || info.mode & 0o077) throw new Error("Expected private file");
  return JSON.parse(readFileSync(path, "utf8"));
}

// An interrupted run may leave a temporary file but never a partial snapshot.
// Concurrent or repeated runs cannot overwrite a previous observation.
function save(path, text) {
  const tmp = path + "." + randomUUID() + ".tmp";
  writeFileSync(tmp, text, { mode: 0o600, flag: "wx" });
  try { linkSync(tmp, path); } finally { unlinkSync(tmp); }
}

const file = key => "discovery-" + key + ".json";

export function plan(directory, now = new Date()) {
  const root = storage(directory);
  const { current: { start, end } } = calendar(now);
  const tasks = [];
  for (const [key, engine] of Object.entries(engines)) {
    const frozen = read(join(privateDir(root, "weeks", start), file(key)));
    if (frozen !== undefined) {
      if (!observations(frozen, { start, end }, key).complete) throw new Error("Invalid snapshot");
      continue;
    }
    const path = join(privateDir(root, "drafts", start), file(key));
    if (read(path) === undefined) save(path, JSON.stringify({ ...template(start, end), engine, market }, null, 2));
    tasks.push(file(key));
  }
  return { start, end, tasks, prompts: template(start, end).questions.map(q => q.prompt) };
}

function observations(row, period, key) {
  if (row.start !== period.start || row.end !== period.end || row.engine !== engines[key] || row.market !== market) {
    throw new Error("Mismatched discovery sheet");
  }
  const scores = scoreDiscovery(row);
  const web = key === "web";
  if (scores.some(s => web ? s.trials : s.searches)) throw new Error("Mixed discovery modes");
  return {
    complete: scores.every(s => web ? s.searches === 4 : s.trials === 12),
    observed: scores.some(s => s.searches || s.trials),
    key: row.engine + " · " + market, scores,
  };
}

function discoveryWeek(root, period, current, warnings) {
  const discovery = new Map();
  for (const key of Object.keys(engines)) {
    const archive = join(privateDir(root, "weeks", period.start), file(key));
    try {
      const stored = read(archive);
      const row = stored === undefined && current === period.start
        ? read(join(privateDir(root, "drafts", period.start), file(key))) : stored;
      const batch = observations(row, period, key);
      if (batch.observed) discovery.set(key, batch);
      if (!batch.complete) throw new Error("Incomplete sheet");
      if (stored === undefined && current === period.start) save(archive, JSON.stringify(row));
    } catch {
      warnings.push(engines[key] + " · " + period.start + " · missing, incomplete or invalid observations");
    }
  }
  return { ...period, discovery };
}

function snapshot(folder, name, collect) {
  const path = join(folder, name + ".json");
  const existing = read(path);
  if (existing !== undefined) return existing;
  const value = collect();
  save(path, JSON.stringify(value));
  return value;
}

function settings(root) {
  const local = read(join(root, "reporting.json")) ?? {};
  const env = { ...process.env };
  for (const name of ["MERCHANT_PGSERVICE", "PROD_PGSERVICE", "SANDBOX_PGSERVICE", "SANDBOX_PROJECT",
    "QA_USER_IDS", "COVERAGE_START", "COVERAGE_END", "MARKETING_RECEIPTS_FROM"]) {
    if (typeof local[name] === "string") env[name] = local[name];
  }
  return env;
}

export async function run(directory, {
  now = new Date(), sites = checkSites, receipts = exportReceipts, portal = exportPortal,
} = {}) {
  const root = storage(directory);
  const env = settings(root);
  const { current, discovery, activation, receipts: inquiries, backlog } = calendar(now);
  const today = date(now);
  const warnings = [];
  const weeks = discovery.map(p => discoveryWeek(root, p, current.start, warnings));
  const due = rows => rows.concat(backlog.filter(p => !rows.some(row => row.start === p.start)));
  const ready = end => {
    if (now.getTime() < Date.parse(end) + 3_600_000) throw new Error("Allow for ingestion");
  };
  for (const p of due(inquiries)) {
    if (today < p.end) continue;
    const folder = privateDir(root, "weeks", p.start);
    try {
      const received = snapshot(folder, "inquiries", () => {
        ready(p.end);
        if (week(env.MARKETING_RECEIPTS_FROM).start > p.start) throw new Error("Unverified release");
        return receipts(p, now.getTime());
      });
      const reviews = read(join(folder, "reviews.json"));
      if (!Array.isArray(received) || (reviews !== undefined && !Array.isArray(reviews))) throw new Error();
      p.inquiries = countInquiries(received, reviews ?? [], p);
    } catch (error) {
      // Never include provider output, log fields or reviewer input in reports.
      const next = new Map([
        ["REQUEST_COVERAGE", "check request logs for every UTC hour"],
        ["APPLICATION_COVERAGE", "check hourly application heartbeats by serving revision"],
        ["FORM_COVERAGE", "reconcile demo submissions and recorded outcomes"],
        ["RECEIPT_FAILURE", "check for failed or malformed inquiry receipts"],
        ["ETIMEDOUT", "retry the timed-out inquiry read"],
      ]).get(error?.code) ?? "verify log coverage, permissions and review files";
      warnings.push("Channel inquiries · " + p.start + " · " + next);
    }
  }
  for (const p of due(activation)) {
    if (today < p.mature) continue;
    const folder = privateDir(root, "weeks", p.start);
    for (const key of ["developer", "merchant"]) {
      try {
        const row = snapshot(folder, key, () => {
          ready(p.mature);
          return portalRow(key, p, portal(key, p, env));
        });
        p[key] = portalRow(key, p, row);
      } catch {
        warnings.push((key === "developer" ? "Developer" : "Merchant") + " · " + p.start +
          " · verify read-only profiles, coverage and export");
      }
    }
  }
  const health = await sites();
  for (const { host, failed } of health) {
    if (failed.length) warnings.push(host + " · check " + failed.join(", "));
  }
  const lines = [
    "# Weekly GEO, AEO and partner activation", "",
    "Collected " + now.toISOString() + " · " + (warnings.length ? "Needs attention" : "All due checks passed"), "",
    ...warnings.map(message => "- " + message),
    "", ...(!env.PROD_PGSERVICE || !env.SANDBOX_PGSERVICE || !env.QA_USER_IDS || !env.COVERAGE_START || !env.COVERAGE_END
      ? ["Developer export needs read-only profiles, QA exclusions and verified coverage."] : []),
    ...(!env.MERCHANT_PGSERVICE ? ["Merchant export needs a read-only replica profile."] : []),
    ...(!env.MARKETING_RECEIPTS_FROM ? ["Set the verified first day for marketing receipts."] : []),
    "", "| Source | Latest week starting in UTC | First complete data due |", "| --- | --- | --- |",
    "| Web searches and AI answers | " + current.start + " | " + baseline + " |",
    "| Channel inquiries | " + inquiries.at(-1).start + " | " + inquiries[0].end + " |",
    "| Signup cohorts | " + activation.at(-1).start + " | " + activation[0].mature + " |", "",
    "Each column identifies the first day of a seven-day week. Partner activation gets another seven days of follow-up. Pending means the window is open. Unavailable means evidence is missing. A dash means no denominator.",
    "", "Changes in percentage points compare complete samples with the baseline. Named and unbranded questions are scored separately.",
    "", "## Public discovery checks", "",
    ...health.map(({ host, passed, failed }) => "- " + host + " · " + passed.length + "/" +
      (passed.length + failed.length) + " public files and pages passed"),
    "", "These checks measure access to the guides, llms.txt, robots.txt and sitemaps. Only explicit answer links count as citations.",
  ];
  const report = appendMeasures(lines, today, weeks, activation, inquiries);
  const name = now.toISOString().replaceAll(":", "-") + ".md";
  save(join(privateDir(root, "reports"), name), report + "\n");
  return { name, report, warnings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [, , command, root] = process.argv;
    if (process.argv.length !== 4 || !["plan", "run"].includes(command)) throw new Error();
    if (command === "plan") console.log(JSON.stringify(plan(root), null, 2));
    else {
      const result = await run(root);
      console.log("reports/" + result.name + "\n\n" + result.report);
      if (result.warnings.length) process.exitCode = 2;
    }
  } catch {
    console.error("Weekly report failed. Check command, private file permissions and configuration in docs/weekly-reporting.md.");
    process.exitCode = 1;
  }
}
