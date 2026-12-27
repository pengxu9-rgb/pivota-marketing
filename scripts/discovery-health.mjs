import { isCompleteSitemap, parseSitemap } from "./indexnow.mjs";

const hosts = ["pivota.cc", "developer.pivota.cc", "merchant.pivota.cc"];
const paths = ["/llms.txt", "/agents.md", "/agents", "/sitemap.xml", "/robots.txt"];

// Watch the published policy for regressions, including crawler-specific blocks.
function publicRobots(body, origin) {
  const lines = body.split("\n").map(line => line.split("#")[0].trim());
  if (!lines.some(line => /^user-agent:\s*\*$/i.test(line)) ||
      !lines.some(line => line.match(/^sitemap:\s*(\S+)$/i)?.[1] === origin + "/sitemap.xml")) return false;
  for (const line of lines) {
    const rule = line.match(/^disallow:\s*(\/\S*)$/i)?.[1];
    if (!rule) continue;
    const pattern = rule.replace(/\$$/, "").replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, ".*");
    const blocked = new RegExp("^" + pattern + (rule.endsWith("$") ? "$" : ""));
    if (paths.some(path => blocked.test(path))) return false;
  }
  return true;
}

function valid(path, origin, type, body) {
  if (path === "/llms.txt") {
    return type === "text/plain" && /^# Pivota\b/.test(body) && body.includes("(" + origin + "/agents.md)");
  }
  if (path === "/agents.md") {
    return type === "text/markdown" && /^# [^\n]*\bPivota\b/.test(body) && /^## \S/m.test(body) &&
      !/<(?:!doctype|html|form)\b/i.test(body);
  }
  if (path === "/agents") {
    const canonical = body.match(/<link\b(?=[^>]*\brel="canonical")[^>]*>/i)?.[0];
    return type === "text/html" && body.match(/<h1\b[^>]*>.*?<\/h1>/is)?.[0].includes("Pivota") &&
      canonical?.includes('href="' + origin + '/agents"') && /<a\b[^>]*href="\/agents\.md"/.test(body) &&
      !/<meta\b[^>]*\bnoindex\b/i.test(body);
  }
  if (path === "/sitemap.xml") {
    if (!["text/xml", "application/xml"].includes(type) || !isCompleteSitemap(body)) return false;
    const entries = parseSitemap(body);
    return entries.has(origin + "/agents") && !entries.has(origin + "/agents.md");
  }
  return type === "text/plain" && publicRobots(body, origin);
}

export async function checkSites(fetchImpl = fetch) {
  return Promise.all(hosts.map(async host => {
    const origin = "https://" + host;
    const results = await Promise.all(paths.map(async path => {
      try {
        const response = await fetchImpl(origin + path, {
          redirect: "error", credentials: "omit", signal: AbortSignal.timeout(15_000),
        });
        const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
        return response.status === 200 && !response.redirected &&
          !/\bnoindex\b/i.test(response.headers.get("x-robots-tag")) &&
          valid(path, origin, type, await response.text());
      } catch {
        return false;
      }
    }));
    return { host, passed: paths.filter((_, i) => results[i]), failed: paths.filter((_, i) => !results[i]) };
  }));
}
