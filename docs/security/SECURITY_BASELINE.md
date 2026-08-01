# Security Baseline

- Sanitize untrusted input and escape output for its final context.
- Require nonces and capability checks for state-changing admin actions.
- Require explicit REST permission callbacks.
- Use prepared queries for any future direct database access.
- Apply least privilege to customer, vendor, staff, and administrator roles.
- Never store payment credentials in custom tables or logs.
- Verify signatures and replay protection for future webhooks.
- Keep secrets outside Git and rotate any exposed credential immediately.
- Log privileged marketplace actions without logging sensitive payloads.
- Review dependencies and licenses before introduction.
- Report vulnerabilities privately to `security@garhy.ai`.
