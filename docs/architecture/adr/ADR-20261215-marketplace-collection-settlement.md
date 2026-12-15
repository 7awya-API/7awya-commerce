# ADR: bol-aligned marketplace commerce, collections and seller settlements

- **Date:** 2026-12-15
- **Status:** Adopt the operating principles; payment execution remains disabled pending legal and PSP approval.
- **Scope:** GARHY Market / HΛW¥A storefront and native commerce platform.
- **Decision owners:** GARHY TECH platform owner, finance, security and legal reviewers.

## 1. Decision summary

Adopt the commercially relevant parts of bol.com's partner model without copying bol's protected product, brand, interface, wording, software or trade dress:

1. The customer completes one marketplace checkout and sees one clear amount due.
2. The marketplace coordinates collection through a payment service provider that is expressly approved for marketplace payments and connected sellers in each launch jurisdiction.
3. Each seller remains independently identifiable in the order and fulfilment record. The legal seller, invoice issuer, tax treatment and agency/collection authority must be defined in the applicable local contracts; the platform must not imply a legal structure that has not been reviewed.
4. The marketplace calculates contractually agreed commissions and other disclosed charges, maintains a fully auditable net balance per seller, and requests payouts only through the approved PSP.
5. Seller finance views provide period statements, itemised order-level entries, credits/debits, refunds, reserves, payout status and downloadable records.
6. Refunds, returns, chargebacks, failed delivery and COD reconciliation are first-class financial events, not manual spreadsheet adjustments.
7. No customer funds are collected, safeguarded, pooled or paid out by GARHY until counsel and the chosen PSP confirm the permitted funds flow, licensing/agency model, safeguarding responsibilities and contractual disclosures.

This ADR is an architecture decision, not a legal opinion and not authorisation to activate payment processing.

## 2. bol.com operating facts used as reference

The following are product-model observations from bol's current public partner documentation, not terms GARHY can adopt verbatim:

- bol says that the customer pays bol, and bol supplies the payment overview and processes that customer payment. bol also states that the partner remains responsible for relevant seller/business obligations, including certain invoice obligations. [Billing information](https://api.bol.com/retailer/public/Retailer-API/v10/functional/retailer-api/billing-information.html)
- bol's sales invoice aggregates sales and costs for an invoice period; commissions and shipping-label costs are deducted, while returns are settled in the period in which the return is processed. Outstanding amounts can be offset against the seller's proceeds. [Sales invoice](https://partnerplatform.bol.com/en/idp/sales-invoice)
- bol describes a fixed commission per item plus a variable percentage that depends on category and, in some cases, price. [Commission](https://partnerplatform.bol.com/en/idp/commission)
- bol's public payout help describes monthly and twice-monthly payout options and a seven-day reserve for the twice-monthly option. Its May 2026 terms separately state payment is in principle monthly and allow withholding for items not yet delivered. The source documents therefore show why payout cadence, reserve and eligibility must follow the applicable seller agreement and account configuration, not a copied hard-coded rule. [Payout model](https://partnerplatform.bol.com/en/idp/payout-model) · [May 2026 terms update](https://partnerplatform.bol.com/en/nadp/this-changes-next-quarter-in-our-terms-and-conditions-may-2026)
- bol's Finance area exposes interim period figures, paid/unpaid invoices and invoice specifications that can be filtered by order number or product identifier. [Finance tab and invoice specification](https://partnerplatform.bol.com/en/idp/finance-page-seller-account)

## 3. GARHY target order and seller model

### 3.1 Product versus seller offer

Separate the common catalogue definition from a seller's commercial offer.

- **Product:** canonical product identity, attributes, GTIN/EAN where applicable, media, category and compliance metadata.
- **Seller offer:** seller-owned SKU, price, currency, available quantity, condition, fulfilment method, delivery promise, warranty/return terms, offer status and market eligibility.
- Multiple eligible sellers may offer the same canonical product. Search and product detail pages can compare offers only where the data is complete and the comparison is fair.
- Do not fabricate seller names, stock, ratings, reviews, delivery promises or prices. Unverified offers remain non-purchasable drafts.

### 3.2 Checkout and order decomposition

- A customer cart may contain offers from multiple sellers only when every offer is serviceable in the selected market and compatible with the cart's currency, tax and delivery rules.
- The checkout creates one parent marketplace order and deterministic seller suborders. Each order line is permanently associated with the seller offer accepted at checkout.
- Store immutable snapshots of seller identity, offer/SKU, product title, unit price, tax basis, currency, quantity, delivery method, policy versions and commission-rule version.
- Seller teams can access only their own offers, suborders, buyer information needed to fulfil those suborders, shipment evidence and settlement statements.
- Customer-facing order history presents a unified purchase with clear per-seller fulfilment segments and a single marketplace support entry point.

### 3.3 Commission and price waterfall

Configure the commission rule by market, category/subcategory, seller contract, product price band and effective date. The rule engine must support (where contractually approved):

- a fixed per-item component;
- a variable percentage component;
- category or price-band exceptions;
- commission tax treatment;
- separately disclosed logistics, fulfilment, payment and service fees;
- credits, agreed discounts and commission reversals for eligible cancellations/returns.

No commission percentage, fixed fee, tax rate or seller payout frequency is preconfigured by this ADR. Every calculation stores the exact rule/version used, calculation base, rounded amount, currency and reason code. A seller must be able to reproduce each invoice line from the detail statement.

### 3.4 Financial ledger and settlement

Implement an immutable, double-entry subledger before enabling payouts:

- separate ledger accounts for seller payable, platform commission revenue, PSP clearing, refunds/returns payable, shipping/fulfilment charges, reserve/hold balances, chargebacks and COD clearing;
- every posting has a unique idempotency key, source event, order/suborder/line reference, seller, currency, effective timestamp, created timestamp and actor/system identity;
- corrections use reversal and replacement entries; posted entries are never edited or deleted;
- each seller statement reconciles gross item proceeds to commissions, other contractually permitted fees, refunds, reserves, adjustments and net payable;
- payout batches reference immutable statement lines and PSP transfer IDs; provider webhooks are signature-verified, replay-safe and idempotent;
- reconcile PSP balance transactions, seller transfers, bank settlement reports and the internal ledger. Unmatched amounts enter an exception queue and are not silently written off;
- never net balances across sellers or currencies without an explicit, legally reviewed contract and separately recorded FX conversion.

The PSP must own the regulated money movement and seller payout mechanism unless legal review explicitly approves another structure. Do not create a withdrawable GARHY wallet or store card/bank credentials.

### 3.5 Payout eligibility and reserves

A payout policy must be configuration- and contract-driven per jurisdiction and seller tier. The policy must consider delivery confirmation, return windows where applicable, cancellations, disputes, chargebacks, fraud signals, negative balances, outstanding fees and regulatory holds.

An undelivered item may remain payout-ineligible where the applicable contract and law permit it. Reserve amounts, release dates, payout frequencies, thresholds and suspension rules must be explicit to sellers before sale. No bol reserve period or payout schedule is copied as a default.

### 3.6 Returns, refunds and delivery

- Returns and refunds are order-line and seller-suborder aware; partial returns must calculate line-level commission/fee reversals correctly.
- A refund is sent through the original approved payment rail whenever possible, with provider reference, reason, amount and status reconciled to the ledger.
- Cancellation before fulfilment, return after delivery, lost shipment, damaged shipment and chargeback each have distinct reason and financial treatment.
- Cash on delivery is not treated as collected at order placement or merely when a seller marks an order shipped. COD becomes collected only after delivery/cash receipt evidence and carrier remittance reconciliation; seller payout is derived from verified remittance less approved deductions.
- Delivery status is supported by carrier events and track-and-trace evidence; disputed or contradictory events are reviewed rather than automatically released.

## 4. Trust, governance and security controls

### Seller onboarding
Require KYB/business identity checks, beneficial-owner checks where required, tax and invoicing details, market eligibility, returns address, product compliance evidence and PSP-connected payout account verification. Keep sensitive KYC documents in an access-controlled provider or storage boundary with retention policy; do not place raw bank details in catalogue or application logs.

### Roles and segregation of duties
Use tenant-scoped permissions for seller owner, seller operator, catalog moderator, customer support, finance analyst, settlement operator, risk analyst and platform owner. Seller users cannot view another seller's records. Finance users may prepare settlements; a separate authorised approver releases them where the PSP and operational model support maker/checker approval. High-risk account, payout, commission and refund changes require re-authentication, audit events and reason codes.

### Audit and operational controls
Record immutable audit events for seller verification, product publication, price/stock changes, order assignment, commission rule changes, refunds, payout creation/approval, payout failure, manual adjustment and account suspension. Add reconciliation dashboards and alerts for duplicate webhooks, missed events, ledger imbalance, stale pending payouts and repeated delivery exceptions.

### Customer transparency
At checkout, show the actual seller identity and seller-specific terms where required, a clear total and delivery estimate, payment status, refund route and support channel. Do not suppress legally required seller or invoice information merely to imitate a marketplace presentation.

## 5. Required implementation sequence

1. **ADR and jurisdiction lock:** identify each initial market, contracting entity, customer/seller roles, VAT/tax and invoice requirements, consumer returns rules, data residency/retention and any collection/safeguarding obligations.
2. **Provider selection:** choose a PSP with documented marketplace/connected-account capabilities in each initial market: seller onboarding/KYB, platform fees, split or destination charges, delayed transfers, refunds, disputes, COD support or documented carrier reconciliation, webhooks and balance reconciliation.
3. **Data model:** add seller organisations, memberships/roles, verification cases, product offers, seller-specific inventory, order suborders, commission rules/versions, immutable ledger, statements, reserves, payout requests and reconciliation exceptions through additive migrations.
4. **API and isolation:** tenant-aware server-only endpoints; no browser direct access to financial tables; strict RLS and service-role boundaries; schema validation; idempotency and signed webhooks.
5. **Operations UI:** seller onboarding, seller dashboard, finance statements, order fulfilment, returns, moderation and support; maker/checker approval for sensitive actions.
6. **Preview certification:** synthetic QA-only data; PSP sandbox; end-to-end tests for one seller and mixed-seller orders, partial returns, duplicate/out-of-order webhooks, payout holds, failed transfers and COD variance.
7. **Limited pilot:** small, contractually onboarded seller cohort only after counsel/provider sign-off, reconciliation acceptance and incident/rollback playbooks.
8. **Production activation:** separate documented approval for live payment capture, seller transfers and any change to the live customer checkout.

## 6. Hard release gates

Do not enable live marketplace collection or seller payouts until all of the following are evidenced:

- named launch jurisdictions and an approved legal entity/agency/funds-flow analysis;
- reviewed customer terms, seller agreement, commission schedule, refunds/returns policy, privacy notices and invoice responsibility;
- signed PSP agreement and enabled marketplace product for the exact jurisdictions;
- completed PSP KYB/connected-account onboarding for each seller;
- verified payout destinations held by the PSP, not raw credentials in GARHY;
- signed webhook verification, event replay protection, idempotent accounting and daily reconciliation;
- immutable balanced ledger and audited statements tested against PSP test-mode transactions;
- segregation of duties, privileged MFA/re-authentication and finance approval controls;
- dispute, refund, chargeback, COD, negative-balance, reserve and incident procedures;
- successful exact-SHA Preview, security, accessibility, browser and financial E2E tests;
- explicit owner approval for production release.

**Draft implementation status:** this PR adds an additive, server-only schema migration at `supabase/migrations/20261215090000_garhy_marketplace_seller_financial_foundation.sql` for seller organisations and memberships, verification references, seller-owned offers, seller suborders, versioned commission rules, immutable double-entry journal headers/lines, seller statements, payout request references and audit events. The migration has **not** been applied to the live Supabase project. Existing checkout remains single-merchant: the current `(cart_id, product_id)` uniqueness and `ON CONFLICT` RPC contract are preserved, and multi-offer cart creation is not enabled by this migration. Runtime onboarding, seller-scoped APIs, order splitting, settlement calculation, PSP integration and payout execution remain future cutover work and must pass the gates above.

**Current baseline:** the inspected native commerce schema is a single-merchant model; it does not yet contain first-class seller ownership, seller suborders, commission rules or a settlement ledger. The current database audit showed one active payment method (cash on delivery) and no native commerce products or orders. This ADR does not alter live payment methods or move any money.

## 7. Explicitly out of scope

- Copying bol's code, brand identity, UI, text, commercial terms or commission rates.
- Selecting a PSP or asserting that one provider supports a given country before written verification.
- Activating cards, wallets, bank transfers, split payments or live seller withdrawals.
- Creating fake sellers, offers, orders, reviews, balances or settlement figures.
- Treating customer stored value as a marketplace settlement balance.
- Deploying or changing production domains, DNS, Supabase settings or live payment configuration.
