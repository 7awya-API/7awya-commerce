# Bootstrap Report

| Item                                | Status                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| Repository                          | `Garhy-tech/gt-marketplace-wordpress`                                                 |
| Visibility                          | Private                                                                               |
| Default branch                      | `main`                                                                                |
| Foundation branch                   | `codex/phase-01-foundation`                                                           |
| Supabase integration branch         | `chatgpt/supabase-integration-foundation`                                             |
| Company                             | GARHY TECH                                                                            |
| Canonical domain                    | `https://garhy.ai`                                                                    |
| Theme scaffold                      | CREATED                                                                               |
| Core plugin scaffold                | CREATED                                                                               |
| Core page templates                 | CREATED                                                                               |
| WooCommerce authority boundary      | CREATED                                                                               |
| REST namespace boundary             | CREATED; no public routes                                                             |
| Security and domain checks          | CREATED                                                                               |
| Developer and Codex documentation   | CREATED                                                                               |
| Supabase project                    | `GT-Marketplace` / `mtbnoqqfhpplpgzzgnth`                                             |
| Supabase project health             | ACTIVE_HEALTHY                                                                        |
| Supabase region                     | `eu-west-3`                                                                           |
| Legacy commerce schema              | PRESERVED under `legacy_marketplace`                                                  |
| Legacy records                      | 50 brands and 34 categories preserved; other legacy commerce tables empty             |
| Legacy browser access               | DENIED for `anon` and `authenticated`                                                 |
| Backend integration schema          | CREATED under `integration`                                                           |
| WooCommerce source of truth         | ENFORCED BY ARCHITECTURE                                                              |
| HMAC Edge Function                  | DEPLOYED: `gt-marketplace-ingest`                                                     |
| Edge Function custom authentication | IMPLEMENTED                                                                           |
| Browser RPC execution               | DENIED                                                                                |
| Service-role RPC execution          | GRANTED                                                                               |
| Supabase security advisor           | No ERROR or WARN findings after alignment; two INFO notices remain on archived tables |
| Shared webhook secret               | NOT CONFIGURED; runtime delivery intentionally disabled                               |
| Vercel configuration                | ABSENT                                                                                |
| Production hosting                  | NOT CONFIGURED                                                                        |
| Official logo                       | INTENTIONALLY NOT COMMITTED                                                           |
| Dependency lock files               | PENDING ENVIRONMENT INSTALLATION                                                      |
| Composer/npm installation           | NOT RUN IN TARGET PROJECT ENVIRONMENT                                                 |
| Docker/wp-env activation test       | SKIPPED: no computer environment available                                            |
| Playwright end-to-end test          | SKIPPED: no computer/browser environment available                                    |
| Signed webhook end-to-end test      | SKIPPED: hosting and shared secret are not configured                                 |

## Current implementation note

ChatGPT is the primary code implementer and repository reviewer. Codex will later operate the full computer environment and execute dependency installation, WordPress/WooCommerce activation, automated tests, browser tests, Supabase migration parity checks, Edge Function tests, and release-package validation.

No environment-dependent or end-to-end check is claimed as passed. Draft pull requests must remain unmerged until their required runtime validation is complete.
