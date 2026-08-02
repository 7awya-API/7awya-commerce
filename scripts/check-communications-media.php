<?php
/**
 * Verify immutable embedded communications media against its manifest.
 */

declare(strict_types=1);

$root         = dirname(__DIR__);
$embeddedRoot = $root . '/wp-content/themes/gt-marketplace-theme/assets/media/embedded';
$manifestPath = $embeddedRoot . '/manifest.json';
$assets       = array(
    'panther' => 'image/webp',
    'office'  => 'image/webp',
    'intro'   => 'video/mp4',
);

/**
 * Stop validation with a clear error.
 */
function failMediaValidation(string $message): never
{
    fwrite(STDERR, "ERROR: {$message}\n");
    exit(1);
}

/**
 * Confirm an asset's decoded bytes match its declared MIME type.
 */
function mediaMatchesMime(string $bytes, string $mime): bool
{
    return match ($mime) {
        'image/webp' => strlen($bytes) >= 12
            && substr($bytes, 0, 4) === 'RIFF'
            && substr($bytes, 8, 4) === 'WEBP',
        'video/mp4' => strlen($bytes) >= 12
            && substr($bytes, 4, 4) === 'ftyp',
        default => false,
    };
}

$manifestContents = file_get_contents($manifestPath);

if ($manifestContents === false) {
    failMediaValidation('embedded media manifest is missing or unreadable.');
}

try {
    $manifest = json_decode($manifestContents, true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $exception) {
    failMediaValidation('embedded media manifest is invalid JSON: ' . $exception->getMessage());
}

if (!is_array($manifest) || ($manifest['encoding'] ?? null) !== 'base64-sharded') {
    failMediaValidation('embedded media manifest has an unsupported encoding contract.');
}

foreach ($assets as $asset => $mime) {
    $metadata = $manifest[$asset] ?? null;

    if (
        !is_array($metadata)
        || ($metadata['mime'] ?? null) !== $mime
        || !is_int($metadata['bytes'] ?? null)
        || !is_int($metadata['parts'] ?? null)
        || !is_string($metadata['sha256'] ?? null)
        || $metadata['bytes'] < 1
        || $metadata['parts'] < 1
        || preg_match('/\A[a-f0-9]{64}\z/', $metadata['sha256']) !== 1
    ) {
        failMediaValidation("manifest metadata is invalid for {$asset}.");
    }

    $parts = glob($embeddedRoot . '/' . $asset . '/*.asset');

    if ($parts === false || count($parts) !== $metadata['parts']) {
        failMediaValidation("shard count does not match the manifest for {$asset}.");
    }

    sort($parts, SORT_STRING);
    $encoded = '';

    foreach ($parts as $index => $part) {
        $expectedName = sprintf('%03d.asset', $index);

        if (basename($part) !== $expectedName) {
            failMediaValidation("non-sequential shard name for {$asset}: " . basename($part));
        }

        $chunk = file_get_contents($part);

        if ($chunk === false) {
            failMediaValidation("unreadable shard for {$asset}: {$expectedName}");
        }

        $normalized = preg_replace('/\s+/', '', $chunk);

        if ($normalized === null || $normalized === '') {
            failMediaValidation("empty or invalid shard for {$asset}: {$expectedName}");
        }

        $encoded .= $normalized;
    }

    $decoded = base64_decode($encoded, true);

    if ($decoded === false) {
        failMediaValidation("strict Base64 decoding failed for {$asset}.");
    }

    if (strlen($decoded) !== $metadata['bytes']) {
        failMediaValidation("decoded byte length does not match the manifest for {$asset}.");
    }

    $actualHash = hash('sha256', $decoded);

    if (!hash_equals($metadata['sha256'], $actualHash)) {
        failMediaValidation("SHA-256 does not match the manifest for {$asset}.");
    }

    if (!mediaMatchesMime($decoded, $mime)) {
        failMediaValidation("file signature does not match {$mime} for {$asset}.");
    }

    printf(
        "Embedded media PASS: %s (%d bytes, %d shards, %s)\n",
        $asset,
        $metadata['bytes'],
        $metadata['parts'],
        $actualHash
    );
}

printf("Embedded communications media: PASS\n");
