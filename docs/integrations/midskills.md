# MidSkills integration

Midnight Mode integrates [Kali-Decoder/Midnight-Skills](https://github.com/Kali-Decoder/Midnight-Skills)
as a **reference catalog**, not a vendored copy.

| Item | Value |
| --- | --- |
| Owner/maintainers | Kali-Decoder (Nikku), tusharpamnani (Tushar) |
| License | MIT (preserved in `integrations/midskills/LICENSE.upstream`) |
| Pinned PoC commit | `5c86f053cb2c93b6ef230d079c2b839962f62388` |
| Package version | 1.0.17 |
| Discovered entries | 43 (from upstream `skills.json`) |
| Independent per-skill version | Not currently published upstream → stored `null` |
| Categories | actual upstream values: foundation, wallet, sdk, domain, full-template, meta |

The adapter reads `skills.json` as the authority, verifies each declared path,
extracts a short SKILL.md excerpt, and imports dependency declarations from
linked template `package.json` files. It executes nothing and installs nothing.

Refresh with `npm run sync:midskills -- /path/to/Midnight-Skills`; review the
commit and diff before merging. Upstream contribution rules and version pins
remain in the upstream repository (`CONTRIBUTING.md`,
`references/versions.json`).

## Known limitations

MidSkills does not currently expose per-skill `version`, structured required
tools, or a formal dependency manifest in `skills.json`. Midnight Mode shows
those as undeclared rather than guessing from prose. Adding such fields upstream
would make the catalog more precise for every consumer.
