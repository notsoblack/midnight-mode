# MosAIc Vault integration design

## Verified model (MosAIc 0.1.13)

The Vault is authoritative. It stores named Boxes in `vault.json` and each
Box's entries in `vault-content/<boxId>.json`. Companion access is not a Box
ACL: it is `boxAccess: string[]` on each `AIAgentConfig` in `ai-agents.json`.
Core's agent tools recheck `canAgentAccessBox()` on every `read_box` call.

Midnight Mode adds no Vault. It models a selected skill as an ordinary Vault
entry whose text is a small provenance document:

```json
{
  "schema": "midnight-mode.skill-reference/v1",
  "kind": "skill",
  "id": "midskills:compact",
  "name": "Compact",
  "author": null,
  "version": null,
  "revision": "<40-hex upstream commit>",
  "repository": "https://github.com/Kali-Decoder/Midnight-Skills",
  "sourcePath": ".agents/skills/compact/SKILL.md",
  "sourceUrl": ".../blob/<commit>/.agents/skills/compact/SKILL.md",
  "license": "MIT",
  "dependencies": { "...": "metadata only" }
}
```

`reconcileSkillEntries()` is idempotent and scoped: it creates/updates/deletes
only entries that parse as this schema. Foreign entries are reported as
preserved and never edited. It never copies scripts or secrets, and never
installs dependencies or executes a skill.

## Why the production add-on is plan-only

On 0.1.13 a third-party renderer add-on:

- cannot request `vault:read`/`vault:write` (reserved; manifest rejected);
- cannot change `boxAccess` through `agents:write`;
- cannot register agent tools or skills;
- cannot ship a privileged main-process module.

Therefore a live “Assign to Box/Companion” button would either fail or claim
false success. Midnight Mode instead exports an explicit plan from its scoped
data directory, while clearly stating nothing live was changed.

## Proven behavior

The integration harness (`adapters/vault/`, `adapters/companions/`) bundles the
**unmodified** MosAIc Vault, agent storage, Vault ToolModule, manifest validator,
and development add-on loader with MosAIc's own Electron test stub. The stub
creates a disposable `mosaic-vault-test-*` directory; the loader refuses
anything outside it. No production profile is read.

Covered by `tests/vault/mosaic-core.test.mjs`: reference availability in a Box,
Box creation/update, one-companion grant, isolation from another companion
(including the agent tool's denial), safe removal with pre-existing Box,
entries, grants, stored agent fields, and damaged-file protection intact.

## Proposed supported bridge (needs Core review)

Do not patch Core in this repository. The narrowest useful contract for a future
MosAIc release:

1. **Sender-bound add-on identity** for every call (as existing add-on IPC).
2. **Per-call, per-box user consent** for Vault reads/writes, or a manifest
   permission shown in a consent UI. No blanket access inherited from install.
3. **Reference-safe CRUD:** add/update/delete entries and Boxes through Core's
   functions and unreadable-data guards. No file paths.
4. **Companion grants as a distinct, explicit consent:** assign/revoke one Box
   for one companion. Never expose a general `boxAccess` writer, and never
   return unrelated agent secrets.
5. **Audit/return values:** report every mutation and preserve unrelated data.

Until such an API ships and is tested by its owner, `docs/architecture/
mosaic-0.1.13.md` remains the compatibility statement and the UI keeps its
capability check and honest fallback.
