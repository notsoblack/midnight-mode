# Midnight Mode

**One Midnight ecosystem add-on for MosAIc Companion; modular skill sources
behind it.**

Midnight Mode lets people and MosAIc companions discover Midnight skills,
inspect their provenance and requirements, cherry-pick individual packages, and
organize references into Vault Boxes for explicitly assigned companions. It has
no Hermes dependency and does not install a Midnight development environment.

## Milestone 1 status

- **61 skills from two sources:** 43 MidSkills from upstream `skills.json`
  pinned to [`5c86f053`](https://github.com/Kali-Decoder/Midnight-Skills/tree/5c86f053cb2c93b6ef230d079c2b839962f62388),
  and 18 halfhand skills from `skills/<id>/SKILL.md` pinned to
  [`52889bea`](https://github.com/Beo-Halfhand/halfhand-skills/tree/52889bea1852ab838dc2eba7c0242c13f966164d).
- Unified, searchable library using the six **actual upstream MidSkills
  categories**; halfhand skills have no upstream category, shown as such.
- Skill details: author/package author, source path, commit, package/revision
  version, license, dependencies, documentation excerpt, and pinned full docs.
- Individual selection persisted in add-on-scoped settings.
- Renderer-only manifest accepted by MosAIc's real validator and development
  loader (install → activate → tab registration → deactivate).
- **Real-core Vault PoC passed:** skill reference → Box → one companion grant →
  another companion denied → safe removal with pre-existing data preserved.
- Production add-on Vault/assignment tabs are **plan-only** on MosAIc 0.1.13;
  its public add-on API has no Vault bridge and forbids `boxAccess` updates.
  The UI states this rather than reporting false success.

Read [the architecture findings](docs/architecture/mosaic-0.1.13.md) and
[Vault integration design](docs/architecture/vault-integration.md) for the exact
boundary and the proposed path to live in-app Vault controls.

## See it

- [Skill Library screenshot](docs/demo/skill-library.png)
- [Vault plan screenshot](docs/demo/vault-plan.png)
- [Real-core Vault demonstration transcript](docs/demo/vault-poc.txt)
- [Validation results](docs/demo/validation.md)

The screenshots exercise the actual renderer and catalog with two clearly named
companion fixtures. The CLI demonstration uses unmodified MosAIc Core modules
against a disposable test profile.

## Run the proof

Requirements: Node 20+, and for Core integration tests a MosAIc source checkout
with its existing npm dependencies installed. Midnight Mode itself adds **no
npm dependencies**.

```bash
git clone https://github.com/notsoblack/midnight-mode.git
cd midnight-mode
npm run test:unit

export MOSAIC_CORE=/path/to/mosaic-companion
npm run test:integration
npm run demo
npm run demo:renderer   # uses MosAIc's existing Playwright and local Chromium
```

To load the renderer add-on in a MosAIc development build:

```bash
npm run build:addon
# Configuration → Addons → Dev corner → Load unpacked addon…
# Select dist/midnight-mode (directory name must match the manifest ID).
```

Never point the development harness at a production profile. It refuses any
`userData` outside MosAIc's disposable `/tmp/mosaic-vault-test-*` location.

## Project map

| Path | Purpose |
| --- | --- |
| `addon/` | Renderer-only MosAIc tab, manifest, Library/Details/Boxes/Companions UI |
| `core/capability-registry/` | Source-qualified capability identity (`midskills:compact`) |
| `core/skill-catalog/` | Search, real categories, selection, version/dependency presentation |
| `core/box-integration/` | Versioned Vault reference schema and non-destructive reconciliation |
| `core/companion-assignment/` | Pure per-companion `boxAccess` grant/diff logic |
| `core/diagnostics/` | Catalog and selection health checks |
| `integrations/midskills/` | MidSkills adapter, pinned catalog snapshot, upstream license |
| `integrations/beo-skills/` | halfhand-skills adapter, pinned catalog, Apache-2.0/NOTICE |
| `adapters/skills/` | Multi-source catalog loader |
| `adapters/vault/` | Disposable real-Core Vault adapter and safety guard |
| `adapters/companions/` | Narrow real-Core `boxAccess` adapter preserving stored agent data |
| `docs/` | Architecture, security, integration, contributor, and demo evidence |
| `tests/` | Catalog, Vault, manifest, loader, and security-boundary tests |

`addon/addon.js` and `addon/ui/` from the initial sketch deliberately became
`renderer/`: third-party main entries are not allowed, and MosAIc serves only
the add-on's renderer directory.

## Founders and source ownership

Four founders share this foundation:

- **notsoblack** ([GitHub](https://github.com/notsoblack)) — repository, unified architecture, and MosAIc integration engineering
- **Kali-Decoder / Nikku** ([GitHub](https://github.com/Kali-Decoder)) — MidSkills source ownership and upstream review
- **tusharpamnani / Tushar** ([GitHub](https://github.com/tusharpamnani)) — MidSkills source ownership, metadata/versioning, and upstream review
- **Beo-Halfhand / Beo** ([GitHub](https://github.com/Beo-Halfhand)) — halfhand-skills source ownership and upstream review

MidSkills remains owned by Nikku and Tushar at
[Kali-Decoder/Midnight-Skills](https://github.com/Kali-Decoder/Midnight-Skills);
halfhand-skills remains owned by Beo at
[Beo-Halfhand/halfhand-skills](https://github.com/Beo-Halfhand/halfhand-skills).

Upstream projects remain independent and independently versioned. See
[NOTICE](NOTICE), [GOVERNANCE](GOVERNANCE.md), and the
[founder start guide](docs/contributor-guide/start-here.md).

## License

Midnight Mode's own code is MIT. MidSkills is MIT; halfhand-skills is
Apache-2.0 with its own NOTICE. Importing a catalog entry never relicenses the
upstream skill or grants permission to copy unrelated project content.
