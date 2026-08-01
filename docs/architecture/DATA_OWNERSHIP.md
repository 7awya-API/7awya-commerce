# Data Ownership

## Authoritative systems

| Data domain                           | Authoritative system                 | Supabase role                                             |
| ------------------------------------- | ------------------------------------ | --------------------------------------------------------- |
| Products and variations               | WooCommerce                          | Optional event projection and external-reference mapping  |
| Prices and inventory                  | WooCommerce                          | Non-authoritative event history only                      |
| Cart and checkout                     | WooCommerce                          | No cart authority                                         |
| Orders and refunds                    | WooCommerce                          | Signed event projection and operational analytics only    |
| Payment status                        | WooCommerce/payment gateway          | Never recomputed in Supabase                              |
| Customer commerce records             | WooCommerce/WordPress                | Data-minimized event projection only when approved        |
| WordPress identities and capabilities | WordPress                            | No replacement authentication during current architecture |
| Vendor marketplace records            | Future approved vendor engine        | Adapter and analytics role only                           |
| Integration delivery state            | Supabase `integration` schema        | Authoritative for webhook ingestion and sync checkpoints  |
| Legacy pre-WordPress data             | Supabase `legacy_marketplace` schema | Archived reference only                                   |

## Invariants

- A commerce entity has one source of truth.
- The browser must not reconcile conflicting WooCommerce and Supabase commerce records.
- Supabase projections must carry WordPress/WooCommerce identifiers and remain rebuildable.
- Deleting a projection must not delete or mutate the authoritative WooCommerce record.
- Payment credentials and raw gateway secrets must never enter Supabase integration payloads.
- Personal data must be minimized, purpose-limited, access-controlled, and documented per event type.
- A future change to authority requires an ADR, migration plan, rollback plan, security review, and explicit owner approval.
