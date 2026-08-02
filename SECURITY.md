# Security Policy

## Reporting a vulnerability

Report suspected vulnerabilities privately to `security@garhy.ai`. Do not open a public GitHub issue, post proof-of-concept code publicly, or contact customers about an unverified issue.

Include:

- the affected component, route, version, and environment;
- the security impact and realistic attack preconditions;
- concise reproduction steps;
- relevant requests, responses, screenshots, and logs with secrets and personal data removed;
- whether the issue is actively exploited;
- any proposed mitigation.

Never include credentials, session cookies, authorization headers, customer data, payment data, private keys, database exports, or production secrets in the initial report.

## Research boundaries

Good-faith testing must avoid privacy violations, data destruction, service degradation, spam, social engineering, credential attacks, payment attempts, persistent access, or accessing data that does not belong to the researcher. Stop testing and report immediately if sensitive data becomes visible.

## Response process

GARHY TECH will triage reports based on exploitability and impact, preserve relevant evidence, restrict access to the report, and coordinate remediation and disclosure. Submission does not guarantee a bounty or payment unless a separate written program explicitly states one.

## Operational security

Production secrets belong only in approved secret managers or protected environment variables. Elevated Supabase keys, database credentials, Cloudflare tokens, payment secrets, WordPress salts, and private certificates must never be committed to this repository or exposed to browser code.
