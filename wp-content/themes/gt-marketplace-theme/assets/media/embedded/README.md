# Embedded communications media

These files are immutable production asset shards, not upload staging files. Direct binary writes through the integration corrupted earlier assets, so the verified optimized WebP and MP4 bytes are stored as ordered Base64 shards.

`inc/communications/media.php` reads the sorted shards, performs strict Base64 validation, and emits local data URIs. The expected byte sizes and SHA-256 digests are recorded in `manifest.json`.

The numbered shard order is part of each asset's integrity contract; changes require regenerating and re-verifying the complete asset against the manifest.

The panther artwork is decorative owner-supplied reference media only. It must never be interpreted as or substituted for the official GT Marketplace logo required by Phase 04.
