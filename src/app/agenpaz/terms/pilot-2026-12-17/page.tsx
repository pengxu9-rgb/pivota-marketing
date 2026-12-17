import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// AgenPaz pilot terms, version terms-pilot-2026-12-17. A consent record names this version and this
// URL, so once published this page's text and address never change: a new version gets a new page.
export const metadata: Metadata = {
  title: "AgenPaz pilot terms | Pivota",
  description: "Terms for the AgenPaz pilot.",
  alternates: {
    canonical: "https://pivota.cc/agenpaz/terms/pilot-2026-12-17",
  },
  robots: { index: false, follow: false },
};

export default function AgenPazPilotTermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="container-max mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight">AgenPaz pilot terms</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Version <code>terms-pilot-2026-12-17</code> · Applies when you accept these terms for a purchase
          </p>

          <div className="prose mt-10 max-w-none prose-neutral prose-a:text-foreground prose-a:underline prose-a:underline-offset-4 prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground">
            <ol>
              <li>
                <strong>The pilot.</strong> AgenPaz is a test service run by CARVANAUT LIMITED (“we”). During this
                pilot it is open only to people we invite, using an AI agent we have approved, at stores we have
                approved. These terms apply each time you accept them on an AgenPaz page, for that purchase. Only you
                may accept them. Do not let an AI agent or anyone else accept them or approve a purchase for you.
              </li>
              <li>
                <strong>What we do.</strong> We show you the purchase your agent asked for and ask for your approval.
                We set the most you can be charged, and pass your details and a payment token to our payment partner,
                which places the order at the store. Then we show you the result. We are not the seller.
              </li>
              <li>
                <strong>The store is the seller.</strong> Your purchase is between you and the store. Our payment
                partner fills in the store’s checkout for you, as a guest, with your details and the payment token. The
                store sets the price, tax and shipping and charges your card. It ships the item and handles returns,
                refunds and warranty under its own policies.
              </li>
              <li>
                <strong>We do not handle your money.</strong> We never receive, hold or advance your money, and we keep
                no balance for you. Your card is saved by our payment partner and charged by the store through the card
                network. Your card issuer approves or declines the payment.
              </li>
              <li>
                <strong>Your card.</strong> You enter your card on our payment partner’s page, not ours. For each
                purchase, the card network issues a substitute card number, which can be used once, and a one-time
                security code. Our system passes them, with your name, to our payment partner’s checkout, without
                saving them. We never receive your real card number. Your card stays saved with our payment partner for
                later purchases by the same agent. To remove it, email{" "}
                <a href="mailto:support@pivota.cc">support@pivota.cc</a> and we will have our payment partner disable
                it. Removing it does not cancel an order already placed.
              </li>
              <li>
                <strong>Your approval.</strong> Your agent can ask for a purchase but cannot approve one. Nothing is
                charged until you approve on the AgenPaz page and confirm with your passkey. Your approval covers
                exactly what the AgenPaz page shows: the store, item, quantity, shipping address and maximum amount.
                The passkey screen shows the store, your shipping details and your card’s last four digits, not the
                amount, so check the amount on the AgenPaz page before you confirm. Agents can make mistakes: if
                anything is wrong, do not approve. These terms do not limit your rights under the law where you live, including
                consumer protection law, or under your card agreement to dispute a charge.
              </li>
              <li>
                <strong>The maximum amount.</strong> The AgenPaz page shows the maximum for each purchase before you approve
                it. That amount includes the item price and an allowance for tax and shipping. The payment token is
                limited to the maximum you approve. Your final charge is the store’s total, which may be lower. If
                you are ever charged more than you approved, contact your card issuer and us.
              </li>
              <li>
                <strong>Currency.</strong> The maximum and the store’s charge are in the store’s currency, shown on the
                AgenPaz page. If your card is in another currency, your card issuer converts the amount and may add a
                foreign transaction fee. That conversion and any fee are between you and your issuer and are not part
                of the maximum.
              </li>
              <li>
                <strong>If something goes wrong.</strong> A payment can be declined, an item can sell out, or a store
                can refuse an order. We never place a second order on our own. If a result is unclear, we hold the
                purchase until it is confirmed. While it is on hold, the store may still complete it, so a charge may
                still appear. For delivery, returns or a faulty item, contact the store. For a charge you do not
                recognise, contact your card issuer. We will share our records, such as the store’s order number, the
                time and your approval. We do not decide or pay refunds or chargebacks.
              </li>
              <li>
                <strong>Where it works.</strong> Only in the markets we have enabled for the pilot. The store, its
                currency and your shipping address must all be in the same enabled market, and the AgenPaz page shows
                that market for each purchase. If we cannot serve your market, we tell you before you approve, and
                nothing is charged. You must be an adult able to make a binding contract where you live.
              </li>
              <li>
                <strong>Pilot terms.</strong> This is a test: the service may fail, change or stop at any time, and we
                may refuse or stop a purchase for security or legal reasons. To the extent the law allows, the service
                is provided as is, and our liability for a purchase is limited to the amount you paid for it. A new
                version of these terms applies only to purchases you approve after accepting it.
              </li>
              <li>
                <strong>Contact.</strong> <a href="mailto:support@pivota.cc">support@pivota.cc</a>.
              </li>
            </ol>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
