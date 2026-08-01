# Bootstrap Report

| Item                                | Status                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------- |
| Repository                          | `Garhy-tech/gt-marketplace-wordpress`                                     |
| Visibility                          | Private                                                                   |
| Default branch                      | `main`                                                                    |
| Foundation branch                   | `codex/phase-01-foundation`                                               |
| Supabase integration branch         | `chatgpt/supabase-integration-foundation`                                 |
| Company                             | GARHY TECH                                                                |
| Canonical domain                    | `https://garhy.ai`                                                        |
| Theme scaffold                      | CREATED                                                                   |
| Core plugin scaffold                | CREATED                                                                   |
| Core page templates                 | CREATED                                                                   |
| WooCommerce authority boundary      | CREATED                                                                   |
| REST namespace boundary             | CREATED; no public routes                                                 |
| Security and domain checks          | PASS in GitHub Actions                                                    |
| PHP syntax and coding standards     | PASS in GitHub Actions                                                    |
| PHPStan static analysis             | PASS in GitHub Actions                                                    |
| PHPUnit unit tests                  | PASS in GitHub Actions                                                    |
| Composer validation and audit       | PASS in GitHub Actions                                                    |
| JavaScript lint                     | PASS in GitHub Actions                                                    |
| Prettier formatting                 | PASS in GitHub Actions                                                    |
| TypeScript typecheck                | PASS in GitHub Actions                                                    |
| npm runtime audit gate              | PASS; no high-severity runtime dependency finding                         |
| npm development audit gate          | PASS at critical threshold; inherited high dev-tool findings documented   |
| Dependency lock files               | COMMITTED: `composer.lock` and `package-lock.json`                        |
| Supabase project                    | `GT-Marketplace` / `mtbnoqqfhpplpgzzgnth`                                 |
| Supabase project health             | ACTIVE_HEALTHY                                                            |
| Supabase region                     | `eu-west-3`                                                               |
| Legacy commerce schema              | PRESERVED under `legacy_marketplace`                                      |
| Legacy records                      | 50 brands and 34 categories preserved; other legacy commerce tables empty |
| Legacy browser access               | DENIED for `anon` and `authenticated`                                     |
| Backend integration schema          | CREATED under `integration`                                               |
| WooCommerce source of truth         | ENFORCED BY ARCHITECTURE                                                  |
| HMAC Edge Function                  | DEPLOYED: `gt-marketplace-ingest`                                         |
| Edge Function custom authentication | IMPLEMENTED                                                               |
| Browser RPC execution               | DENIED                                                                    |
| Service-role RPC execution          | GRANTED                                                                   |
| Supabase security advisor           | No ERROR or WARN findings; two INFO notices remain on archived tables     |
| Shared webhook secret               | NOT CONFIGURED; runtime delivery intentionally disabled                   |
| Vercel configuration                | ABSENT                                                                    |
| Production hosting                  | NOT CONFIGURED                                                            |
| Official logo                       | INTENTIONALLY NOT COMMITTED                                               |
| Docker/wp-env activation test       | PENDING: no computer environment available                                |
| Playwright browser test             | PENDING: no computer/browser environment available                        |
| Signed webhook end-to-end test      | PENDING: hosting and shared secret are not configured                     |

## Current implementation note

ChatGPT is the primary code implementer and repository reviewer. GitHub Actions now validates repository policy, PHP syntax and standards, PHPStan, PHPUnit, Composer security, JavaScript lint, formatting, TypeScript, and risk-based npm audit gates.

Codex will later operate the full computer environment for WordPress/WooCommerce activation, Docker and wp-env, browser testing, Supabase migration parity, signed webhook integration tests, and release-package validation.

No pending end-to-end check is claimed as passed. Draft pull requests must remain unmerged until their required runtime validation is complete.
