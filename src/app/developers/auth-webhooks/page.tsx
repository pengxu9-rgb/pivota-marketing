import Link from "next/link";
import { ChevronRight, KeyRound, ShieldCheck, Webhook } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

const signatureSnippet = `import crypto from "crypto";

export function verifyPivotaSignature({ rawBody, timestamp, signature, secret }) {
  const payload = \`${"${timestamp}.${rawBody}"}\`;
  const digest = crypto
    .createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("hex");

  const expected = Buffer.from(\`v1=\${digest}\`);
  const received = Buffer.from(signature ?? "");
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}`;

const webhookEvents = [
  "order.created",
  "order.payment_attempted",
  "order.payment_succeeded",
  "order.payment_failed",
  "order.completed",
  "order.refunded",
  "order.cancelled",
  "api.rate_limited",
  "api.request_failed",
  "webhook.test",
] as const;

export const metadata = buildMarketingMetadata({
  title: "Auth & Webhooks | Pivota Agent Integration",
  description:
    "Use an API key for Pivota REST requests, verify webhook signatures and track payment and order events for your shopping agent.",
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
                Your API key identifies your application. For AgenPaz purchases, the buyer
                approves each order separately. Use signed webhooks to distinguish a new
                order from a successful payment, refund or cancellation.
              </p>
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
                  Sandbox buyer calls also require <code>X-Agent-User-JWT</code>.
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
                  For production events, set a destination URL and test delivery in the developer portal.
                  The <Link href={routePaths.developersFirstCall + "#sandbox"} className="text-primary underline">partner sandbox</Link>{" "}
                  uses <code>get_order</code> polling and sends no webhooks.
                </p>
              </div>
            </div>
          </div>

          <div className="section-frame px-6 py-6 sm:px-7">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Signature verification
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Verify incoming deliveries with <code className="rounded bg-background px-1.5 py-1 font-mono text-xs text-foreground">X-Pivota-Timestamp</code> and <code className="rounded bg-background px-1.5 py-1 font-mono text-xs text-foreground">X-Pivota-Signature</code>. The full signing secret is shown only once when rotated.
            </p>
            <pre className="mt-5 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
              <code>{signatureSnippet}</code>
            </pre>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="section-frame px-6 py-6 sm:px-7">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                Managed receiver pattern
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Set up a managed receiver for your account in the developer portal.
                Use it to test delivery before switching to a merchant or partner endpoint.
                These settings are outside the public OpenAPI specification.
              </p>
            </div>

            <div className="section-frame px-6 py-6 sm:px-7">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  Core event catalog
                </h2>
              </div>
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
