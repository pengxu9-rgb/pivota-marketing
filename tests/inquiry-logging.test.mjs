import assert from "node:assert/strict";
import { channel } from "node:diagnostics_channel";
import { once } from "node:events";
import { createServer, get } from "node:http";
import test from "node:test";
import { installInquiryHeartbeat } from "../src/lib/inquiry-logging.mjs";
import { deliverInquiry } from "../src/lib/partner-inquiry.mjs";

const demo = {
  name: "Private name", email: "private@example.test", company: "Private company",
  phone: "555", message: "Private message",
};

test("each accepted demo emits one channel receipt or one anonymous non-channel marker", async () => {
  for (const interest of ["Channel partner", "Merchant", "Agent builder", "Other"]) {
    const events = [];
    const record = event => events.push(event);
    const data = { ...demo, interest };
    assert.equal(await deliverInquiry(data, async () => false, record), false);
    await assert.rejects(deliverInquiry(data, async () => { throw new Error("offline"); }, record));
    assert.deepEqual(events, []);
    assert.equal(await deliverInquiry(data, async () => true, record), true);
    if (interest === "Channel partner") {
      assert.equal(events.length, 1);
      assert.deepEqual(Object.keys(events[0]).sort(), ["acceptedAt", "event", "reference"]);
      assert.equal(events[0].event, "channel_inquiry_received");
    } else {
      assert.deepEqual(events, [{ event: "demo_non_channel_accepted" }]);
    }
  }
});

test("logging failures preserve accepted email status and never expose error details", async t => {
  const errors = [];
  t.mock.method(console, "error", (...args) => {
    errors.push(args);
    throw new Error("stderr offline");
  });
  const fail = () => { throw new Error(demo.message); };
  let sends = 0;
  for (const interest of ["Channel partner", "Merchant"]) {
    const accepted = await deliverInquiry({ ...demo, interest }, async () => { sends++; return true; }, fail);
    assert.equal(accepted, true);
  }
  assert.equal(sends, 2);
  assert.deepEqual(errors, [["Could not record channel inquiry"], ["Could not record channel inquiry"]]);
});

test("only marketing production HTTP traffic triggers an hourly, process-wide, data-free heartbeat", async t => {
  const { NODE_ENV, K_SERVICE } = process.env;
  t.after(() => {
    for (const [key, value] of Object.entries({ NODE_ENV, K_SERVICE })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const requests = channel("http.server.request.start");
  const lines = [];
  const errors = [];
  const heartbeat = ['{"event":"channel_inquiry_heartbeat"}'];
  let now = Date.parse("2026-12-30T23:59:59.999Z");
  t.mock.method(Date, "now", () => now);
  t.mock.method(console, "info", (...args) => lines.push(args));
  t.mock.method(console, "error", (...args) => errors.push(args));

  const server = createServer((_, response) => response.writeHead(204).end());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  async function visit() {
    const request = get({
      host: "127.0.0.1", port: server.address().port, path: "/private?test=private",
      headers: { "X-Private-Test": "private" }, agent: false,
    });
    const [response] = await once(request, "response");
    response.resume();
    assert.equal(response.statusCode, 204);
  }

  process.env.NODE_ENV = "development";
  process.env.K_SERVICE = "marketing";
  installInquiryHeartbeat(requests);
  process.env.NODE_ENV = "production";
  process.env.K_SERVICE = "other";
  installInquiryHeartbeat(requests);
  await visit();
  process.env.K_SERVICE = "marketing";
  installInquiryHeartbeat(requests);
  const secondLoad = await import("../src/lib/inquiry-logging.mjs?second");
  secondLoad.installInquiryHeartbeat(requests);
  assert.deepEqual(lines, []);
  await Promise.all([visit(), visit()]);
  assert.deepEqual(lines, [heartbeat]);
  now += 1; // UTC midnight
  await visit();
  now -= 1; // clock correction
  await visit();
  assert.deepEqual(lines, [heartbeat, heartbeat]);

  now += 3_600_001;
  console.info.mock.mockImplementationOnce(() => { throw new Error(demo.message); });
  await visit();
  await visit();
  assert.deepEqual(errors, [["Could not record channel inquiry"]]);
  assert.equal(lines.length, 2);
  now += 3_600_000;
  await visit();
  assert.deepEqual(lines, [heartbeat, heartbeat, heartbeat]);
});
