# Specialist tools: verified primary sources (24 Oct 2026)

These are defensible specialist candidates, not a verified market-share ranking. No independent adoption figures were researched. Avoid stating any is objectively most used on Booking.com.

## PriceLabs

- Official direct Booking.com integration: PMS is no longer mandatory. Connection through Extranet Connectivity Provider, then add property ID to PriceLabs. Sends prices and minimum-stay rules; **does not sync availability**. PMS/channel manager remains useful for multi-channel inventory.
- Source: https://hello.pricelabs.co/connect-booking-com/
- Direct integration launch announcement dated Jul 30 2025; vendor then said >600,000 listings worldwide. This is self-reported overall usage, not Booking.com market share.
- Source: https://hello.pricelabs.co/blog/pricelabs-launches-official-booking-com-integration/?amp=1
- Plans FAQ: Europe / US / UK / Canada / AU / NZ / Israel $19.99 USD for first listing/month plus applicable taxes, sliding volume discount; 30-day trial. Page prominently displays $14.49/listing with 10-listing calculator ($144.90 total), so do not mistake it for the one-listing price. Optional 1% revenue plan. One daily automated sync included; additional sync $1/listing/month. 30+ customizations, last minute / far future / seasonal / demand adjustments, base-price and min-stay recommendations, performance analytics.
- Source: https://hello.pricelabs.co/plans/
- Customer API supports price retrieval and rule/settings updates for actively syncing listings; prices updated every 24h. Potential integration into own app later, rather than building pricing algorithm.
- Source: https://developers.pricelabs.co/customer-api/api-reference/overview

## Beyond

- Vendor says direct Booking.com or via supported PMS. Article date is July 23 2026 but prose references pandemic, so use capability claim, not launch date as historical evidence.
- Source: https://beyondpricing.com/blog/beyond-continues-global-expansion-with-booking-com-integration
- Official billing support updated Sept 10 2026: default **1% of bookings, paid on booking**, alternative **1.49% Pay on Stay**. Fee base includes nightly rent and additional fees (e.g. cleaning / extra guest), generally excludes taxes and security deposits; cancellation rules may retain service fees. Onboarding credit rather than assuming blog's 30-day trial still applies.
- Source: https://support.beyondpricing.com/en_us/how-much-does-beyond-cost-and-how-does-billing-work-rJYsLriSO
- Sensible candidate to compare if % pricing preferred; no unsupported superiority claim.

## Wheelhouse

- Booking.com reached **via PMS partner**, per official support dated May 6 2025 (crawled today); list includes Guesty, Hostaway, Hostfully, Hospitable, iGMS, Rentals United, Smoobu, OwnerRez, Uplisting etc. Page explicitly says direct integration being worked on, so do not promise direct Booking.com connection.
- Source: https://help.usewheelhouse.com/en/articles/1030859-does-wheelhouse-integrate-with-homeaway-vrbo-or-booking-com
- Pro Flat **$19.99/listing/month**, 10-49 listings $16.99; Pro Flex **1% revenue**, $2.99 minimum monthly per listing, excludes taxes/fees, billed on reservation and cancellations refunded. Free account can preview recommendations; paying enables automated daily syncing. All copied claims <200-word source budget.
- Source: https://www.usewheelhouse.com/pricing
- Data-driven, rule-based, or hybrid pricing; controls for demand sensitivity, min/max, min stays, gap nights, occupancy and revenue pacing, individual fixed overrides. Useful for hands-on revenue management / hybrid strategy.
- Source: https://www.usewheelhouse.com/dynamic-pricing
- Absolute Minimum is a hard guardrail even through manual fixed overrides; regular minimum can be bypassed by fixed rates. Relevant if proposing strict safety floor.
- Source: https://help.usewheelhouse.com/en/articles/13694625-how-minimum-prices-are-enforced-across-pricing-rules

## Interpretation for final answer

- For a handful of Booking.com apartments without PMS, PriceLabs direct is a straightforward first pilot; Beyond direct is another option. If already using PMS, shortlist compatible providers first.
- Typical deployment architecture is pricing engine -> PMS/channel manager -> Booking.com and other channels; direct connection is now possible with some engines.
- Semi-automated need not mean approving every daily price: preview before enabling sync; then run automated within minimums, maximums and override rules, with weekly review. Verify approval workflow for any vendor before claiming per-change approval queue.
- Prices are indicative USD before tax, contracts and local requirements; PMS charges can be additional.
