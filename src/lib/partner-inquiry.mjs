import { randomUUID } from "node:crypto";

const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/**
 * Keep the private inquiry in the notification. Only its random reference, event
 * and acceptance timestamp go to Cloud Logging. Qualification happens later.
 * @param {{name: string, company: string, email: string, phone?: string|null, interest: string, message?: string|null}} data
 * @param {(mail: {subject: string, text: string, html: string, replyTo: string}) => Promise<boolean>} send
 * @param {(event: {event:string, reference:string, acceptedAt:string}) => void} record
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
  if (sent && reference) {
    // A reporting failure must never invite a retry of a delivered email.
    try {
      record({ event: "channel_inquiry_received", reference, acceptedAt: new Date().toISOString() });
    } catch {
      console.error("Could not record channel inquiry");
    }
  }
  return sent;
}
