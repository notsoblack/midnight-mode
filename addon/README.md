# Midnight Mode add-on

This is a **renderer-only** MosAIc tab add-on. There is intentionally no
`addon.js`/`main.entry`: MosAIc 0.1.13 permits privileged add-on main modules
only for its allowlisted first-party `hyperinsight` add-on. The proposed
`addon/ui` directory is named `renderer/` because that is what the actual
`renderer.entry` contract serves through `mosaic-addon://`.

## Development load

```bash
npm run build:addon
# Start an unpackaged MosAIc development build (or packaged with MOSAIC_ADDON_DEV=1)
# Configuration → Addons → Dev corner → Load unpacked addon…
# Select: /path/to/midnight-mode/dist/midnight-mode
```

Do not load the source `addon/` directory directly: MosAIc requires the
installed directory basename to equal the manifest ID (`midnight-mode`). The
build creates that layout and copies only the browser-safe modules and pinned
catalog into the served renderer tree. `dist/` is disposable and git-ignored.

Permissions are limited to `agents:read` and `shell:open-external`. Scoped
settings/files need no permission. Selection is saved as
`settings["selection.v1"]`; exported plans are written only inside the add-on's
private `data/plans/` directory.

## Honest 0.1.13 boundary

The Library, Details, individual Selection, companion list, diagnostics, and
plan export are live add-on features. Vault and companion tabs are explicitly
**plan-only** in the production add-on because the installed Core rejects
`vault:read`/`vault:write` and forbids add-on changes to `boxAccess`.

The separate development harness executes Box/reference/grant flows using real
MosAIc Core modules in a disposable test profile. See `docs/architecture/
vault-integration.md`. No success UI is shown for an operation the API cannot
perform.
