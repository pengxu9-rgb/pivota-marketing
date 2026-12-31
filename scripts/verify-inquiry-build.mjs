// Run after next build. Both servers listen on loopback only. The fixture
// accepts synthetic messages in memory without delivering or saving them.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { createInterface } from "node:readline";
import { setTimeout as wait } from "node:timers/promises";
import test from "node:test";

const host = "127.0.0.1";
async function listen(server) {
  server.listen(0, host);
  await once(server, "listening");
  return server.address().port;
}

test("standalone marketing build logs one pulse, one channel receipt and one anonymous outcome", { timeout: 30_000 }, async t => {
  let accepted = 0;
  const mailbox = createServer(socket => {
    socket.write("220 fixture\r\n");
    let body = false;
    createInterface({ input: socket }).on("line", line => {
      if (body && line !== ".") return;
      if (line === ".") {
        accepted++;
        body = false;
      }
      if (line.startsWith("EHLO")) socket.write("250-fixture\r\n250 AUTH PLAIN\r\n");
      else if (line.startsWith("AUTH PLAIN")) socket.write("235 OK\r\n");
      else if (line === "DATA") {
        body = true;
        socket.write("354 OK\r\n");
      } else if (line === "QUIT") socket.end("221 OK\r\n");
      else socket.write("250 OK\r\n");
    });
  });
  const smtp = await listen(mailbox);
  t.after(() => mailbox.close());
  const probe = createServer();
  const port = await listen(probe);
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, [".next/standalone/server.js"], {
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      NODE_ENV: "production", K_SERVICE: "marketing", NEXT_TELEMETRY_DISABLED: "1",
      HOSTNAME: host, PORT: String(port), SMTP_HOST: host, SMTP_PORT: String(smtp),
      RESEND_API_KEY: "", SMTP_USER: "fixture", SMTP_PASS: "fixture", SMTP_SECURE: "false",
      SMTP_FROM: "fixture@example.test", DEMO_TO_EMAIL: "fixture@example.test",
    },
  });
  t.after(() => { child.kill(); });
  const events = [];
  let ready = false;
  let unsafe = false;
  for (const input of [child.stdout, child.stderr]) {
    createInterface({ input }).on("line", line => {
      if (/Ready in/.test(line)) ready = true;
      if (/private-marker|@example\.test|Could not record/.test(line)) unsafe = true;
      if (line.startsWith("{")) {
        try {
          const row = JSON.parse(line);
          events.push([row.event, Object.keys(row).sort()]);
        } catch { unsafe = true; }
      }
    });
  }
  for (let n = 0; n < 200 && !ready && child.exitCode === null; n++) await wait(50);
  assert.ok(ready, "Standalone server failed to start");
  const url = "http://" + host + ":" + port;
  const home = await fetch(url + "/?check=private-marker", { redirect: "error" });
  assert.equal(home.status, 200);
  await home.body.cancel();
  const submit = interest => fetch(url + "/api/demo", {
    method: "POST", redirect: "error", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ interest, name: "private-marker", email: "local@example.test", company: "fixture" }),
  });
  assert.equal((await submit("invalid")).status, 400);
  for (const interest of ["Channel partner", "Merchant"]) {
    const response = await submit(interest);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  }
  for (let n = 0; n < 20 && events.length < 3; n++) await wait(50);
  assert.equal(accepted, 2);
  assert.equal(unsafe, false);
  assert.deepEqual(events, [
    ["channel_inquiry_heartbeat", ["event"]],
    ["channel_inquiry_received", ["acceptedAt", "event", "reference"]],
    ["demo_non_channel_accepted", ["event"]],
  ]);
});
