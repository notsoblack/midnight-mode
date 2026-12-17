# Roadmap

## M1 — MidSkills + Vault proof of concept (this foundation)

- [x] Inspect installed MosAIc 0.1.13; document Vault, companions, add-on API,
  permissions, and existing Midnight/MosaicBot boundaries.
- [x] Public shared repository, collaborator invitations, protected `main`.
- [x] MidSkills adapter with 43 pinned entries and preserved provenance.
- [x] Unified catalog, actual categories, details, individual selection.
- [x] Versioned Vault reference schema and non-destructive reconciliation.
- [x] Real-Core disposable harness proving Tests 1–8 and add-on loading.
- [x] Renderer and CLI demonstrations with screenshots/transcript.
- [x] Explicit plan-only production behavior where Core APIs are missing.

**M1 is not a full Midnight development environment installer.**

## M2 — halfhand-skills source

- [x] Implement Beo's adapter for `skills/<id>/SKILL.md` (18 skills).
- [x] Preserve Apache-2.0, NOTICE, `built-against.json` versions, measured
  runtime and test provenance; `tools/` is not treated as skills.
- [x] Add catalog tests and enable the second catalog through
  `integrations/sources.json` (61 skills total).

## M3 — supported live Vault bridge

- Review `docs/architecture/vault-integration.md` with MosAIc Core maintainers.
- Agree on narrow, sender-bound, per-box/user-consented APIs for Vault CRUD and
  companion grants. No raw profile access and no general `boxAccess` write.
- Implement the API in the appropriate MosAIc project through its own review
  process, with compatibility and migration tests.
- Replace plan-only UI only when a released Core supports the bridge; retain a
  capability check and honest fallback for 0.1.13.

## M4 — skill consumption and updates

- Define how an assigned companion resolves a versioned reference into an
  approved skill package. This needs a supported skill/tool consumption path;
  Vault presence alone is not execution.
- Add explicit update preview (old/new commits), per-skill selection, and
  non-destructive rollback.
- Optional user-approved dependency installation as a separate workflow with
  visible requirements and no automatic script execution.

## Later integrations

`midnight-expert`, `midnight-controller`, and `hushh` remain documentation
boundaries until their owners supply repositories, licenses, and supported API
contracts. Controller/MCP integration may call only already configured tools
with explicit MosAIc permissions.

[Midnight City](docs/integrations/midnight-city.md) is proposed: notes first,
then an activity feed, then guardrails. Nothing is wired in yet.

## Explicit non-goals for now

- A competing Vault or a global “all companions have all skills” switch.
- Hermes coupling, cloud inference requirements, or privileged add-on main code.
- Importing whole upstream repositories or silently installing toolchains.
