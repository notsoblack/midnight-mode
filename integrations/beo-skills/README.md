# halfhand-skills integration (next source)

Upstream: <https://github.com/Beo-Halfhand/halfhand-skills>  
License inspected: **Apache-2.0**, with an upstream `NOTICE`.

This source is intentionally not activated in the first MidSkills PoC. Its
adapter should discover only `skills/<id>/SKILL.md` packages, read each
`built-against.json` for measured version/runtime/test provenance, and retain
Apache-2.0 and NOTICE attribution. Do not import `tools/` wholesale or execute
any skill scripts.

Beo owns the source-specific adapter and review of dependency semantics. Add a
source entry to `integrations/sources.json` only after its generated catalog
passes the common schema and tests.
