# Validation Contract

Do not report a successful media import until the final GitHub blobs exist at the production paths and match the documented size and SHA-256 values. Do not report JavaScript, PHP, repository, security, or runtime checks as passing unless the corresponding GitHub Actions run has completed successfully for the current head.

The current branch remains a draft review branch until those conditions are satisfied.
