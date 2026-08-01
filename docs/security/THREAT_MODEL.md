# Initial Threat Model

## Protected assets

Customer identity data, vendor data, orders, prices, commissions, inventory, administrator capabilities, integration credentials, webhook authenticity, and audit records.

## Principal threats

- account takeover and privilege escalation;
- insecure direct object references across customers or vendors;
- price, discount, commission, or payout manipulation;
- malicious uploads and stored cross-site scripting;
- CSRF against administrative or vendor actions;
- injection through search, filters, imports, or integrations;
- webhook forgery and replay;
- dependency or build-pipeline compromise;
- sensitive-data leakage through logs, exports, analytics, or backups;
- denial of service against search, checkout, or custom APIs.

## Required controls

Least privilege, object-ownership checks, nonces, REST permission callbacks, contextual escaping, input validation, prepared queries, signed webhooks, rate limits, secret isolation, dependency review, immutable audit intent, and security-focused regression tests.
