# Security boundary

## Production add-on

- Sandboxed webview: context isolation, no Node, no `window.electronAPI`.
- Only `window.addonAPI`; no main module, no `main.entry` exemption.
- Manifest permissions: `agents:read` and `shell:open-external` only.
  Settings and private files are add-on scoped and need no permission.
- No wallet signing, MCP calls, Vault permissions, agent writes, or network API.
- Companion identity is read-only; the companion tab changes only an exported
  plan, never a live grant.
- Catalog metadata is rendered as text, not HTML. Upstream URLs are pinned to
  full commits and opened through MosAIc's supported external-URL handler.

## Imported skills

- Catalog sync executes no upstream hook, script, template command, package
  lifecycle, or dependency installation.
- Only `skills.json` metadata, SKILL.md excerpts, and linked template
  `package.json` dependency declarations are read.
- Selection is metadata only: no skill is invoked, and no script is copied.
- Vault entries contain references, not credentials or executable payloads.
- MidSkills is MIT; halfhand-skills is Apache-2.0 with NOTICE. Upstream license
  text is preserved and no permission is inferred.

## Development harness

- Rebuilds a disposable bundle from unmodified MosAIc modules in ignored
  `dist/`; MosAIc source and production data are untouched.
- Uses MosAIc's own Electron stub, which creates a throwaway
  `/tmp/mosaic-vault-test-*` userData directory.
- `loadMosaicCore()` refuses any userData outside the system temp directory or
  whose basename is not the stub's disposable prefix.
- Test agents use fake keys and fixture names. Stored API-key material is
  asserted preserved, never printed.

## Reporting

Report a vulnerability privately to the repository owner. Do not include real
Vault data, API keys, or a production profile in an issue or screenshot.
