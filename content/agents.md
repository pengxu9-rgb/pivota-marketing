# How to integrate with Pivota

> Making the web shoppable for AI agents.

MerchPaz helps your agent find the exact item a buyer wants and compare offers across stores. With the buyer’s approval, AgenPaz handles checkout and tracks the order. AgenPaz can check a merchant’s product page even for an item outside Pivota’s catalog.

Partners can earn commission on qualifying sales, including eligible AgenPaz purchases that start with their own product URL. During early access, confirm that your written agreement and an active merchant program cover this route. Pivota must verify the sale and confirm you brought the buyer. Merchants can keep their own checkout.

## Which integration fits my product?

| I want to… | Start here | What to check |
| --- | --- | --- |
| Buy an item my app already found | [AgenPaz product links](https://pivota.cc/developers/first-call#product-link) | Can Pivota verify the store, exact variant and price for this market? |
| Help shoppers find products | [Search without a key](https://developer.pivota.cc/agents) | Inspect a product match from the public catalog. |
| Compare sellers for the same item | [MerchPaz offers](https://pivota.cc/developers/merchpaz#api) | With an authorized key, compare stock, currency and price for the same variant. |
| Earn from a link my app already found | [Ask about commissions](https://pivota.cc/#contact) | Confirm program coverage for this seller, market and AgenPaz route. |
| Make my store discoverable | [Check my store](https://pivota.cc/ai-readiness) · [Connect a catalog](https://merchant.pivota.cc/agents) | Can an agent find the right size or shade and open its product page? |
| Integrate a sales channel or payment service | [Talk to Pivota](https://pivota.cc/#contact) | Share your market, who handles checkout and how a buyer would use your service. |

## Can I use AgenPaz with my own catalog?

Yes. Keep your search and recommendations. In production, pass the merchant’s product URL and selected variant directly to `prepare_purchase` to check eligibility. If the item is ineligible, offer the store page instead. Once a purchase starts, follow that order to avoid duplicate charges.

For a first test, [simulate a purchase](https://pivota.cc/developers/first-call#checkout) with a verified sandbox item. The simulation creates no merchant order.

## How can an AI agent compare offers across stores?

Search the public MCP catalog without a key. For the same shoe in the same color and size, use `get_offers` with an authorized key. Exclude sold-out offers before comparing prices. Use `get_alternatives` for a different model. [Compare two sellers](https://pivota.cc/developers/merchpaz#api)

## Can I keep my Shopify checkout?

Yes. Connect your catalog and direct shoppers to your product pages. After sync, check that a 50 mL offer opens the 50 mL bottle at the right price. Automated checkout is a separate step. [See the Shopify example](https://pivota.cc/merchant-onboarding)

## Where is live checkout available?

AgenPaz supports eligible purchases in the US, Canada, Hong Kong and Japan, with local currency and domestic delivery. The sandbox uses US dollars and US addresses. [Check current markets and go-live requirements](https://pivota.cc/developers/first-call#go-live)

## Who approves the purchase and handles the order?

Only the buyer can approve the store, items, delivery details and maximum charge. Report an order as placed only when AgenPaz returns `completed` from `get_order`. The merchant remains the seller and handles fulfillment, returns and refunds. [How Pivota tracks order confirmation](https://pivota.cc/decisions-and-execution)

## How can partners earn a commission?

**Bring your own product URL.** Keep your search and recommendations. MerchPaz attributes qualifying AgenPaz purchases to the partner who supplied the link. Checkout eligibility and commission eligibility are separate. External affiliate tracking does not carry over to standard AgenPaz orders.

**Refer a buyer to the store.** For a Pivota referral, preserve the returned `affiliate_url` exactly. A qualifying sale can earn credit when the buyer checks out at the store. A click alone earns nothing.

Confirm that your written agreement and an active merchant program cover the seller, market and purchase route. Pivota must verify that the qualifying sale came from you. Resolve overlapping claims with Pivota and count each qualifying sale once. Rank offers for the buyer. Disclose any applicable commission beside the recommendation or link. Returns and cancellations can reverse credit. Sandbox orders earn nothing.

[Check program requirements](https://pivota.cc/developers/merchpaz#cps) · [Discuss your route](https://pivota.cc/#contact)

[Try the referral example](https://pivota.cc/developers/merchpaz#attribution) with fictional stores. It creates no earnings.

## How do we propose a partnership?

Choose **Channel partner** in the [contact form](https://pivota.cc/#contact) or email [contact@pivota.cc](mailto:contact@pivota.cc). Here is an example brief.

> We run a shopping assistant in Canada. We already match shoppers to exact product links. We want to test buyer-approved checkout for one apparel store and confirm an order in our app. Can you confirm the supported checkout routes and whether our own product URLs can qualify for Pivota commission under a written agreement?

See the [announced AIR, Minds, Reap and Pivota pilot](https://pivota.cc/case-studies/air-minds-reap-pilot) for an example of how partners can divide responsibilities. The case study describes a proposed integration.

## Guides for your agent

- [Developer quickstart in Markdown](https://developer.pivota.cc/agents.md) · [Full integration reference](https://developer.pivota.cc/llms.txt)
- [Merchant setup in Markdown](https://merchant.pivota.cc/agents.md) · [Merchant signup](https://merchant.pivota.cc/signup)
- [All Pivota guides](https://pivota.cc/llms.txt)

Last reviewed 27 December 2026
