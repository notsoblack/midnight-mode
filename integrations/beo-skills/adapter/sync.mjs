import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildBeoSkillsCatalog } from "./index.mjs";

const integrationRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = process.argv[2] ?? process.env.HALFHAND_SKILLS_REPO;
if (!repo) {
  console.error("Usage: npm run sync:beo-skills -- /path/to/halfhand-skills");
  console.error("No upstream scripts or dependency installation are performed.");
  process.exit(2);
}

const catalog = buildBeoSkillsCatalog(repo);
const catalogDirectory = path.join(integrationRoot, "catalog");
fs.mkdirSync(catalogDirectory, { recursive: true });
fs.writeFileSync(
  path.join(catalogDirectory, "halfhand-skills.json"),
  `${JSON.stringify(catalog, null, 2)}\n`,
);
fs.copyFileSync(path.join(path.resolve(repo), "LICENSE"), path.join(integrationRoot, "LICENSE.upstream"));
fs.copyFileSync(path.join(path.resolve(repo), "NOTICE"), path.join(integrationRoot, "NOTICE.upstream"));
console.log(
  `Discovered ${catalog.skills.length} halfhand skills at ${catalog.source.commit}; ` +
    "wrote metadata/docs excerpts only. No scripts executed; no dependencies installed.",
);
