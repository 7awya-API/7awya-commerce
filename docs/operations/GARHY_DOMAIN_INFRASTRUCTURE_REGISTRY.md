# GARHY TECH — Domain & Infrastructure Registry
**Document ID:** GT-DIR-001  
**Version:** 1.0  
**Status:** Initial verified inventory; review and update as domains are verified  
**Last verified:** 2026-11-30 UTC  
**Classification:** Internal operational record

## 1. Verified domain record: garhy.tech

| Field | Verified value |
|---|---|
| Domain | garhy.tech |
| Registrar | Automattic Inc. |
| Registrar website | https://www.automattic.com/ |
| IANA Registrar ID | 1531 |
| Reseller | Aut O’Mattic A8C Ireland Limited |
| Registry | Radix |
| Registry Domain ID | DO_5309c499a890954707a69337cce0c47e-RADIX |
| Created | 2026-08-27 00:48:35 UTC |
| Updated | 2026-11-11 00:32:29 UTC |
| Registry / registrar expiry | 2027-08-27 00:48:35 UTC |
| Domain status | clientTransferProhibited |
| Nameservers | courtney.ns.cloudflare.com; donovan.ns.cloudflare.com |
| DNSSEC | Unsigned, according to lookup |
| Registrant privacy | RDAP data redacted; privacy organization shown as Knock Knock WHOIS Not There, LLC |
| Privacy contact URI | https://privatewho.is/ |
| Abuse contact | domainabuse@automattic.com |
| Abuse phone | +1.8772733049 |
| Registry RDAP | https://rdap.radix.host/rdap/domain/garhy.tech |
| Registrar RDAP | https://rdap.sawbuck.com/domain/garhy.tech |
| ICANN Lookup | https://lookup.icann.org/en/lookup?name=garhy.tech |

## 2. Interpretation
- Automattic Inc. is the registrar shown in the user-provided ICANN/RDAP result. The associated WordPress.com/Automattic account was not independently inspected.
- Cloudflare nameservers confirm DNS delegation at lookup time, not account ownership or the enabled Cloudflare services.
- clientTransferProhibited is consistent with a transfer lock; verify directly in the registrar dashboard.
- RDAP contact information is redacted; the privacy proxy details are not the registrant's personal contact.
- DNSSEC was reported as unsigned. Consider DNSSEC only after checking registrar support and Cloudflare's current configuration instructions.

## 3. Inventory — pending verification
| Domain | Registrar | Renewal date | DNS provider | Status |
|---|---|---|---|---|
| garhy.tech | Automattic Inc. | 2027-08-27 UTC | Cloudflare nameservers | Verified from user-provided RDAP output |
| garhy.ai | Unknown | Unknown | Unknown | Pending verification |
| hawya.store / exact store domain | Unknown | Unknown | Unknown | Confirm exact domain and verify |
| Other GARHY/HΛW¥A domains | Unknown | Unknown | Unknown | Audit pending |

Do not treat pending entries as confirmed registrations.

## 4. Responsibility map
| Layer | Provider/status | Responsibility |
|---|---|---|
| Registrar | Automattic Inc. for garhy.tech | Registration, renewal, transfer lock, account records |
| Authoritative DNS | Cloudflare nameservers (verified for garhy.tech) | DNS records, proxy settings if enabled, DNSSEC |
| Hosting/runtime | Not audited | Website hosting, builds, deployments |
| Email | Not audited | MX, SPF, DKIM, DMARC, mail service |
| CDN/WAF | Cloudflare features not independently confirmed | Edge, WAF, bot/performance services |
| TLS | Not audited | TLS configuration and certificates |
| Monitoring | Not audited | Uptime, DNS, TLS, renewal alerts |

## 5. Ownership and renewal safeguards
1. Verify registrar account owner and login email.
2. Enable MFA/passkey; store recovery codes in a password manager.
3. Confirm auto-renew and valid payment method.
4. Set reminders at 90, 60, 30, and 14 days before expiry.
5. Confirm transfer lock is enabled unless a planned transfer is in progress.
6. Do not store recovery codes, credentials, API tokens, or secrets in this document or GitHub.
7. Document recovery paths for at least two authorized administrators.
8. Audit account sessions and connected devices periodically.
9. Use an independent, secure account email.
10. Maintain and periodically test an access-recovery runbook.

## 6. Cloudflare safeguards
- Confirm the Cloudflare account and zone for garhy.tech.
- Export DNS records before major changes.
- Review stale, unintended, or exposed records.
- Avoid proxying unsupported services.
- Verify MX, SPF, DKIM, and DMARC before relying on domain email.
- Enable DNSSEC only with a planned, verified DS sequence.
- Never publish tokens, zone secrets, private keys, or credentials.

## 7. Email DNS checklist (not audited)
- [ ] MX records match active provider
- [ ] SPF exists, is not duplicated, and authorizes intended senders
- [ ] DKIM keys published for sending services
- [ ] DMARC published; begin with monitored policy if appropriate
- [ ] Transactional email tested (orders, account verification, support)
- [ ] Obsolete sender services removed only after confirming unused

## 8. Operational audit checklist
- [ ] Fresh ICANN/RDAP snapshot for garhy.tech
- [ ] Registrar access and auto-renew verified
- [ ] Payment method expiry checked
- [ ] MFA/passkey and recovery reviewed
- [ ] Transfer lock verified
- [ ] Cloudflare zone ownership verified
- [ ] DNS export and review completed
- [ ] DNSSEC reconciled
- [ ] TLS/HTTPS checked
- [ ] Email DNS audited
- [ ] garhy.ai verified
- [ ] Exact hawya.store / store domain verified
- [ ] Additional domains and subdomains inventoried
- [ ] Expiry monitoring tested
- [ ] Recovery runbook tested

## 9. Renewal reminders — garhy.tech
Expiry: 2027-08-27 00:48:35 UTC

| Milestone | Reminder date UTC | Action |
|---|---|---|
| 90 days | 2027-05-29 | Confirm renewal, billing and access |
| 60 days | 2027-06-28 | Confirm MFA, recovery and DNS |
| 30 days | 2027-07-28 | Check payment method and renewal |
| 14 days | 2027-08-13 | Escalation check |
| Expiry | 2027-08-27 | Confirm renewal completed |

Dates are approximate reminders derived from the RDAP expiry; confirm renewal status in the registrar dashboard.

## 10. Change log
| Date | Change | Evidence |
|---|---|---|
| 2026-11-30 | Recorded garhy.tech registrar, dates, nameservers, status, privacy and DNSSEC report | User-provided ICANN/RDAP output |

## 11. Evidence limitations
This registry is based on ICANN Lookup/RDAP output supplied by the user for garhy.tech on 2026-11-30. Registrar account, Cloudflare account, DNS records, auto-renew, payment, hosting, email, and other domains were not independently inspected. Pending items remain unverified.

## 12. Official references
- ICANN Lookup: https://lookup.icann.org/
- Automattic: https://www.automattic.com/
- WordPress.com Domains: https://wordpress.com/domains
- Cloudflare: https://www.cloudflare.com/
- Radix RDAP: https://rdap.radix.host/rdap/domain/garhy.tech
- Registrar RDAP: https://rdap.sawbuck.com/domain/garhy.tech
