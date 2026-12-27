import assert from "node:assert/strict";
import { test } from "node:test";
import { checkSites } from "./discovery-health.mjs";

const hosts = ["pivota.cc", "developer.pivota.cc", "merchant.pivota.cc"];
const paths = ["/llms.txt", "/agents.md", "/agents", "/sitemap.xml", "/robots.txt"];

function fixture(url) {
  const { origin, pathname } = new URL(url);
  const guide = origin + "/agents";
  const [type, body] = {
    "/llms.txt": ["text/plain", "# Pivota\n[Guide](" + guide + ".md)"],
    "/agents.md": ["text/markdown", "# Connect to Pivota\n\n## Getting started\nRead the guide."],
    "/agents": ["text/html", '<link href="' + guide + '" rel="canonical"><h1>Pivota</h1><a href="/agents.md">Guide</a>'],
    "/sitemap.xml": ["application/xml", "<urlset><url><loc>" + guide + "</loc></url></urlset>"],
    "/robots.txt": ["text/plain", "User-agent: *\nDisallow: /dashboard\nSitemap: " + origin + "/sitemap.xml"],
  }[pathname];
  return new Response(body, { headers: { "content-type": type + "; charset=utf-8" } });
}

test("checks only the public URLs, with anonymous requests, per-request timeouts and no redirects", async () => {
  const calls = [];
  const sites = await checkSites((url, options) => {
    calls.push({ url, ...options });
    return fixture(url);
  });
  assert.deepEqual(sites, hosts.map(host => ({ host, passed: paths, failed: [] })));
  assert.deepEqual(calls.map(c => c.url), hosts.flatMap(host => paths.map(path => "https://" + host + path)));
  assert.equal(new Set(calls.map(c => c.signal)).size, calls.length);
  for (const call of calls) {
    assert.ok(call.signal instanceof AbortSignal);
    assert.equal(call.redirect, "error");
    assert.equal(call.credentials, "omit");
    assert.equal(call.method ?? "GET", "GET");
  }
});

test("isolates redirects, service failures and thrown errors without retaining response details", async () => {
  const sites = await checkSites(url => {
    if (url === "https://pivota.cc/llms.txt") throw new Error("unavailable");
    if (url === "https://pivota.cc/agents.md") return Response.redirect("https://pivota.cc/login");
    if (url === "https://merchant.pivota.cc/agents") return new Response("diagnostics", { status: 503 });
    return fixture(url);
  });
  assert.deepEqual(sites, [
    { host: hosts[0], passed: paths.slice(2), failed: paths.slice(0, 2) },
    { host: hosts[1], passed: paths, failed: [] },
    { host: hosts[2], passed: paths.filter(p => p !== "/agents"), failed: ["/agents"] },
  ]);
});

test("detects wrong-host links, login pages, unindexable guides, truncated sitemaps and crawler blocks", async () => {
  const sites = await checkSites(async url => {
    const response = fixture(url);
    const { pathname } = new URL(url);
    const body = await response.text();
    const headers = response.headers;
    if (pathname === "/agents") headers.set("X-Robots-Tag", "noindex");
    return new Response({
      "/llms.txt": body.replace("pivota.cc", "example.org"),
      "/agents.md": "<html><form>Sign in</form></html>",
      "/agents": body,
      "/sitemap.xml": body.replace("</urlset>", ""),
      "/robots.txt": body + "\nUser-agent: OAI-SearchBot\nDisallow: /*.md$ # block guides",
    }[pathname], { headers });
  });
  assert.deepEqual(sites, hosts.map(host => ({ host, passed: [], failed: paths })));
});
