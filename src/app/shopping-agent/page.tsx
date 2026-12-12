import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import runner from "@/assets/runner.webp";
import AgentSurfacesSwitcher from "@/components/AgentSurfacesSwitcher";
import { AgenPazLogo } from "@/components/AgenPazLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { buildMarketingMetadata, developerSignupPath, routePaths } from "@/lib/marketing";
import styles from "../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "Shopping Agent | Pivota",
  description:
    "See how a shopping agent uses MerchPaz to compare offers for a specific size and color, then checks out with AgenPaz after the buyer approves.",
  path: routePaths.shoppingAgent,
});

export default function ShoppingAgentPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <main id="main-content" className="portal-width py-12 lg:py-20">
        <AgentSurfacesSwitcher />
        <section className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <div>
            <h1 className={styles.heading}>Pivota Shopping Agent</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              A shopper wants orange sneakers in size 9 for under $30. Their AI agent can find the
              right pair, compare prices at stores with that size in stock, and ask the shopper
              to approve an order.
            </p>
            <div className={styles.actions}>
              <Link href={routePaths.howPivotaWorks} className={styles.primary}>
                See the example <ArrowRight aria-hidden />
              </Link>
              <a href={developerSignupPath}>Start building</a>
            </div>
          </div>
          <figure className="rounded-3xl bg-[var(--pv-primary-50)] px-6 py-8 sm:px-10">
            <figcaption className="text-center text-sm font-medium text-primary">
              Example offers for the Retro Runner · US 9
            </figcaption>
            <Image
              src={runner}
              alt="Orange and cream running shoe"
              unoptimized
              priority
              className="mx-auto w-2/3 max-w-[18rem] mix-blend-multiply"
            />
            <dl className="mx-auto max-w-sm divide-y divide-black/10 border-y border-black/10">
              <div className="flex justify-between py-3 font-semibold text-primary">
                <dt>Stride Supply</dt>
                <dd>$22</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt>City Sport</dt>
                <dd>$26</dd>
              </div>
            </dl>
          </figure>
        </section>

        <div className="grid gap-10 border-t border-black/10 pt-12 md:grid-cols-2 lg:gap-20 lg:pt-16">
          <section className={styles.product}>
            <h2>MerchPaz</h2>
            <h3 className={styles.subheading}>Compare the same shoe at both stores.</h3>
            <p>
              MerchPaz connects each offer to a specific product, size, and color. Both stores
              have the pair, so the agent recommends Stride Supply at $4 less. The agent platform
              can earn a commission on qualifying sales.
            </p>
            <Link href={routePaths.merchantGateway}>Explore the platform <ArrowRight aria-hidden /></Link>
          </section>
          <section className={styles.product}>
            <h2><AgenPazLogo /></h2>
            <h3 className={styles.subheading}>Get approval for the full cost.</h3>
            <p>
              The buyer reviews the store, delivery details, and maximum charge, including tax
              and shipping. After approval, AgenPaz checks out at the participating store through
              a payment partner and reports the order status to the agent.
            </p>
            <Link href={routePaths.merchantNativeCheckout}>Explore merchant checkout <ArrowRight aria-hidden /></Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
