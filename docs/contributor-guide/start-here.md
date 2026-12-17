# Start here

Welcome, Nikku, Tushar, and Beo. You have write access to the shared repository;
`main` is protected and changes land by pull request.

## Understand your integration point

1. Read the root README and `docs/architecture/mosaic-0.1.13.md`.
2. Read your source's page in `docs/integrations/` and its adapter/snapshot
   under `integrations/`.
3. MidSkills owners: the catalog is pinned to your commit; `integrations/
   midskills/adapter/index.mjs` is the discovery contract. Skill fixes belong
   in Midnight-Skills first; we then refresh the snapshot.
4. Beo: `integrations/beo-skills/README.md` describes your finished adapter
   (ROADMAP M2). Your repo's
   `tools/check.mjs`, commit guard, and status/provenance rules stay upstream;
   do not copy its whole repository here.

## Work loop

```bash
git clone https://github.com/notsoblack/midnight-mode.git
cd midnight-mode
npm run test:unit
export MOSAIC_CORE=/path/to/your/mosaic-companion  # existing deps required
npm run test:integration
npm run demo
git checkout -b feat/your-change
# edit, test, commit
git push -u origin feat/your-change
gh pr create --fill
```

Request the source owner for catalog/ownership changes and notsoblack plus one
founder for architecture or security changes.

## Open work

- Beo: get the Midnight City notes ready as a pinned source, then build the
  activity feed. The plan is `docs/integrations/midnight-city.md`.
- Nikku/Tushar: review metadata semantics, versioning, and dependency
  declarations from MidSkills; propose upstream improvements rather than local
  patches when the fix belongs in your repository.
- All: review the proposed Core Vault bridge in
  `docs/architecture/vault-integration.md`.
- notsoblack: coordinate MosAIc API discussion and release.

Do not add a privileged main-process module, bypass `boxAccess`, install
dependencies during catalog sync, or commit production user data or secrets.
