import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { buildMarketingMetadata, merchantSignupPath } from "@/lib/marketing";

const merchantStages = [
  {
    title: "Share your offers",
    body: "Connect a catalog feed so MerchPaz can match your prices, available variants, and promotions to a shopper’s request.",
  },
  {
    title: "Reward recommendations",
    body: "With cost-per-sale (CPS) revenue sharing, agent platforms earn a commission directly on eligible sales attributed to their recommendations.",
  },
  {
    title: "Accept approved orders",
    body: "The buyer reviews your store, the item, shipping details, and the maximum charge. After approval, AgenPaz automates checkout within that limit at supported stores.",
  },
] as const;

const merchantBoundaries = [
  "Inventory and warehousing",
  "Checkout and payment providers",
  "Shipping and delivery",
  "Customer service and returns",
] as const;

export const metadata = buildMarketingMetadata({
  title: "Make your store shoppable for AI agents | Pivota",
  description:
    "Share offers with AI agents through MerchPaz and accept buyer-approved orders with AgenPaz. Keep your storefront, payment providers, and fulfillment systems.",
  path: "/merchants",
});

export default function MerchantsPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />

      <main id="main-content" className="container-max mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <section className="grid gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.24em] text-primary-ink">For merchants</p>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Make your store shoppable for AI agents.
            </h1>
            <p className="max-w-3xl text-lg text-muted-foreground">
              MerchPaz helps agents find and recommend your offers. Start with links to your
              store or connect AgenPaz to accept automated orders that buyers approve
              one purchase at a time.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="btn-hero">
                <a href={merchantSignupPath}>Connect your store</a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/#contact">Talk to us</Link>
              </Button>
            </div>
            <p className="max-w-3xl text-sm text-muted-foreground">
              See{" "}
              <Link
                href="/merchant-gateway-for-agent-native-commerce"
                className="text-foreground underline underline-offset-4 hover:decoration-primary"
              >
                what Pivota connects
              </Link>
              ,{" "}
              <Link href="/how-pivota-works" className="text-foreground underline underline-offset-4 hover:decoration-primary">
                how it works
              </Link>
              , and why{" "}
              <Link href="/merchant-native-checkout" className="text-foreground underline underline-offset-4 hover:decoration-primary">
                merchant-native checkout
              </Link>{" "}
              matters.
            </p>
          </div>

          <div className="card-gradient space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              What stays under your control
            </h2>
            <p className="text-sm text-muted-foreground">
              You keep your storefront and the systems you already use. With checkout connected,
              Pivota sends order and payment updates back to your store.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {merchantBoundaries.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            How agents bring you sales
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {merchantStages.map((stage) => (
              <div key={stage.title} className="rounded-2xl border border-border/70 bg-card p-6 shadow-[var(--shadow-card)]">
                <h3 className="text-xl font-semibold text-foreground">{stage.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{stage.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
