# Validation record

Date: 2026-12-14 · Node v26.13.1 · MosAIc 0.1.13 at `7af40c8`

Commands: `npm test`, `npm run demo`, `npm run demo:renderer`

## Automated tests — 23 passed, 0 failed

| Suite | Coverage | Result |
| --- | --- | --- |
| `tests/catalog/midskills.test.mjs` | Test 1: 43 upstream-declared MidSkills discovered, searchable, real categories, complete provenance; Test 2: one cherry-picked skill; no invented author/version | PASS |
| `tests/catalog/beo-skills.test.mjs` | 18 halfhand skills; `tools/` excluded; independent versions/requirements; Apache-2.0; both sources coexist (61) with namespaced IDs | PASS |
| `tests/vault/plans.test.mjs` | Reference-only entries; idempotent reconciliation; foreign entries preserved; revision update in place; scoped grant logic; plan-only export | PASS |
| `tests/addon/manifest.test.mjs` | Renderer-only boundary, allowed permissions only, built directory identity/assets for both sources, no Node/electronAPI/agent-write use | PASS |
| `tests/addon/manifest-core.test.mjs` | MosAIc's real validator accepts the manifest; rejects reserved `vault:write` | PASS |
| `tests/addon/loading-core.test.mjs` | MosAIc's real dev installer → activation → live manifest → tab list → deactivation | PASS |
| `tests/vault/mosaic-core.test.mjs` | Tests 3–8 plus two-source Box behavior, against real Vault/agent storage and Vault ToolModule | PASS |

`tests/vault/mosaic-core.test.mjs` details:

- **Test 3:** selected skill reference is readable from a real Vault Box.
- **Test 4:** Box created/updated; second reconciliation is idempotent;
  deselection removes only the managed entry.
- **Test 5:** Box assigned to Aster; Aster's `read_box` succeeds; stored
  API-key material is unchanged.
- **Test 6:** Brio has no access and `read_box` returns “Access denied”.
- **Both sources:** one Box holds MidSkills (MIT) and halfhand (Apache-2.0)
  references from different repositories at different commits; removing one
  source's skill leaves the other intact.
- **Test 7:** removal/revocation preserves a pre-existing Box, its entries and
  other companion grant; vault index remains readable.
- **Test 8:** normal Core Box CRUD still works; a corrupted content file is
  refused rather than overwritten.

## Demonstrations

- `docs/demo/vault-poc.txt`: real-Core CLI transcript with 61 skills from two
  sources. A “Midnight Controller” companion reads a shared Box containing
  both sources; the other companion is denied; only the Beo reference is
  removed; the existing Box still contains “original user content”.
- `docs/demo/skill-library.png`, `docs/demo/vault-plan.png`: actual renderer
  with all 61 skills and one selected skill. Companion names are labeled
  fixtures because headless Chromium has no MosAIc host; the exported plan
  contains only Aster's fixture ID and is explicitly plan-only.
- `npm run demo:renderer` assertions: 61 cards, exactly one checkbox selected,
  1 plan written with 1 skill and companion `companion-a`.

## Environment integrity

- The MosAIc checkout's pre-existing modified/untracked files were not changed.
- Test writes went only to throwaway `/tmp/mosaic-vault-test-*` userData.
- No package was installed; Midnight Mode has zero npm dependencies.
- No skill script was executed and no upstream dependency was installed.

## Not claimed

The production add-on cannot yet write Vault Boxes or companion grants live,
because MosAIc 0.1.13 exposes no such add-on API. In-app screenshots are
therefore catalog/plan evidence, and Vault behavior is proven by the
development harness rather than by pretending the add-on performed it.
