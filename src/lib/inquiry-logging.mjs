const installed = Symbol.for("pivota.marketing.inquiryHeartbeat");

export function reportInquiryLogFailure() {
  try {
    console.error("Could not record channel inquiry");
  } catch {
    // A broken log stream must not interrupt a request or trigger another email.
  }
}

/** @param {import("node:diagnostics_channel").Channel} requests */
export function installInquiryHeartbeat(requests) {
  if (process.env.NODE_ENV !== "production" || process.env.K_SERVICE !== "marketing" || process[installed]) return;

  // Next can load instrumentation more than once. Subscribe once per process,
  // ignore the request entirely, and never schedule work while the instance is idle.
  let lastHour = -1;
  requests.subscribe(() => {
    // Exceptions escaping a diagnostics_channel subscriber can terminate Node.
    try {
      const hour = Math.floor(Date.now() / 3_600_000);
      if (hour <= lastHour) return;
      lastHour = hour;
      console.info('{"event":"channel_inquiry_heartbeat"}');
    } catch {
      reportInquiryLogFailure();
    }
  });
  process[installed] = true;
}
