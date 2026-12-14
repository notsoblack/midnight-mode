# MidSkills integration

Upstream: <https://github.com/Kali-Decoder/Midnight-Skills>  
License: **MIT**, copyright Tushar Pamnani and Kali-Decoder (see
`LICENSE.upstream`).

## Discovery authority

`adapter/index.mjs` reads upstream `skills.json`, keeps only entries not marked
`enabled: false`, and verifies that every declared `path` exists inside the
checkout. It does **not** treat every directory as a standalone skill. It reads
`SKILL.md` for a documentation excerpt and linked template `package.json`
files for dependency metadata. It never runs hooks, shell scripts, package
lifecycle scripts, or dependency installation.

## Refresh the pinned snapshot

```bash
git clone https://github.com/Kali-Decoder/Midnight-Skills.git
npm run sync:midskills -- /path/to/Midnight-Skills
```

Review the resulting catalog diff and `LICENSE.upstream`, then submit a PR.
The snapshot records the exact upstream commit and package version. MidSkills
currently has no independent per-skill version field, so `version` remains
`null`; the UI shows the package version and commit rather than inventing a
skill version.

## Dependency reporting

Per-skill tool requirements are generally not machine-readable upstream. They
are shown as **not declared**, not guessed from prose. For entries with
`templatePath`, actual runtime/development package declarations are imported
from that template's `package.json` and labeled by scope. This is information
for the user—not approval to install anything.

Full documents remain upstream at commit-pinned URLs. The generated catalog
contains metadata and a 2,400-character documentation excerpt, not upstream
scripts, templates, images, hooks, or package lockfiles.
