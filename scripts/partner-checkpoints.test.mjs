import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { template } from "./discovery.mjs";
import { compare, schedule } from "./partner-checkpoints.mjs";

const baseline = "2024-02-22";
const days = schedule(baseline).map(({ start, end }) => ({ start, end }));
const developer = { newAccounts: 4, linked: 3, searched: 2, activated: 1, activated24h: 1, anonymousSearches: 500 };
const merchant = { newAccounts: 6, connected: 5, synced: 4, diagnostics: 2, connected24h: 3, synced24h: 2 };
const batch = (...counts) => ({ baseline, cohorts: counts.map((fields, i) => ({ ...days[i], ...fields })) });

function inputs(t) {
  const dir = mkdtempSync(join(tmpdir(), "checkpoint-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return {
    dir,
    save(name, data, i) {
      const path = join(dir, i === undefined ? "" : days[i].start, name + ".json");
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, JSON.stringify(data));
    },
    report: (today = "2024-04-04") => compare(baseline, dir, new Date(today)),
  };
}

test("checkpoint windows cross leap days and year boundaries in UTC", () => {
  assert.deepEqual(days.map(p => p.start), [baseline, "2024-03-07", "2024-03-21"]);
  assert.equal(schedule("2026-12-27")[2].mature, "2027-02-07");
  for (const date of ["2025-02-29", "2025-01-1", "0000-01-01", "2025-01-01T00:00:00Z"]) {
    assert.throws(() => schedule(date));
  }
});

test("mature cohorts compare rates to baseline, keeping first-day outcomes and anonymous calls separate", t => {
  const { save, report } = inputs(t);
  save("developer-checkpoints", batch(developer, { ...developer, activated: 2 }, { ...developer, activated: 0, activated24h: 0 }));
  save("merchant-checkpoints", batch(merchant, { ...merchant, synced: 3 }));
  const text = report();
  assert.match(text, /Completed simulation within 7 days \| 1\/4 \(25\.0%\) \| 2\/4 \(50\.0%\) \(\+25\.0 pp\) \| 0\/4 \(0\.0%\) \(-25\.0 pp\)/);
  assert.match(text, /Completed simulation within 24 hours \| 1\/4 .*0\.0 pp/);
  assert.match(text, /Linked a sandbox agent \| 3\/4/);
  assert.match(text, /Anonymous search calls .* \| 500 \| 500 \| 500/);
  assert.match(text, /Connected within 24 hours \| 3\/6/);
  assert.match(text, /Synced within 7 days \| 4\/6 .* \| 3\/6 .* \(-16\.7 pp\) \| Unavailable/);
  assert.match(text, /Synced \/ connected \| 4\/5/);
});

test("missing, pending, empty cohorts and a measured zero remain distinct, including weekly P1 snapshots", t => {
  const { save, report } = inputs(t);
  save("developer", { ...days[0], newAccounts: 0, searched: 0, activated: 0, anonymousSearches: 0 }, 0);
  assert.throws(() => report("2024-03-06T23:59:59.999Z"), /Incomplete/);
  const text = report("2024-03-07T00:00:00Z");
  assert.match(text, /New accounts \| 0 \| Pending \| Pending/);
  assert.match(text, /Linked a sandbox agent \| Unavailable/);
  assert.match(text, /Completed simulation within 7 days \| — \| Pending/);
  assert.match(text, /Synced within 7 days \| Unavailable \| Pending/);
  save("developer", { ...days[2], ...developer }, 2);
  assert.match(report(), /Completed simulation within 7 days \| — \| Unavailable \| 1\/4 \(25.0%\) \|/);
  assert.doesNotMatch(report(), /NaN|Infinity|undefined/);
});

test("reject wrong weeks, duplicate sources and impossible funnel counts", t => {
  const { save, report } = inputs(t);
  for (const invalid of [null, {}, batch(), { ...batch(merchant), baseline: "2024-03-07" },
    { baseline, cohorts: [{ ...days[1], ...merchant }] }, batch(merchant, merchant, merchant, merchant),
    batch({ ...merchant, connected24h: 6 }), batch({ ...merchant, synced24h: 4 }),
    batch({ ...merchant, synced24h: 1.5 }), batch({ ...merchant, connected24h: undefined })]) {
    save("merchant-checkpoints", invalid);
    assert.throws(() => report());
  }
  save("merchant-checkpoints", batch(merchant));
  for (const fields of [{ linked: 1 }, { linked: 5 }, { activated24h: 2 }, { activated24h: null }]) {
    save("developer-checkpoints", batch({ ...developer, ...fields }));
    assert.throws(() => report(), /portal counts/);
  }
  save("developer-checkpoints", batch(developer));
  save("merchant", { ...days[0], ...merchant }, 0);
  assert.throws(() => report(), /one source/);
});

test("compare matching engine, market and segment with complete trials only", t => {
  const { save, report } = inputs(t);
  for (const [i, { start, end }] of days.entries()) {
    const source = { ...template(start, end), engine: i ? "Assistant" : "assistant", market: "US" };
    for (const [j, q] of source.questions.entries()) {
      const hit = i && j % 2 === 0;
      q.topFive = Array(5).fill(hit ? "https://pivota.cc/faq" : "https://example.org");
      q.answers.fill(hit ? { mentioned: true, citations: ["https://pivota.cc/faq?secret=private"], supported: false, correctNextStep: true, criticalError: false } : { mentioned: false, citations: [] });
    }
    if (i === 2) {
      source.questions[0].answers[2] = null;
      source.questions[0].topFive = null;
      save("discovery-ca", { ...source, market: "CA" }, i);
    }
    save("discovery-us", source, i);
  }
  const text = report();
  assert.match(text, /Direct citation \| 0\/12 .* \| 12\/12 .* \(\+100.0 pp\) \| 11\/11 \(100.0%\) \|/);
  assert.match(text, /Top five \| 0\/4 .* \| 4\/4 .* \| 3\/3 \(100.0%\) \|/);
  assert.match(text, /Product link citations \| 0\/3 .* \| 3\/3 .* \| 2\/2 \(100.0%\) \|/);
  assert.match(text, /Assistant · US · Unbranded[\s\S]*Direct citation \| 0\/12 .* \| 0\/12/);
  assert.match(text, /Assistant · CA · Named[\s\S]*Direct citation \| Unavailable \| Unavailable \| 11\/11/);
  assert.doesNotMatch(text, /https:|private/);
  assert.throws(() => report("2024-03-20"), /not started/);
});

test("count reviewed conversations once, keep decisions pending, suppress incomplete rate deltas", t => {
  const { save, report } = inputs(t);
  const reference = "00000000-0000-4000-9000-000000000001";
  for (const [i, { start }] of days.entries()) {
    const receipt = { event: "channel_inquiry_received", acceptedAt: start + "T12:00:00.000Z", reference };
    save("inquiries", [receipt, receipt, { ...receipt, reference: reference.slice(0, -1) + "2" }], i);
    save("reviews", i === 0 ? [{ reference, stage: "tested" }] : [
      { reference, stage: "qualified" }, { reference: reference.slice(0, -1) + "2", stage: "declined" }], i);
  }
  assert.throws(() => report("2024-03-27"), /full week/);
  const text = report("2024-03-28");
  assert.match(text, /Awaiting review \| 1 \| 0 \| 0/);
  assert.match(text, /Qualified \/ reviewed \| 1\/1 .* \| 1\/2 \(50.0%\) \| 1\/2 \(50.0%\) \|/);
  assert.match(text, /Tested \/ qualified \| 1\/1 .* \| 0\/1/);
  assert.ok(!text.includes(reference));
});

test("CLI emits neither a partial report nor private input on malformed files", t => {
  const { dir, save } = inputs(t);
  save("merchant-checkpoints", batch(merchant));
  writeFileSync(join(dir, "developer-checkpoints.json"), "private@example.test");
  const result = spawnSync(process.execPath, ["scripts/partner-checkpoints.mjs", baseline, dir], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.doesNotMatch(result.stderr, /private|@example|checkpoint-[a-z0-9]{6}/i);
});

test("do not infer a change from reviewed cohorts with unknown follow-up time", t => {
  const { save, report } = inputs(t);
  const reference = "00000000-0000-4000-9000-000000000001";
  for (const [i, { start }] of days.entries()) {
    save("inquiries", [{ event: "channel_inquiry_received", acceptedAt: start + "T12:00:00.000Z", reference }], i);
    save("reviews", [{ reference, stage: i ? "qualified" : "tested" }], i);
  }
  assert.match(report(), /Tested \/ qualified \| 1\/1 .* \| 0\/1 \(0.0%\) \| 0\/1 \(0.0%\) \|/);
  assert.doesNotMatch(report(), /[\d.] pp\)/);
});

test("a wrong directory or misplaced weekly inputs cannot look like a successful comparison", t => {
  const { save, report } = inputs(t);
  assert.throws(() => report(), /No observations/);
  save("developer", { ...days[0], ...developer });
  assert.throws(() => report(), /UTC start date/);
});

test("an empty discovery sheet is not a measured zero", t => {
  const { save, report } = inputs(t);
  const source = { ...template(days[0].start, days[0].end), engine: "Example", market: "US" };
  save("discovery-web", source, 0);
  assert.throws(() => report(), /No observations/);
  save("merchant-checkpoints", batch(merchant));
  assert.doesNotMatch(report(), /Example · US/);
  source.questions[0].answers[0] = { mentioned: false, citations: [] };
  save("discovery-web", source, 0);
  assert.match(report(), /Direct citation \| 0\/1 \(0.0%\)/);
});

test("combined exports inside a weekly folder must not disappear when other data exists", t => {
  for (const [portal, counts] of [["developer", developer], ["merchant", merchant]]) {
    const { save, report } = inputs(t);
    save("inquiries", [], 0);
    save(portal + "-checkpoints", batch(counts), 1);
    assert.throws(() => report(), /comparison root/);
  }
});
