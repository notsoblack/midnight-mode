import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist", "midnight-mode");
const renderer = path.join(output, "renderer");

// The manifest validator requires directory name == manifest ID.
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(renderer, { recursive: true });
fs.cpSync(path.join(root, "addon", "manifest.json"), path.join(output, "manifest.json"));
fs.cpSync(path.join(root, "addon", "renderer"), renderer, { recursive: true });

for (const module of ["capability-registry", "skill-catalog", "box-integration", "companion-assignment", "diagnostics"]) {
  fs.cpSync(path.join(root, "core", module), path.join(renderer, "core", module), { recursive: true });
}
fs.cpSync(
  path.join(root, "adapters", "skills"),
  path.join(renderer, "adapters", "skills"),
  { recursive: true },
);

// Copy each declared source's pinned snapshot and upstream attribution.
const sources = JSON.parse(fs.readFileSync(path.join(root, "integrations", "sources.json"), "utf8"));
const catalogDir = path.join(renderer, "catalog");
fs.mkdirSync(catalogDir, { recursive: true });
for (const source of sources) {
  const integration = path.join(root, "integrations", source.id);
  fs.cpSync(path.join(integration, source.catalog), path.join(catalogDir, path.basename(source.catalog)));
  for (const [upstream, target] of [
    ["LICENSE.upstream", `LICENSE.${source.id}`],
    ["NOTICE.upstream", `NOTICE.${source.id}`],
  ]) {
    if (fs.existsSync(path.join(integration, upstream))) {
      fs.cpSync(path.join(integration, upstream), path.join(renderer, target));
    }
  }
}
fs.cpSync(path.join(root, "integrations", "sources.json"), path.join(renderer, "sources.json"));

for (const file of [path.join(renderer, "app.js"), path.join(root, "integrations", "midskills", "adapter", "sync.mjs")]) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}
const manifest = JSON.parse(fs.readFileSync(path.join(output, "manifest.json"), "utf8"));
if (manifest.id !== path.basename(output)) throw new Error("Add-on directory and manifest ID differ");
console.log(`Built renderer-only add-on: ${output}`);
