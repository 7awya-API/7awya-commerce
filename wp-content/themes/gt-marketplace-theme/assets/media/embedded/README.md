# Embedded communications media

These files are immutable production asset shards, not upload staging files. Direct binary writes through the integration corrupted earlier assets, so the verified optimized WebP and MP4 bytes are stored as ordered Base64 shards.

`inc/communications/media.php` reconstructs an asset only after validating all of the following against `manifest.json`:

- declared MIME type;
- exact sequential shard names and shard count;
- strict Base64 decoding;
- decoded byte length;
- SHA-256 digest using constant-time comparison;
- WebP or MP4 file signature.

`scripts/check-communications-media.php` enforces the same contract during structural repository validation. A missing, reordered, truncated, modified, or incorrectly typed shard fails validation and prevents the asset from being rendered.

The numbered shard order is part of each asset's integrity contract; changes require regenerating and re-verifying the complete asset against the manifest.

The panther artwork is decorative owner-supplied reference media only. It must never be interpreted as or substituted for the official GT Marketplace logo required by Phase 04.
