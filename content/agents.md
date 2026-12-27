# How to integrate with Pivota

> Making the web shoppable for AI agents.

**Already recommending a product?** Give AgenPaz the merchant’s product URL, even for an item outside Pivota’s catalog. It checks the exact variant and price, handles eligible checkout with buyer approval and tracks the order through merchant confirmation.

**Still choosing a seller?** MerchPaz compares offers for the same variant across stores. If one store sells out or can’t deliver in time, look for another seller or suggest an alternative.

**Already use Stripe?** Keep your existing checkout. Pilot Pivota where your app recommends an item another merchant sells. Start with one product link.

Partners can earn commission on qualifying sales, including eligible AgenPaz purchases that start with their own product URL. During early access, confirm that your written agreement and an active merchant program cover this route. Pivota must verify the sale and confirm you brought the buyer. Merchants can keep their own checkout.

## How do I turn a product URL into an order?

1. **Verify the item.** In production, send the final merchant product page, variant, quantity and market to AgenPaz with `prepare_purchase` on native MCP. Use a production key and verified buyer token. If the item is ineligible, offer the store page before starting a purchase.
2. **Confirm with the buyer.** Show the store, selection, price and delivery address. After consent, call `start_purchase` once and save the `order_id`. Whenever `next_action.action_url` appears, share the latest link unchanged with the buyer alone. They may need to add a card before approval.
3. **Check the same order.** Poll `get_order` with the same buyer and session even if no link has appeared yet. Respect `poll_after_seconds` when provided. Only `completed` confirms placement. Never send the buyer to a second checkout while an order is open.

[See the product-link example](https://pivota.cc/developers/first-call#product-link) · [Simulate checkout with a verified sandbox item](https://pivota.cc/developers/first-call#checkout). The simulation creates no merchant order.

## Which integration fits my product?

| I want to… | Start here | What to check |
| --- | --- | --- |
| Buy an item my app already found | [AgenPaz product links](https://pivota.cc/developers/first-call#product-link) | Can Pivota verify the store, exact variant and price for this market? |
| Help shoppers find products | [Search without a key](https://developer.pivota.cc/agents) | Inspect a product match from the public catalog. |
| Compare sellers for the same item | [MerchPaz offers](https://pivota.cc/developers/merchpaz#api) | With an authorized key, compare stock, currency and price for the same variant. |
| Earn from a link my app already found | [Ask about commissions](https://pivota.cc/#contact) | Confirm program coverage for this seller, market and AgenPaz route. |
| Make my store discoverable | [Check my store](https://pivota.cc/ai-readiness) · [Connect a catalog](https://merchant.pivota.cc/agents) | Can an agent find the right size or shade and open its product page? |
| Integrate a sales channel or payment service | [Talk to Pivota](https://pivota.cc/#contact) | Share your market, who handles checkout and how a buyer would use your service. |

## How can an AI agent compare offers across stores?

For the same shoe in the same color and size, use `get_offers` with an authorized key. Exclude sold-out offers before comparing prices. A $26 pair delivered in two days may beat a $22 pair that takes four if the buyer needs it by day three. Use `get_alternatives` for a different model. [Compare two sellers](https://pivota.cc/developers/merchpaz#api)

## Which stores can I connect?

Sellers on these platforms serve buyers around the world. For catalog connections, use the merchant portal for Shopify, WooCommerce, Wix or BigCommerce. Ask Pivota about setup for SHOPLINE, Shoplazza or Cafe24. Confirm coverage for individual DHgate or Shopee listings. [Check store coverage](https://pivota.cc/merchants)

Catalog support does not establish checkout eligibility. For AgenPaz product-link checkout, use a supported merchant’s product page. Marketplace listings, short links and cart URLs are unsupported.

## Can I keep my Shopify checkout?

Yes. Connect your catalog and direct shoppers to your product pages. After sync, check that a 50 mL offer opens the 50 mL bottle at the right price. Automated checkout is a separate step. [See the Shopify example](https://pivota.cc/merchant-onboarding)

## Where is live checkout available?

AgenPaz supports eligible purchases in the US, Canada, Hong Kong and Japan, with local currency and domestic delivery. The sandbox uses US dollars and US addresses. [Check current markets and go-live requirements](https://pivota.cc/developers/first-call#go-live)

## Who approves the purchase and handles the order?

Only the buyer can approve the store, items, delivery details and maximum charge. Report an order as placed only when AgenPaz returns `completed` from `get_order`. The merchant remains the seller and handles fulfillment, returns and refunds. [How Pivota tracks order confirmation](https://pivota.cc/decisions-and-execution)

## Which order updates can I receive?

AgenPaz purchases use MCP polling in both production and sandbox. They send no webhooks. For a hosted payment link from `create_payment_link`, use that flow’s REST order lookup. Signed webhooks apply to separately supported integrations.

- Public REST reference · <https://developer.pivota.cc/reference/rest> · [OpenAPI](https://developer.pivota.cc/developers/openapi.json)
- Supported events · <https://developer.pivota.cc/reference/webhooks> · <https://developer.pivota.cc/reference/webhooks.json>

## How can partners earn a commission?

**Bring your own product URL.** Keep your search and recommendations. A partner-supplied URL can qualify directly through AgenPaz. MerchPaz verifies attribution for that route separately from order confirmation. Checkout eligibility and commission eligibility are separate. External affiliate tracking does not carry over to standard AgenPaz orders.

**Refer a buyer to the store.** For a Pivota referral, preserve the returned `affiliate_url` exactly. A qualifying sale can earn credit when the buyer checks out at the store. A click alone earns nothing.

Confirm that your written agreement and an active merchant program cover the seller, market and purchase route. Pivota must verify that the qualifying sale came from you. Resolve overlapping claims with Pivota and count each qualifying sale once. Rank offers for the buyer. Disclose any applicable commission beside the recommendation or link. Returns and cancellations can reverse credit. Sandbox orders earn nothing.

Your agreement sets your share of net commission. Check the attribution window, settlement timing and payout threshold for each route.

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
