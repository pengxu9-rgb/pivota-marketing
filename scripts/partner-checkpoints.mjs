// Offline comparison of the three signup weeks. Only read explicit reports,
// never query a service, import a .env or include raw URLs/receipts in output.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { checkCohort, fraction, loadWeek, readInput, week } from "./partner-report.mjs";

const names = ["Baseline", "Week 2", "Week 4"];

export function schedule(baseline) {
  let start = baseline;
  return names.map(label => {
    const period = week(start);
    const mature = week(period.end).end;
    if (start.startsWith("0000") || mature <= period.end) throw new Error("Expected a four-digit UTC year");
    start = mature;
    return { ...period, label, mature };
  });
}

function readCheckpoints(baseline, directory, today) {
  const entries = new Set(readdirSync(directory));
  if ([...entries].some(name => /^(developer|merchant|inquiries|reviews|discovery-[\w.-]+)\.json$/.test(name))) {
    throw new Error("Put weekly inputs under their UTC start date");
  }
  const periods = schedule(baseline).map(period => {
    const data = entries.has(period.start)
      ? loadWeek(period, join(directory, period.start)) : { discovery: new Map() };
    // A labeled template may already exist for the next round. Only a
    // completed search or answer constitutes an observation.
    for (const [id, { scores }] of data.discovery) {
      if (!scores.some(s => s.searches || s.trials)) data.discovery.delete(id);
    }
    if (today < period.start && data.discovery.size) throw new Error("Discovery week has not started");
    if (today < period.end && data.inquiries) throw new Error("Wait for the full week of receipts");
    return { ...period, ...data };
  });
  for (const portal of ["developer", "merchant"]) {
    const batch = readInput(directory, portal + "-checkpoints.json");
    if (batch !== undefined) {
      if (batch?.baseline !== baseline || !Array.isArray(batch.cohorts) ||
          !batch.cohorts.length || batch.cohorts.length > periods.length) {
        throw new Error("Invalid checkpoint file or baseline");
      }
      batch.cohorts.forEach((data, i) => {
        const period = periods[i];
        checkCohort(portal, data, period, true);
        if (period[portal]) throw new Error("Use one source per portal and week");
        period[portal] = data;
      });
    }
    if (periods.some(p => p[portal] && today < p.mature)) throw new Error("Incomplete signup cohort");
  }
  if (!periods.some(p => p.developer || p.merchant || p.inquiries || p.discovery.size)) {
    throw new Error("No observations for these checkpoints");
  }
  return periods;
}

// Keep counts, denominators and coverage until the final rendering step.
// A blank trial slot is unobserved. A completed trial with no citation is a zero.
const rate = (n, d, complete = true) => {
  if (n === undefined) return;
  return { text: fraction(n, d), value: d && complete ? 100 * n / d : undefined };
};
const count = n => ({ text: String(n) });

function comparison(label, cells) {
  const base = cells[0]?.value;
  const columns = cells.map((cell, i) => {
    if (!cell) return "Unavailable";
    if (!i || cell.value === undefined || base === undefined) return cell.text;
    const delta = Number((cell.value - base).toFixed(1));
    return cell.text + " (" + (delta > 0 ? "+" : "") + delta.toFixed(1) + " pp)";
  });
  return "| " + [label, ...columns].join(" | ") + " |";
}

function section(lines, title, periods, rows, select, ready) {
  lines.push("", "## " + title, "", "| Measure | " + periods.map(p => p.label).join(" | ") + " |",
    "| --- |" + " --- |".repeat(periods.length));
  for (const [name, measure] of rows) {
    lines.push(comparison(name, periods.map(p => {
      if (!ready(p)) return { text: "Pending" };
      const record = select(p);
      return record && measure(record);
    })));
  }
}

function discoverySections(lines, periods, today) {
  const engines = new Map(periods.flatMap(p => [...p.discovery].map(([id, batch]) => [id, batch.key])));
  if (!engines.size) lines.push("", "## Discovery", "", "No search or AI observations supplied.");
  for (const [id, key] of engines) {
    const scores = periods.map(p => p.discovery.get(id)?.scores);
    for (const [index, first] of scores.find(Boolean).entries()) {
      const rows = [];
      if (scores.some(s => s?.[index].searches)) {
        rows.push(["Top five", s => rate(s.found, s.searches, s.searches === 4)],
          ["Preferred page", s => rate(s.preferred, s.searches, s.searches === 4)]);
      }
      if (scores.some(s => s?.[index].trials)) {
        rows.push(["AI trials", s => count(s.trials + "/12")],
          ["Mentioned", s => rate(s.mentioned, s.trials, s.trials === 12)],
          ["Direct citation", s => rate(s.cited, s.trials, s.trials === 12)],
          ["Supported / cited", s => rate(s.supported, s.cited, s.trials === 12)],
          ["Correct next step / discussed", s => rate(s.correct, s.discussed, s.trials === 12)],
          ["Critical error / discussed", s => rate(s.critical, s.discussed, s.trials === 12)]);
        first.byTopic.forEach(({ topic }, i) => rows.push([topic + " citations", s => {
          const t = s.byTopic[i];
          return rate(t.citations, t.trials, t.trials === 3);
        }]));
      }
      if (!rows.length) rows.push(["AI trials", s => count(s.trials + "/12")]);
      section(lines, key + " · " + first.segment, periods, rows,
        p => p.discovery.get(id)?.scores[index], p => p.start <= today);
    }
  }
}

const perAccount = key => data => rate(data[key], data.newAccounts);

export function compare(baseline, directory, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const periods = readCheckpoints(baseline, directory, today);
  const lines = [
    "# Pivota discovery and activation", "",
    "Prepared " + today + " UTC. Each row below covers a separate seven-day signup and inquiry period.", "",
    "| Checkpoint | Week starts | Receipts ready | Activation ready |", "| --- | --- | --- | --- |",
    ...periods.map(p => `| ${p.label} | ${p.start} | ${p.end} | ${p.mature} |`), "",
    "Pending means the observation window is still open or has yet to start. Unavailable means no input. A dash means no denominator.",
    "Changes in percentage points (pp) use the baseline. Discovery changes require complete observations for that measure in both periods.",
  ];
  return appendMeasures(lines, today, periods);
}

// The rolling report uses different weeks for each source. Reuse exactly
// the same labels, denominators and comparability thresholds in both views.
export function appendMeasures(lines, today, discovery, activation = discovery, receipts = discovery) {
  discoverySections(lines, discovery, today);
  section(lines, "Developer accounts", activation, [
    ["New accounts", s => count(s.newAccounts)],
    ["Linked a sandbox agent", perAccount("linked")],
    ["Search with matches", perAccount("searched")],
    ["Completed simulation within 24 hours", perAccount("activated24h")],
    ["Completed simulation within 7 days", perAccount("activated")],
    ["Completed / searched", s => rate(s.activated, s.searched)],
    ["Anonymous search calls (separate)", s => count(s.anonymousSearches)],
  ], p => p.developer, p => p.mature <= today);
  section(lines, "Merchant accounts", activation, [
    ["New accounts", s => count(s.newAccounts)],
    ["Connected within 24 hours", perAccount("connected24h")],
    ["Connected within 7 days", perAccount("connected")],
    ["Synced within 24 hours", perAccount("synced24h")],
    ["Synced within 7 days", perAccount("synced")],
    ["Synced / connected", s => rate(s.synced, s.connected)],
    ["URL diagnostics (may overlap)", perAccount("diagnostics")],
  ], p => p.merchant, p => p.mature <= today);
  // A qualified partner can still progress to a test. Review data lacks an
  // observation cutoff, so even fully reviewed weeks can differ in age.
  section(lines, "Channel inquiries", receipts, [
    ["Received", s => count(s.received)],
    ["Awaiting review", s => count(s.received - s.reviewed)],
    ["Qualified / reviewed", s => rate(s.qualified, s.reviewed, false)],
    ["Tested / qualified", s => rate(s.tested, s.qualified, false)],
  ], p => p.inquiries, p => p.end <= today);
  lines.push("", "Portal rates use new accounts unless the row names another denominator. Inquiry stages reflect the latest reviews supplied. Follow-up time can vary, so these rates have no change estimate.",
    "These observations do not link a signup to an AI answer or establish that the guides caused a change.");
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 4) throw new Error();
    console.log(compare(process.argv[2], process.argv[3]));
  } catch {
    console.error("Comparison unavailable. Use node scripts/partner-checkpoints.mjs YYYY-MM-DD INPUT_DIRECTORY. Check dates, nonempty observations, file locations and duplicate sources in docs/partner-report.md.");
    process.exitCode = 1;
  }
}
