# MosAIc architecture discovery — 2026-12-14

This report was written before Midnight Mode implementation. Discovery was
read-only. The MosAIc checkout, its Vault data, installed add-ons, and
production configuration were not changed.

## Repository inspected

- Path: `/home/chinaski/Projects/mosaic-companion`
- Application version: `0.1.13` (`package.json`)
- HEAD: `7af40c8` (`Merge pull request #162 from hypercycle-development/chore/rename-addons-repo`)
- Current branch: `feature/midnight-approved-transactions`
- The branch has pre-existing modified and untracked files. They belong to the
  local DSV4/Midnight work and are not part of this project. In particular,
  `electron/addons/protocol.ts` has a development-cache edit and
  `scripts/midnight-readonly-mcp.mjs` is untracked.

## Vault: what actually exists

The Vault is a main-process JSON store, not a skill-package database.

| Concern | Actual implementation |
| --- | --- |
| Box index | `vault.json` under Electron `userData` |
| Box contents | `vault-content/<boxId>.json` |
| Box | `id`, unique `name`, optional `description`, `sourceType`, `createdAt`, `updatedAt` |
| Entry | `id`, optional `label`, plain-text `content`, `createdAt`, `updatedAt` |
| Atomic writes | `writeFileAtomic` |
| Damage protection | unreadable index/content refuses writes instead of replacing data |
| Encryption | current writes are plaintext; docs explicitly do not claim encryption at rest |

Source: `electron/integrations/vault/index.ts`, `types.ts`, and `crypto.ts`.
`getBoxContent()` returns `{state:"ok", entries, encrypted}` or
`{state:"unreadable", reason}`. The older statement in `docs/vault.md` that it
returns a bare entry array is stale.

There is no Vault skill-reference type. Midnight Mode therefore stores a
small, versioned JSON **reference document** in an ordinary entry's text
content. The reference points at an upstream repository, commit, and path; it
does not copy scripts or credentials into the Vault.

## Companions and access control

A companion is an `AIAgentConfig` (`src/types/ai.ts`). Vault access is the
agent's `boxAccess?: string[]`, stored in `ai-agents.json`; boxes themselves do
not have ACLs.

- Core Vault UI grants/revokes by updating one agent's `boxAccess`.
- `getAgentBoxes()` and `canAgentAccessBox()` enforce that relationship.
- Agents receive only `vault:list_boxes` and `vault:read_box` tools.
  `read_box` rechecks `canAgentAccessBox()`; agents cannot mutate the Vault
  through those tools.
- A box being present does **not** grant it to every companion.

Sources: `electron/integrations/vault/index.ts:246-279`,
`electron/integrations/tools/modules/vault-tools.ts`, and
`src/components/VaultPage.tsx`.

## Add-on API and security boundary

Third-party renderer add-ons run in sandboxed webviews with context isolation,
no Node integration, sender-bound add-on identity, and only `window.addonAPI`.
Relevant namespaces are `system`, `settings`, `files`, `events`, `ui`,
`wallet`, `agents`, `mcp`, `nodes`, and `buckets`.

For this project the decisive constraints in MosAIc 0.1.13 are:

1. **There is no add-on Vault API.** `vault:read` and `vault:write` are
   reserved and rejected by manifest validation.
2. **`agents:write` cannot assign boxes.** Its update allowlist deliberately
   excludes `boxAccess`, and its list/get responses do not expose it.
3. **Add-on buckets are not Vault Boxes.** They are separate single-writer
   add-on feeds with per-add-on—not per-companion—read grants.
4. **No third-party main-process module.** `main.entry` is allowlisted only for
   `hyperinsight`; Midnight Mode will not request an exemption.
5. **No add-on agent-tool/skill registration API.** MosaicBot has a separate
   `SKILL.md` loader, but it is not connected to the Vault or to per-agent
   `boxAccess`, and add-ons cannot access it.

Sources: `electron/addons/manifest.ts`, `api/agents.ts`, `api/index.ts`,
`webviews.ts`, `buckets.ts`, `loader.ts`, `electron/addon-preload.ts`, and
`docs/addon-api.md`.

A renderer-only package needs a manifest with `mountPoint: "tab"` and
`renderer.entry`. The manifest ID must equal the installed directory name.
Development installs require an unpackaged app or `MOSAIC_ADDON_DEV=1` and use
**Configuration → Addons → Dev corner → Load unpacked addon…**.

## Existing skills and Midnight integrations

- MosaicBot discovers `<source>/<name>/SKILL.md` and supports skill metadata,
  eligibility, and slash-command matching. It currently has no persistent
  per-agent skill grants and no Vault linkage. Its generated prompt snapshot is
  not consumed by the current `callActiveLLM()` path.
- The only current Midnight-specific implementation in the checkout is the
  untracked standalone `scripts/midnight-readonly-mcp.mjs`; it is not an add-on
  and not a skill catalog.
- `~/Projects/midnight-addon` is a separate Midnight City add-on, not Midnight
  Mode. Its code and data were not reused or changed.

## Integration decision

The production add-on implements the unified catalog, individual selection,
skill details, companion discovery, and export of an explicit Vault/assignment
plan using supported APIs only. It does not simulate Vault writes.

The proof of Vault behavior is a **development-only Node harness** that bundles
the installed MosAIc Vault, agent-storage, and manifest-validation modules
unmodified, with MosAIc's own Electron test stub pointed at a disposable
`userData` directory. The harness exercises real Box CRUD and real `boxAccess`
enforcement without touching a user profile. It is not a second Vault and not
production integration.

Direct in-app Vault/assignment controls remain blocked until MosAIc Core
provides a narrow, user-consented add-on API. The proposed contract is in
`docs/architecture/vault-integration.md`; no Core patch is included here.
