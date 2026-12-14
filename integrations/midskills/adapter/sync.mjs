import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildMidSkillsCatalog } from "./index.mjs";

const integrationRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = process.argv[2] ?? process.env.MIDSKILLS_REPO;
if (!repo) {
  console.error("Usage: npm run sync:midskills -- /path/to/Midnight-Skills");
  console.error("No upstream scripts or dependency installation are performed.");
  process.exit(2);
}

const catalog = buildMidSkillsCatalog(repo);
const catalogDirectory = path.join(integrationRoot, "catalog");
fs.mkdirSync(catalogDirectory, { recursive: true });
fs.writeFileSync(
  path.join(catalogDirectory, "midskills.json"),
  `${JSON.stringify(catalog, null, 2)}\n`,
);
fs.copyFileSync(
  path.join(path.resolve(repo), "LICENSE"),
  path.join(integrationRoot, "LICENSE.upstream"),
);
console.log(
  `Discovered ${catalog.skills.length} MidSkills at ${catalog.source.commit}; ` +
    "wrote metadata/docs excerpts only. No scripts executed; no dependencies installed.",
);
