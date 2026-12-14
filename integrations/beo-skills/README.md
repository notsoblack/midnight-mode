# halfhand-skills integration

Upstream: [Beo-Halfhand/halfhand-skills](https://github.com/Beo-Halfhand/halfhand-skills)
· Apache-2.0 · Copyright 2026 Beo Halfhand · owner: Beo-Halfhand (Beo).

## Active adapter

`adapter/index.mjs` discovers **only** `skills/<id>/SKILL.md` packages (18 at
the pinned commit); upstream shared `tools/` is not a skill. For each package:

- frontmatter `name` must equal its directory; description, status, and
  status-date are read as written;
- `built-against.json` supplies the independent skill `version`, measured Node
  runtime, npm packages, MCP servers, GitHub tools, other tools, and Midnight
  City skill stamp;
- SKILL.md body becomes a 2,400-character documentation excerpt;
- the source catalog records the full upstream commit, Apache-2.0, and Beo
  Halfhand as package owner. Per-skill `author` and `category` stay `null`
  because upstream declares neither.

No script, test, hook, or package install runs during sync. Upstream's
`LICENSE` and `NOTICE` are preserved as `LICENSE.upstream` and
`NOTICE.upstream`.

## Refresh the pinned snapshot

```bash
git clone https://github.com/Beo-Halfhand/halfhand-skills.git
npm run sync:beo-skills -- /path/to/halfhand-skills
npm test
```

Review the commit and catalog diff in a PR. Fixes to a skill belong upstream
under its contribution rules (`tools/check.mjs`, commit guard, status and
`built-against.json` provenance); Midnight Mode then pins the fixed revision.
