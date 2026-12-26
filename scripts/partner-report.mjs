// Local-only weekly report. Read only the files listed in docs/partner-report.md.
// Never print an inquiry reference, URL, account identifier or raw input line.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { scoreDiscovery, template } from "./discovery.mjs";

export function week(start) {
  const date = new Date(start);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || Number.isNaN(date.getTime()) || !date.toISOString().startsWith(start)) {
    throw new Error("Use a UTC week start in YYYY-MM-DD format");
  }
  date.setUTCDate(date.getUTCDate() + 7);
  return { start, end: date.toISOString().slice(0, 10) };
}

const fraction = (n, d) => d ? `${n}/${d} (${(n * 100 / d).toFixed(1)}%)` : "—";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
export function countInquiries(receipts, reviews, period) {
  const received = new Map();
  for (const { event, reference, acceptedAt } of receipts) {
    if (event !== "channel_inquiry_received" || typeof reference !== "string" || !uuid.test(reference) ||
        typeof acceptedAt !== "string" || !Number.isFinite(Date.parse(acceptedAt)) || new Date(acceptedAt).toISOString() !== acceptedAt ||
        acceptedAt < period.start || acceptedAt >= period.end) {
      throw new Error("Check channel receipt, reference and UTC week");
    }
    if (received.has(reference) && received.get(reference) !== acceptedAt) throw new Error("Conflicting receipts");
    received.set(reference, acceptedAt);
  }
  const decisions = new Map();
  for (const { reference, stage } of reviews) {
    if (!received.has(reference) || decisions.has(reference) || !["declined", "qualified", "tested"].includes(stage)) {
      throw new Error("Use one current decision per received inquiry");
    }
    decisions.set(reference, stage);
  }
  const stages = [...decisions.values()];
  return {
    received: received.size, reviewed: stages.length,
    qualified: stages.filter(stage => stage !== "declined").length,
    tested: stages.filter(stage => stage === "tested").length,
  };
}

function cohort(source, fields) {
  const [first, second, independent] = fields;
  if (!["newAccounts", ...fields].every(key => Number.isSafeInteger(source[key]) && source[key] >= 0) ||
      source[first] > source.newAccounts || source[second] > source[first] ||
      (independent === "diagnostics" && source.diagnostics > source.newAccounts)) {
    throw new Error("Expected valid portal counts and an ordered activation funnel");
  }
}

export function weeklyReport(start, directory) {
  const period = week(start);
  const read = name => {
    const file = join(directory, name);
    if (!existsSync(file)) return undefined;
    try { return JSON.parse(readFileSync(file, "utf8")); }
    catch { throw new Error("Cannot read report input as JSON"); }
  };
  const dated = name => {
    const data = read(name);
    if (data !== undefined && (data?.start !== period.start || data.end !== period.end)) {
      throw new Error("Report sources must cover the same UTC week");
    }
    return data;
  };
  const lines = [
    `# Pivota discovery and integration · ${start}`, "",
    `UTC week ending before ${period.end}. A dash means no denominator. Missing sources are marked unavailable.`,
    "", "## Discovery", "",
  ];
  const batches = readdirSync(directory).filter(name => /^discovery-[\w.-]+\.json$/.test(name)).sort();
  if (!batches.length) lines.push("Unavailable");
  const seen = new Set();
  for (const name of batches) {
    const batch = dated(name);
    const scores = scoreDiscovery(batch);
    const key = [batch.engine, batch.market].join(" · ");
    if (seen.has(key.toLowerCase())) throw new Error("Duplicate engine and market");
    seen.add(key.toLowerCase());
    lines.push(`### ${key}`, "",
      "| Prompts | Top five | Preferred page | AI trials | Mentions | Direct citations | Supported citations | Correct next step | Critical errors |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const s of scores) {
      const cells = [s.segment, fraction(s.found, s.searches), fraction(s.preferred, s.searches),
        `${s.trials}/12`, fraction(s.mentioned, s.trials), fraction(s.cited, s.trials),
        fraction(s.supported, s.cited), fraction(s.correct, s.discussed), fraction(s.critical, s.discussed)];
      lines.push("| " + cells.join(" | ") + " |");
    }
    for (const score of scores) {
      if (score.trials) lines.push("", score.segment + " citations · " + score.byTopic.map(t =>
        t.topic + " " + fraction(t.citations, t.trials)).join(" · "));
    }
    lines.push("");
  }

  const developer = dated("developer.json");
  const merchant = dated("merchant.json");
  lines.push("", "## First seven days after signup", "");
  if (developer) {
    cohort(developer, ["searched", "activated", "anonymousSearches"]);
    lines.push(`- Developer accounts · ${developer.newAccounts} new, ${fraction(developer.searched, developer.newAccounts)} searched the sandbox, ${fraction(developer.activated, developer.newAccounts)} searched then completed a simulation.`,
      `- Anonymous public searches during the week · ${developer.anonymousSearches}`);
  } else lines.push("- Developer accounts · unavailable");
  if (merchant) {
    cohort(merchant, ["connected", "synced", "diagnostics"]);
    lines.push(`- Merchant accounts · ${merchant.newAccounts} new, ${fraction(merchant.connected, merchant.newAccounts)} connected, ${fraction(merchant.synced, merchant.newAccounts)} synced.`,
      `- Merchants with a URL diagnostic · ${fraction(merchant.diagnostics, merchant.newAccounts)}. May overlap with syncs.`);
  } else lines.push("- Merchant accounts · unavailable");

  lines.push("", "## Channel inquiries received this week", "");
  const receipts = read("inquiries.json");
  const reviews = read("reviews.json");
  if (receipts === undefined && reviews === undefined) lines.push("Unavailable");
  else {
    if (!Array.isArray(receipts) || (reviews !== undefined && !Array.isArray(reviews))) throw new Error("Check inquiry and review arrays");
    const { received, reviewed, qualified, tested } = countInquiries(receipts, reviews ?? [], period);
    lines.push(`- ${received} accepted by the mail provider, ${received - reviewed} awaiting review.`);
    if (reviewed) lines.push(`- Qualified conversations · ${fraction(qualified, reviewed)} reviewed. Integrations tested · ${fraction(tested, qualified)} qualified.`);
    else lines.push("- Qualification and testing · unavailable");
  }
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , first, second] = process.argv;
  try {
    if (first === "template") {
      const { start, end } = week(second);
      console.log(JSON.stringify(template(start, end), null, 2));
    } else {
      if (!second) throw new Error("Use node scripts/partner-report.mjs YYYY-MM-DD INPUT_DIRECTORY");
      console.log(weeklyReport(first, second));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
