# Governance

Midnight Mode is a shared foundation, not a downstream takeover of its skill
sources.

## Founders and stewardship

| Founder | Stewardship |
| --- | --- |
| **notsoblack** ([GitHub](https://github.com/notsoblack)) | Repository, unified architecture, MosAIc adapter, release coordination |
| **Kali-Decoder (Nikku)** ([GitHub](https://github.com/Kali-Decoder)) | MidSkills source semantics, upstream review, MidSkills adapter approval |
| **tusharpamnani (Tushar)** ([GitHub](https://github.com/tusharpamnani)) | MidSkills ownership, metadata/versioning, upstream review |
| **Beo-Halfhand (Beo)** ([GitHub](https://github.com/Beo-Halfhand)) | halfhand-skills source semantics, Apache-2.0/NOTICE and its future adapter |

A source owner approves changes to that source's adapter and generated catalog.
MosAIc/security changes require review from notsoblack and at least one other
founder. Routine documentation and test fixes use normal PR review.

GitHub branch protection currently requires pull requests and blocks force
pushes/deletions, with zero mandatory approvals during initial bootstrap. The
review expectations above are social until collaborator onboarding is complete;
then `main` should require at least one approval and status checks.

## Decisions

- Prefer small, reversible PRs and lazy consensus among active founders.
- Architecture changes that alter Vault semantics, permissions, source
  ownership, or licensing need written PR discussion and relevant owner review.
- No founder may relicense another founder's content or imply that catalog
  inclusion transfers ownership.
- Security boundaries are not overridden by convenience, deadlines, or local
  development shortcuts. Third-party renderer code stays on supported MosAIc
  APIs; no new privileged main-process module.
- Disagreements are resolved against evidence from installed MosAIc code,
  upstream documentation, and reproducible tests. The narrowest safe change
  wins over an oversized framework.

## Releases and provenance

Each catalog snapshot records a full upstream commit and independent version
metadata. Releases should name tested MosAIc and source revisions. Updating a
snapshot does not automatically mutate selected skills, Vault entries, or
companion grants; reconciliation remains explicit.

## Conduct and security

Be respectful and assume good faith. Do not publish secrets or private user
data in issues, tests, screenshots, or Vault references. Report security
concerns privately to the repository owner until a coordinated fix is ready.
