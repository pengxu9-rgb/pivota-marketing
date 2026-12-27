// Local-only weekly report. Read only the files listed in docs/partner-report.md.
// Never print an inquiry reference, URL, account identifier or raw input line.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { scoreDiscovery, template } from "./discovery.mjs";

export function week(start) {
  const date = new Date(start);
  if (typeof start !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(date.getTime()) || !date.toISOString().startsWith(start)) {
    throw new Error("Use a UTC week start in YYYY-MM-DD format");
  }
  date.setUTCDate(date.getUTCDate() + 7);
  return { start, end: date.toISOString().slice(0, 10) };
}

export const fraction = (n, d) => d ? `${n}/${d} (${(n * 100 / d).toFixed(1)}%)` : "—";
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

export function checkCohort(portal, data, period, extended = false) {
  if (data?.start !== period.start || data.end !== period.end) throw new Error("Report sources must cover the same UTC week");
  const isDeveloper = portal === "developer";
  const extra = isDeveloper ? ["linked", "activated24h"] : ["connected24h", "synced24h"];
  const enhanced = extended || extra.some(key => Object.hasOwn(data, key));
  const fields = isDeveloper ? ["searched", "activated", "anonymousSearches"] : ["connected", "synced", "diagnostics"];
  if (enhanced) fields.push(...extra);
  const valid = ["newAccounts", ...fields].every(key => Number.isSafeInteger(data[key]) && data[key] >= 0);
  const ordered = isDeveloper
    ? data.activated <= data.searched && data.searched <= data.newAccounts &&
      (!enhanced || (data.activated24h <= data.activated && data.searched <= data.linked && data.linked <= data.newAccounts))
    : data.synced <= data.connected && data.connected <= data.newAccounts && data.diagnostics <= data.newAccounts &&
      (!enhanced || (data.synced24h <= data.synced && data.synced24h <= data.connected24h && data.connected24h <= data.connected));
  if (!valid || !ordered) throw new Error("Expected valid portal counts and an ordered activation funnel");
}

export function readInput(directory, name) {
  const file = join(directory, name);
  try { return JSON.parse(readFileSync(file, "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return undefined;
    throw new Error("Cannot read report input as JSON");
  }
}

// Both reports use exactly the same denominators, receipt deduplication and answer scoring.
export function loadWeek(period, directory) {
  const read = name => readInput(directory, name);
  const discovery = new Map();
  const entries = readdirSync(directory);
  if (entries.includes("developer-checkpoints.json") || entries.includes("merchant-checkpoints.json")) {
    throw new Error("Keep combined portal exports at the comparison root, outside weekly folders");
  }
  const files = entries.filter(name => /^discovery-[\w.-]+\.json$/.test(name)).sort();
  for (const name of files) {
    const batch = read(name);
    if (batch?.start !== period.start || batch.end !== period.end) throw new Error("Report sources must cover the same UTC week");
    const scores = scoreDiscovery(batch);
    const key = [batch.engine, batch.market].join(" · ");
    if (discovery.has(key.toLowerCase())) throw new Error("Duplicate engine and market");
    discovery.set(key.toLowerCase(), { key, scores });
  }
  const developer = read("developer.json");
  const merchant = read("merchant.json");
  if (developer !== undefined) checkCohort("developer", developer, period);
  if (merchant !== undefined) checkCohort("merchant", merchant, period);
  const receipts = read("inquiries.json");
  const reviews = read("reviews.json");
  let inquiries;
  if (receipts !== undefined || reviews !== undefined) {
    if (!Array.isArray(receipts) || (reviews !== undefined && !Array.isArray(reviews))) throw new Error("Check inquiry and review arrays");
    inquiries = countInquiries(receipts, reviews ?? [], period);
  }
  return { discovery, developer, merchant, inquiries };
}

export function weeklyReport(start, directory) {
  const period = week(start);
  const { discovery, developer, merchant, inquiries } = loadWeek(period, directory);
  const lines = [
    `# Pivota discovery and integration · ${start}`, "",
    `UTC week ending before ${period.end}. A dash means no denominator. Missing sources are marked unavailable.`,
    "", "## Discovery", "",
  ];
  if (!discovery.size) lines.push("Unavailable");
  for (const { key, scores } of discovery.values()) {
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

  lines.push("", "## First seven days after signup", "");
  if (developer) {
    lines.push(`- Developer accounts · ${developer.newAccounts} new, ${fraction(developer.searched, developer.newAccounts)} searched the sandbox, ${fraction(developer.activated, developer.newAccounts)} searched then completed a simulation.`,
      `- Anonymous public searches during the week · ${developer.anonymousSearches}`);
  } else lines.push("- Developer accounts · unavailable");
  if (merchant) {
    lines.push(`- Merchant accounts · ${merchant.newAccounts} new, ${fraction(merchant.connected, merchant.newAccounts)} connected, ${fraction(merchant.synced, merchant.newAccounts)} synced.`,
      `- Merchants with a URL diagnostic · ${fraction(merchant.diagnostics, merchant.newAccounts)}. May overlap with syncs.`);
  } else lines.push("- Merchant accounts · unavailable");

  lines.push("", "## Channel inquiries received this week", "");
  if (!inquiries) lines.push("Unavailable");
  else {
    const { received, reviewed, qualified, tested } = inquiries;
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
