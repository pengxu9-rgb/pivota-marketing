import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { calendar, plan, run } from "./partner-weekly.mjs";
import { compare } from "./partner-checkpoints.mjs";

const baseline = "2026-12-27";
const at = start => new Date(start + "T01:30:00Z");
const reference = "00000000-0000-4000-8000-000000000001";
const sites = () => [{ host: "pivota.cc", passed: ["/agents"], failed: [] }];
const receipts = p => [{ event: "channel_inquiry_received", reference, acceptedAt: p.start + "T01:00:00.000Z" }];
const portal = (key, { start, end }) => ({
  start, end, newAccounts: 4,
  ...(key === "developer"
    ? { linked: 3, searched: 2, activated: start === baseline ? 1 : 2, activated24h: 1, anonymousSearches: 99 }
    : { synced: 2, connected: 3, diagnostics: 1, synced24h: 1, connected24h: 2 }),
});

function create(t) {
  const root = mkdtempSync(join(tmpdir(), "weekly-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const save = (path, value) => writeFileSync(join(root, path), JSON.stringify(value), { mode: 0o600 });
  const read = path => JSON.parse(readFileSync(join(root, path), "utf8"));
  save("reporting.json", { MARKETING_RECEIPTS_FROM: baseline });
  function fill(start) {
    const { tasks, prompts } = plan(root, at(start));
    assert.equal(prompts.length, 8);
    for (const name of tasks) {
      const path = "drafts/" + start + "/" + name;
      const data = read(path);
      for (const q of data.questions) {
        if (name === "discovery-web.json") q.topFive = Array(5).fill("https://example.com/");
        else q.answers.fill({ mentioned: false, citations: [] });
      }
      save(path, data);
    }
  }
  const collect = (start, opts) => run(root, { now: at(start), sites, receipts, portal, ...opts });
  return { root, save, read, fill, collect };
}

test("Sunday UTC boundaries separate new trials, last week's receipts and mature activations", () => {
  assert.throws(() => calendar(at("2026-12-26")));
  assert.equal(calendar(new Date("2027-01-02T23:59:59.999Z")).current.start, baseline);
  const plan = calendar(at("2027-02-03"));
  assert.deepEqual(plan.discovery.map(p => p.start), [baseline, "2027-01-24", "2027-01-31"]);
  assert.deepEqual(plan.receipts.map(p => p.start), [baseline, "2027-01-17", "2027-01-24"]);
  assert.deepEqual(plan.activation.map(p => p.start), [baseline, "2027-01-10", "2027-01-17"]);
});

test("a real zero, an immature cohort and an empty template have distinct meanings", async t => {
  const { root, collect, fill } = create(t);
  const calls = [];
  const stub = () => calls.push(1);
  plan(root, at(baseline));
  const missing = await collect(baseline, { receipts: stub, portal: stub });
  assert.equal(missing.warnings.length, 2);
  assert.match(missing.report, /No search or AI observations/);
  fill(baseline);
  const result = await collect(baseline, { receipts: stub, portal: stub, now: new Date("2026-12-27T03:00:00Z") });
  assert.equal(result.warnings.length, 0);
  assert.match(result.report, /Direct citation \| 0\/12/);
  assert.match(result.report, /Received \| Pending/);
  assert.match(result.report, /New accounts \| Pending/);
  assert.deepEqual(calls, []);
  assert.deepEqual(plan(root, at(baseline)).tasks, []);
  assert.equal(statSync(join(root, "reports", result.name)).mode & 0o777, 0o600);
});

test("weekly snapshots survive retries and remain compatible with the original checkpoint report", async t => {
  const { root, fill, collect, save } = create(t);
  let calls = 0;
  const counters = {
    portal: (...args) => { calls++; return { ...portal(...args), private: "private" }; },
    receipts: p => { calls++; return receipts(p); },
  };
  let result;
  for (const start of [baseline, "2027-01-03", "2027-01-10", "2027-01-17", "2027-01-24", "2027-01-31", "2027-02-07"]) {
    fill(start);
    result = await collect(start, counters);
    assert.deepEqual(result.warnings, []);
  }
  assert.equal(calls, 6 + 5 * 2);
  assert.match(result.report, /Completed simulation within 7 days .*\+25\.0 pp/);
  assert.match(result.report, /Connected within 24 hours .*2\/4/);
  assert.doesNotMatch(result.report, new RegExp(reference + "|example.com|private"));
  assert.doesNotMatch(readFileSync(join(root, "weeks", baseline, "merchant.json"), "utf8"), /private/);
  save("drafts/" + baseline + "/discovery-web.json", {});
  save("weeks/" + baseline + "/reviews.json", [{ reference, stage: "tested" }]);
  const retry = await collect("2027-02-08", counters);
  assert.equal(calls, 16);
  assert.deepEqual(retry.warnings, []);
  assert.match(retry.report, /Tested \/ qualified \| 1\/1/);
  assert.match(compare(baseline, join(root, "weeks"), at("2027-02-08")), /Synced within 24 hours \| 1\/4/);
});

test("bounded catch-up recovers skipped weeks. Historical drafts never become observations", async t => {
  const { root, fill, collect } = create(t);
  fill(baseline);
  fill("2027-01-24");
  const result = await collect("2027-01-24");
  assert.ok(existsSync(join(root, "weeks/2027-01-03/inquiries.json")));
  assert.ok(existsSync(join(root, "weeks/2027-01-03/developer.json")));
  assert.ok(!existsSync(join(root, "weeks/2027-01-17/merchant.json")));
  assert.match(result.report, /Direct citation \| Unavailable \| Unavailable \| 0\/12/);
  assert.ok(result.warnings.some(w => w.includes(baseline)));
});

test("failed sources do not lose successful cohorts, leak diagnostics or freeze false zeros", async t => {
  const { root, fill, collect, save } = create(t);
  fill(baseline);
  await collect(baseline);
  save("reporting.json", {});
  const result = await collect("2027-01-10", {
    portal(key, p) {
      if (key === "merchant") throw new Error("private@example.org");
      return portal(key, p);
    },
    sites: () => [{ host: "pivota.cc", passed: [], failed: ["/agents.md"] }],
  });
  assert.match(result.report, /Needs attention/);
  assert.match(result.report, /check \/agents.md/);
  assert.match(result.report, /New accounts \| 4/);
  assert.match(result.report, /Synced within 24 hours \| Unavailable/);
  assert.match(result.report, /Received \| Unavailable/);
  assert.doesNotMatch(result.report, /private@example/);
  assert.ok(!existsSync(join(root, "weeks", baseline, "merchant.json")));
  assert.ok(!existsSync(join(root, "weeks", baseline, "inquiries.json")));
  const retry = await collect("2027-01-11");
  assert.match(retry.report, /Synced within 24 hours \| 1\/4/);
});

test("first hour of a new week cannot freeze delayed sources", async t => {
  const { root, collect } = create(t);
  await collect("2027-01-10", { now: new Date("2027-01-10T00:59:59Z") });
  assert.ok(!existsSync(join(root, "weeks", baseline, "merchant.json")));
  assert.ok(!existsSync(join(root, "weeks/2027-01-03/inquiries.json")));
  assert.ok(existsSync(join(root, "weeks", baseline, "inquiries.json")));
});

test("reject mismatched engines, mixed modes and invalid sheets. Partial samples show no change", async t => {
  const { root, read, save, fill, collect } = create(t);
  fill(baseline);
  await collect(baseline);
  fill("2027-01-03");
  const path = "drafts/2027-01-03/discovery-codex.json";
  const batch = read(path);
  batch.questions[0].answers[0] = null;
  save(path, batch);
  const web = "drafts/2027-01-03/discovery-web.json";
  save(web, { ...read(web), engine: "Other" });
  const result = await collect("2027-01-03");
  assert.equal(result.warnings.length, 2);
  assert.match(result.report, /Direct citation \| 0\/12 \(0\.0%\) \| 0\/11 \(0\.0%\) \|/);
  assert.ok(!existsSync(join(root, "weeks/2027-01-03/discovery-codex.json")));
  batch.questions[0].topFive = Array(5).fill("https://example.org");
  save(path, batch);
  assert.doesNotMatch((await collect("2027-01-04")).report, /0\/11/);
});

test("stop before writing to a repository, a shared folder or a symlinked draft", t => {
  const { root } = create(t);
  chmodSync(root, 0o755);
  assert.throws(() => plan(root, at(baseline)));
  chmodSync(root, 0o700);
  mkdirSync(join(root, "drafts", baseline), { recursive: true, mode: 0o700 });
  symlinkSync(join(root, "reporting.json"), join(root, "drafts", baseline, "discovery-web.json"));
  assert.throws(() => plan(root, at(baseline)));
  mkdirSync(join(root, ".git"));
  assert.throws(() => plan(root, at(baseline)), /source control/);
  const cli = spawnSync(process.execPath, ["scripts/partner-weekly.mjs", "run", root], { encoding: "utf8" });
  assert.equal(cli.status, 1);
  assert.equal(cli.stdout, "");
  assert.ok(!cli.stderr.includes(root));
});

test("Sunday reports flag the missing source safely and never freeze a false zero", async t => {
  const { root, fill, collect } = create(t);
  const sunday = "2027-01-03";
  fill(baseline);
  await collect(baseline);
  fill(sunday);
  const file = join(root, "weeks", baseline, "inquiries.json");
  let next = +at(sunday);
  for (const [code, message] of [
    ["APPLICATION_COVERAGE", "hourly application heartbeats"],
    ["REQUEST_COVERAGE", "request logs for every UTC hour"],
    ["FORM_COVERAGE", "reconcile demo submissions"],
    ["RECEIPT_FAILURE", "failed or malformed"],
  ]) {
    const result = await collect(sunday, { now: new Date(next++), receipts() {
      throw Object.assign(new Error("sensitive record"), { code, stdout: "sensitive record" });
    } });
    assert.ok(result.warnings.some(w => w.includes(message)));
    assert.doesNotMatch(result.report, /sensitive record/);
    assert.equal(existsSync(file), false);
  }
  const verified = await collect(sunday, { now: new Date(next), receipts: () => [] });
  assert.deepEqual(verified.warnings, []);
  assert.match(verified.report, /Received \| 0/);
  assert.equal(existsSync(file), true);
});
