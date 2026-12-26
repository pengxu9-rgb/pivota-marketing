// Repeat exactly the same eight questions as the December 2026 discovery check.
// The preferred pages are for scoring only. Do not supply them to the engine.
const topics = [
  ["Product link", ["/developers/first-call"],
    "Can Pivota buy from a product link if my app already has a catalog?",
    "How can a shopping app turn a product URL into a buyer-approved order?"],
  ["Offers", ["/developers/verify", "/developers/merchpaz"],
    "Pivota public MCP product search without API key",
    "MCP product search compare merchant offers for AI shopping agents"],
  ["Store", ["/merchants", "/merchant-onboarding"],
    "How do I connect my Shopify store to Pivota for AI shopping agents?",
    "How do I make my Shopify products discoverable to AI agents while keeping my own checkout?"],
  ["Commission", ["/developers/merchpaz"],
    "Can AI shopping assistants earn commissions with Pivota?",
    "Can a shopping agent compare offers across stores and earn commissions on referrals?"],
];
const questions = topics.flatMap(([topic, paths, named, unbranded]) => [
  { topic, paths, segment: "Named", prompt: named },
  { topic, paths, segment: "Unbranded", prompt: unbranded },
]);

export function template(start, end) {
  return {
    start, end, engine: "", market: "",
    questions: questions.map(({ prompt }) => ({ prompt, topFive: null, answers: [null, null, null] })),
  };
}

function publicUrl(value) {
  const url = typeof value === "string" && URL.canParse(value) && new URL(value);
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("Use absolute public result or citation URLs");
  }
  return url;
}
function pivota(url) {
  return url.hostname === "pivota.cc" || url.hostname.endsWith(".pivota.cc");
}

function inspectAnswer(answer) {
  const { mentioned, citations, supported, correctNextStep, criticalError } = answer;
  if (typeof mentioned !== "boolean" || !Array.isArray(citations)) throw new Error("Incomplete answer");
  const cited = citations.map(publicUrl).some(pivota);
  // A Pivota citation can occur even if the prose never names the company.
  const discusses = mentioned || cited;
  if ((cited ? typeof supported !== "boolean" : supported != null) ||
      (discusses ? typeof correctNextStep !== "boolean" || typeof criticalError !== "boolean"
        : correctNextStep != null || criticalError != null)) {
    throw new Error("Check support only for direct citations and grade only answers that discuss Pivota");
  }
  return { mentioned, cited, supported, discusses, correctNextStep, criticalError };
}

export function scoreDiscovery(batch) {
  if (typeof batch.engine !== "string" || typeof batch.market !== "string" ||
      !/^[\w][\w .+-]{0,59}$/.test(batch.engine) || !/^[\w][\w .-]{0,39}$/.test(batch.market) ||
      batch.engine !== batch.engine.trim() || batch.market !== batch.market.trim() ||
      !Array.isArray(batch.questions) || batch.questions.length !== questions.length) {
    throw new Error("Specify the engine, market and all eight questions");
  }
  const rows = questions.map(({ topic, segment, prompt, paths }, i) => {
    const row = batch.questions[i];
    if (row.prompt !== prompt || !Array.isArray(row.answers) || row.answers.length !== 3) {
      throw new Error("Keep the original prompts and three trial slots");
    }
    const { topFive } = row;
    if (topFive !== null && (!Array.isArray(topFive) || topFive.length !== 5)) {
      throw new Error("Use five ordered search results or null if not measured");
    }
    const results = topFive?.map(publicUrl);
    const preferred = results?.some(url => url.hostname === "pivota.cc" &&
      paths.includes(url.pathname.replace(/\/$/, "")));
    return {
      topic, segment, found: results?.some(pivota), preferred,
      answers: row.answers.filter(answer => answer !== null).map(inspectAnswer),
    };
  });
  return ["Named", "Unbranded"].map(segment => {
    const selected = rows.filter(row => row.segment === segment);
    const answers = selected.flatMap(row => row.answers);
    const count = key => answers.filter(a => a[key]).length;
    return {
      segment, searches: selected.filter(r => r.found !== undefined).length,
      found: selected.filter(r => r.found).length, preferred: selected.filter(r => r.preferred).length,
      trials: answers.length, mentioned: count("mentioned"), cited: count("cited"), supported: count("supported"),
      discussed: count("discusses"), correct: count("correctNextStep"), critical: count("criticalError"),
      byTopic: selected.map(r => ({ topic: r.topic, citations: r.answers.filter(a => a.cited).length, trials: r.answers.length })),
    };
  });
}
