# halfhand-skills integration

Upstream: [Beo-Halfhand/halfhand-skills](https://github.com/Beo-Halfhand/halfhand-skills)
· Apache-2.0 · Copyright 2026 Beo Halfhand · owner: Beo-Halfhand (Beo).

This is the **M2** source; it is documented but not yet activated. Upstream has
18 `skills/<id>/SKILL.md` packages as inspected on 2026-12-14, plus shared
`tools/` and per-skill tests/held-out material.

## Adapter requirements

- Discover only `skills/<id>/SKILL.md` packages; `tools/` is not a skill.
- Read versions and measured runtime/test provenance from each
  `built-against.json`, and status from SKILL.md frontmatter metadata.
- Preserve Apache-2.0 attribution, the upstream NOTICE (third-party tool
  licenses and marks are separate), and each skill's dependencies.
- Do not execute scripts, install packages, or import the whole repository.
- Respect upstream's commit guard: never modify `held-out/` tests or weaken a
  test; fixes go upstream under Beo's review.
- Add a `beo-skills` entry to `integrations/sources.json` only after its
  catalog tests pass.

The current unified catalog therefore contains MidSkills only; the UI makes no
claim that Beo's skills are present.
