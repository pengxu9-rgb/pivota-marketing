import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deliverInquiry } from "../src/lib/partner-inquiry.mjs";
import { countInquiries, week, weeklyReport } from "./partner-report.mjs";
import { template, scoreDiscovery } from "./discovery.mjs";

const period = week("2026-12-26");
const contact = {
  name: "Example Person", email: "person@example.test", company: "Example",
  phone: "555", interest: "Channel partner", message: "<h1>Sample</h1>\nPrivate",
};
const batch = () => ({ ...template(period.start, period.end), engine: "Test search", market: "CA" });
const received = (n) => ({
  event: "channel_inquiry_received", acceptedAt: period.start + "T00:00:00.000Z",
  reference: `00000000-0000-4000-9000-00000000000${n}`,
});

test("only accepted channel emails have a matching opaque receipt, with no contact data", async () => {
  const events = [];
  const record = event => events.push(event);
  const mails = [];
  const accept = async mail => { mails.push(mail); return true; };
  assert.equal(await deliverInquiry(contact, async () => false, record), false);
  await assert.rejects(deliverInquiry(contact, async () => { throw new Error("offline"); }, record));
  assert.equal(await deliverInquiry({ ...contact, interest: "Merchant" }, accept, record), true);
  assert.doesNotMatch(mails[0].text, /Inquiry reference/);
  assert.deepEqual(events.splice(0), [{ event: "demo_non_channel_accepted" }]);
  await deliverInquiry(contact, accept, record);
  await deliverInquiry(contact, accept, record);
  assert.equal(events.length, 2);
  assert.notEqual(events[0].reference, events[1].reference);
  assert.deepEqual(Object.keys(events[0]).sort(), ["acceptedAt", "event", "reference"]);
  assert.equal(events[0].event, "channel_inquiry_received");
  assert.equal(mails[1].replyTo, contact.email);
  assert.match(mails[1].html, /&lt;h1&gt;Sample&lt;\/h1&gt;<br\/>Private/);
  assert.ok(mails[1].html.includes(events[0].reference) && mails[1].text.includes(events[0].reference));
});

test("UTC windows include the first instant and exclude the next week", () => {
  assert.equal(period.end, "2027-01-02");
  assert.throws(() => week("2026-02-29"));
  for (const acceptedAt of ["2026-12-25T23:59:59.999Z", "2027-01-02T00:00:00.000Z", "invalid"]) {
    assert.throws(() => countInquiries([{ ...received(1), acceptedAt }], [], period));
  }
});

test("deduplicate log delivery, preserve pending and require actual review for qualified and tested", () => {
  const receipts = [1, 1, 2, 3, 4].map(received);
  const stages = ["qualified", "declined", "tested"].map((stage, i) => ({ reference: received(i+1).reference, stage }));
  assert.deepEqual(countInquiries(receipts, stages, period), { received: 4, reviewed: 3, qualified: 2, tested: 1 });
  assert.throws(() => countInquiries(receipts, stages.concat(stages), period));
  assert.throws(() => countInquiries([], stages, period));
  assert.throws(() => countInquiries([{ ...received(1), reference: [received(1).reference] }], [], period));
  assert.throws(() => countInquiries(receipts, [{ ...stages[0], stage: "sent" }], period));
  assert.throws(() => countInquiries([{ ...received(1), event: "contact_form_submit" }], [], period));
});

test("named and unbranded search exposure, mentions and supported direct citations are distinct", () => {
  const sample = batch();
  const wrong = "https://pivota.cc.example.com/?q=pivota.cc";
  sample.questions[0].topFive = ["https://pivota.cc/developers/first-call#product-link", "https://pivota.cc/faq", wrong, wrong, wrong];
  sample.questions[1].topFive = Array(5).fill(wrong);
  sample.questions[0].answers = [
    { mentioned: true, citations: [wrong], correctNextStep: false, criticalError: true },
    { mentioned: true, citations: ["https://developer.pivota.cc/agents", "https://pivota.cc/agents"], supported: true, correctNextStep: true, criticalError: false },
    { mentioned: false, citations: [] },
  ];
  const [named, unbranded] = scoreDiscovery(sample);
  assert.equal(named.found, 1);
  assert.equal(named.preferred, 1);
  assert.equal(named.trials, 3);
  assert.equal(named.mentioned, 2);
  assert.equal(named.cited, 1);
  assert.equal(named.supported, 1);
  assert.equal(named.discussed, 2);
  assert.equal(named.critical, 1);
  assert.equal(named.correct, 1);
  assert.equal(unbranded.found, 0);
  assert.equal(unbranded.searches, 1);
  assert.equal(unbranded.trials, 0);
});

test("reject edited prompts, unverified judgments, deceptive URLs and partial rankings", () => {
  for (const replacement of [{ engine: ["Engine"] }, { market: " " }, { market: "CA " }]) {
    assert.throws(() => scoreDiscovery({ ...batch(), ...replacement }));
  }
  for (const replacement of [
    { prompt: "Something else" }, { topFive: ["https://pivota.cc"] },
    { answers: [{ mentioned: true, citations: [] }, null, null] },
    { answers: [{ mentioned: false, citations: [], supported: true }, null, null] },
    { answers: [{ mentioned: false, citations: ["https://pivota.cc@other.test/"] }, null, null] },
  ]) {
    const sample = batch();
    Object.assign(sample.questions[0], replacement);
    assert.throws(() => scoreDiscovery(sample));
  }
});

test("one private input directory produces a public-safe summary with matching portal aggregates", t => {
  const directory = mkdtempSync(join(tmpdir(), "pivota-week-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const save = (name, value) => writeFileSync(join(directory, name + ".json"), JSON.stringify(value));
  const report = () => weeklyReport(period.start, directory);
  assert.match(report(), /Developer accounts · unavailable/);
  save("discovery-engine", batch());
  save("developer", { ...period, newAccounts: 4, searched: 2, activated: 1, anonymousSearches: 100 });
  save("merchant", { ...period, newAccounts: 5, connected: 3, synced: 2, diagnostics: 4 });
  save("inquiries", [received(1), received(2)]);
  assert.match(report(), /2 awaiting review/);
  save("reviews", [{ reference: received(1).reference, stage: "tested" }]);
  const actual = report();
  assert.match(actual, /1\/4 \(25.0%\) searched then completed/);
  assert.match(actual, /2\/5 \(40.0%\) synced/);
  assert.match(actual, /4\/5 \(80.0%\)/);
  assert.match(actual, /1 awaiting review/);
  assert.doesNotMatch(actual, /00000000-|NaN|Infinity/);
  save("developer", { ...period, newAccounts: 0, searched: 0, activated: 0, anonymousSearches: 1 });
  assert.match(report(), /0 new, — searched/);
  save("developer", { ...period, newAccounts: 1, searched: 0, activated: 1, anonymousSearches: 1 });
  assert.throws(report, /portal counts/);
  save("developer", { ...period, end: "2026-12-31" });
  assert.throws(report, /UTC week/);
});
