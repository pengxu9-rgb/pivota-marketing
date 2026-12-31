import { randomUUID } from "node:crypto";
import { reportInquiryLogFailure } from "./inquiry-logging.mjs";

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/**
 * Keep private details in the notification. Channel receipts carry a random
 * reference and acceptance time. Other accepted demos emit only a count marker.
 * @param {{name: string, company: string, email: string, phone?: string|null, interest: string, message?: string|null}} data
 * @param {(mail: {subject: string, text: string, html: string, replyTo: string}) => Promise<boolean>} send
 * @param {(event: {event:"channel_inquiry_received", reference:string, acceptedAt:string} | {event:"demo_non_channel_accepted"}) => void} record
 */
export async function deliverInquiry(data, send, record) {
  const { interest, name, company, email, phone, message } = data;
  const reference = interest === "Channel partner" ? randomUUID() : null;
  const fields = [
    ...(reference ? [["Inquiry reference", reference]] : []),
    ["Interest", interest], ["Name", name], ["Company", company], ["Email", email],
    ["Phone", phone || "-"], ["Message", message || "-"], ["Submitted at", new Date().toISOString()],
  ];
  const sent = await send({
    subject: `[${interest}] New demo request from ${company} (${name})`.replace(/[\r\n]+/g, " "),
    text: "New demo request received\n\n" + fields.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: "<h2>New demo request</h2>" + fields.map(([label, value]) =>
      `<p><strong>${label}:</strong> ${escapeHtml(value).replace(/\r?\n/g, "<br/>")}</p>`).join(""),
    replyTo: email,
  });
  if (sent) {
    // A reporting failure must never invite a retry of a delivered email.
    try {
      record(reference
        ? { event: "channel_inquiry_received", reference, acceptedAt: new Date().toISOString() }
        : { event: "demo_non_channel_accepted" });
    } catch {
      reportInquiryLogFailure();
    }
  }
  return sent;
}
