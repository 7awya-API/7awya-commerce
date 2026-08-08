# Dependency Risk Policy

## Runtime dependencies

The WordPress theme and plugin currently ship no npm runtime dependency bundle. Production JavaScript dependencies must be reviewed separately before they are introduced.

CI blocks npm findings at **high** severity or above for non-development dependencies:

```bash
npm audit --omit=dev --audit-level=high
```

Composer dependencies are audited without reducing the severity threshold:

```bash
composer audit
```

## Development toolchain

`@wordpress/scripts` and `@wordpress/env` currently introduce transitive high-severity advisories in tooling packages used only during local development and CI. They are not included in the distributable theme or plugin ZIP files and are not loaded by the production WordPress runtime.

A forced automated fix currently proposes an incompatible downgrade of the WordPress tooling. That downgrade is not applied because it would weaken the selected build and validation architecture without resolving risk through a supported upgrade path.

CI therefore:

- blocks all **critical** development-tool findings;
- reports moderate and high development-tool findings for review;
- blocks high runtime findings;
- prevents development dependencies from entering release packages;
- requires re-evaluation when WordPress publishes compatible patched tool releases.

```bash
npm audit --include=dev --audit-level=critical
```

This is a scoped risk decision, not a declaration that the development advisories are fixed. Codex must re-run the complete audit after dependency lock files are committed and before every release.

## Required response

A development-tool advisory becomes release-blocking when any of the following applies:

- it affects a package included in a release archive;
- it is reachable through repository-controlled input during CI or packaging;
- it permits credential theft, arbitrary code execution, or artifact tampering in the actual workflow;
- a compatible patched version becomes available;
- the threat model or deployment architecture changes.
