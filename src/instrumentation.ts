import { installInquiryHeartbeat, reportInquiryLogFailure } from "./lib/inquiry-logging.mjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { channel } = await import("node:diagnostics_channel");
      installInquiryHeartbeat(channel("http.server.request.start"));
    } catch {
      reportInquiryLogFailure();
    }
  }
}
