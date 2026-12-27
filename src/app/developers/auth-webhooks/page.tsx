import Link from "next/link";
import { ChevronRight, KeyRound, ShieldCheck, Webhook } from "lucide-react";
import ComparisonTable from "@/components/ComparisonTable";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import {
  buildMarketingMetadata, developerRestPath, developerWebhooksPath,
  developerEventsJsonPath, developerOpenApiPath, routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

const signatureSnippet = `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyPivotaSignature({ rawBody, timestamp, signature, secret }) {
  if (!Buffer.isBuffer(rawBody) || typeof secret !== 'string' || !secret ||
      typeof timestamp !== 'string' || !/^\\d+$/.test(timestamp) ||
      typeof signature !== 'string' || !/^v1=[a-f0-9]{64}$/.test(signature)) {
    return false;
  }
  const expected = createHmac('sha256', secret)
    .update(timestamp + '.')
    .update(rawBody)
    .digest();
  return timingSafeEqual(expected, Buffer.from(signature.slice(3), 'hex'));
}`;

const orderUpdates = [
  {
    flow: "AgenPaz product link or sandbox simulation",
    source: "Native MCP · start_purchase",
    status: "Poll get_order using the same order_id, buyer and session. Wait poll_after_seconds between calls. Only completed confirms placement. Keep checking a pending order and avoid starting a duplicate.",
  },
  {
    flow: "Hosted payment link",
    source: "create_payment_link",
    status: "Use GET /agent/v2/orders/{order_id} with the hosted link’s order ID. A payment link alone does not mean the buyer paid or the merchant accepted the order.",
  },
  {
    flow: "Supported order integrations",
    source: "Configured event subscriptions",
    status: "Verify signed notifications for each subscribed event. Order creation, payment success and order completion are separate events. Confirm unresolved status with the appropriate order read.",
  },
] as const;

const webhookEvents = [
  "order.created",
  "order.payment_succeeded",
  "order.payment_failed",
  "order.completed",
  "order.refunded",
  "order.cancelled",
] as const;

export const metadata = buildMarketingMetadata({
  title: "Auth & Webhooks | Pivota Agent Integration",
  description:
    "Use get_order for AgenPaz, REST for hosted payment links and signed events for supported integrations. Browse public API and webhook references.",
  path: routePaths.developersAuthWebhooks,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Agent Integration", path: routePaths.agentIntegration },
  { name: "Auth & Webhooks", path: routePaths.developersAuthWebhooks },
]);

export default function DevelopersAuthWebhooksPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="developers-auth-webhooks-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="portal-width py-10 [overflow-wrap:anywhere] lg:py-16">
        <section className="space-y-10">
          <PageChrome
            items={[
              { label: "Home", href: routePaths.home },
              { label: "Agent Integration", href: routePaths.agentIntegration },
              { label: "Auth & Webhooks" },
            ]}
          />

          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="space-y-5">
              <p className="font-semibold text-primary">Auth & webhooks</p>
              <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Connect your agent and track each order.
              </h1>
              <p className="max-w-3xl text-base leading-8 text-muted-foreground">
                AgenPaz purchases send no webhooks in production or sandbox. For a{" "}
                <Link href={routePaths.developersFirstCall + "#product-link"} className="text-primary underline">product URL purchase</Link>,
                poll <code>get_order</code> with the <code>order_id</code> from <code>start_purchase</code>.
                Other supported integrations can receive signed events.
              </p>
              <nav aria-label="Public API references" className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-primary">
                <a className="hover:underline" href={developerRestPath}>REST reference</a>
                <a className="hover:underline" href={developerWebhooksPath}>Webhook reference</a>
                <a className="hover:underline" href={developerOpenApiPath}>OpenAPI JSON</a>
                <a className="hover:underline" href={developerEventsJsonPath}>Event catalog JSON</a>
              </nav>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="section-frame px-5 py-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                  <KeyRound className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
                  API key auth
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  Send <code>X-API-Key</code> for REST requests to /agent/v1.
                  For MCP API keys, send <code>X-Agent-API-Key</code>.
                  AgenPaz purchase calls also require <code>X-Agent-User-JWT</code> in both environments.
                </p>
              </div>
              <div className="section-frame px-5 py-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                  <Webhook className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
                  Webhook lifecycle
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  For supported integrations, sign in to the developer portal to set a destination URL,
                  choose events, test delivery and inspect delivery attempts.
                </p>
              </div>
            </div>
          </div>

          <ComparisonTable
            label="How to track an order"
            heading="h2"
            rows={orderUpdates}
            columns={[
              { field: "flow", label: "Checkout route" },
              { field: "source", label: "Starting point" },
              { field: "status", label: "How to confirm the result" },
            ]}
          />

          <div className="section-frame px-6 py-6 sm:px-7">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Signature verification
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Pass the unchanged request body as a Node.js Buffer before parsing JSON. Verify incoming deliveries with <code className="rounded bg-background px-1.5 py-1 font-mono text-xs text-foreground">X-Pivota-Timestamp</code> and <code className="rounded bg-background px-1.5 py-1 font-mono text-xs text-foreground">X-Pivota-Signature</code>. Save the signing secret on your server when it is shown.
            </p>
            <pre className="mt-5 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
              <code>{signatureSnippet}</code>
            </pre>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="section-frame px-6 py-6 sm:px-7">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Test your endpoint
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Sign in to the developer portal, add your HTTPS endpoint and enable it.
                Send a test event, verify the signature and check the delivery history.
                If your account offers a managed receiver, you can use it to inspect example deliveries.
              </p>
            </div>

            <div className="section-frame px-6 py-6 sm:px-7">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  Example order events
                </h2>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Check the <a className="text-primary underline" href={developerWebhooksPath}>webhook reference</a> for
                delivery examples and event availability. A test notification does not create an order.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {webhookEvents.map((eventType) => (
                  <div key={eventType} className="rounded-xl border border-border/70 bg-background/55 px-4 py-3">
                    <p className="font-mono text-sm text-foreground">{eventType}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <Link href={routePaths.developersFirstCall} className="text-primary hover:underline">
              First call
            </Link>
            <Link href={routePaths.developersRequestTypes} className="text-primary hover:underline">
              Request types
            </Link>
            <Link href={routePaths.developersProtocols} className="inline-flex items-center text-primary hover:underline">
              Protocols & compatibility
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
