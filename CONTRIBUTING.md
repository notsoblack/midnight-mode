# Contributing to Midnight Mode

Thank you for helping build one coherent Midnight experience without erasing
the projects behind it.

## Workflow

1. Fork or clone `https://github.com/notsoblack/midnight-mode`.
2. Create a focused feature branch from `main`.
3. Keep commits reviewable and explain any API limitation in the PR.
4. Run `npm test` before requesting review. Core integration tests need
   `MOSAIC_CORE=/path/to/mosaic-companion` with MosAIc's dependencies already
   installed; do not modify that checkout or a production MosAIc profile.
5. Open a pull request into `main`. Direct pushes and force pushes are blocked.
   Request the relevant source owner for integration changes.

Do not claim a feature works until its test or demonstration is included.
Screenshots using host fixtures must be labeled as fixtures.

## Add or update a skill source

Each source owns an adapter under `integrations/<source>/adapter/` and a
reviewable generated snapshot under `integrations/<source>/catalog/`.

1. Identify the upstream discovery authority. Do not assume every directory is
   a skill and do not clone/copy a whole repository into Midnight Mode.
2. Inspect the current upstream LICENSE, NOTICE, and CONTRIBUTING requirements.
   Preserve them; ask when permission is unclear.
3. Read metadata and documentation only. Never execute upstream hooks, scripts,
   templates, package lifecycle commands, or dependency installers during sync.
4. Emit `midnight-mode.catalog/v1` with source `id`, `name`, `repository`,
   full `commit`, `license`, and every skill's:
   - original author (`null` if not declared, never guessed);
   - upstream source path and commit-pinned source URL;
   - independent skill version (`null` if upstream has none) and package
     version separately;
   - actual category/tags (no invented taxonomy);
   - dependencies and required tools, or an explicit “not declared” note.
5. Include only necessary metadata and short documentation excerpts. Link to
   full versioned packages; do not vendor scripts, lockfiles, images, or
   templates merely to fill the catalog.
6. Add the source to `integrations/sources.json` only when its adapter and
   catalog tests pass. Include the upstream license/NOTICE files required by
   its terms and update the root NOTICE.

MidSkills refresh:

```bash
npm run sync:midskills -- /path/to/Midnight-Skills
```

Review the upstream commit and catalog diff in the PR. Skill fixes belong in
the upstream repository first; Midnight Mode then pins the fixed revision.

## Vault and companion changes

The Vault is authoritative for Boxes and access control. Midnight Mode must
not create a parallel Vault, infer universal access from presence, write raw
MosAIc profile files, or bypass Core's `boxAccess` checks.

Reconciliation may touch only entries carrying
`midnight-mode.skill-reference/v1`. Foreign entries must survive byte-for-byte.
Removal and revocation are explicit operations. Any future live add-on API
must be a supported, user-consented Core API—never a privileged renderer
workaround.

## Dependencies, secrets, and code style

- The project currently has zero npm dependencies. Browser/Core modules are
  small dependency-free ES modules; tests use `node:test`. The development
  bridge reuses the MosAIc checkout's existing esbuild/Playwright installation.
  Justify any proposed dependency in its PR.
- Do not install a skill's dependencies as part of catalog sync or selection.
  Installation is a separate future action requiring explicit user approval.
- Never commit credentials, private URLs, user Vault data, or production
  profiles. Vault references contain only public provenance/requirements.
- Use `textContent`, not HTML injection, for upstream metadata. Validate paths
  and pin source URLs to full commits.
- `dist/` and local add-on data are generated and git-ignored.

## Licensing and attribution

Midnight Mode code is MIT. Upstream skills retain their original copyright and
license. A catalog entry is not a relicensing grant. Respect upstream PR and
test policies when contributing fixes there; links are in
`docs/integrations/`.
