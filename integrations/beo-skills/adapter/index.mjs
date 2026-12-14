import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const CATALOG_SCHEMA = "midnight-mode.catalog/v1";
const REPOSITORY = "https://github.com/Beo-Halfhand/halfhand-skills";
const EXCERPT_LIMIT = 2400;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function safeResolve(root, relativePath) {
  const resolved = path.resolve(root, relativePath);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Skill path escapes upstream checkout: ${relativePath}`);
  }
  return resolved;
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { fields: {}, body: markdown.trim() };
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const top = line.match(/^(name|description|license):\s*(.*)$/);
    if (top) fields[top[1]] = top[2].trim();
    const meta = line.match(/^\s{2}(status|status-date|status-note):\s*(.*)$/);
    if (meta) fields[meta[1]] = meta[2].trim().replace(/^"(.*)"$/, "$1");
  }
  return { fields, body: markdown.slice(match[0].length).trim() };
}

/**
 * Requirement metadata comes only from built-against.json, which upstream
 * maintains as its measured source of truth. Nothing here is executed or
 * installed, and github/other names are not turned into packages.
 */
function readRequirements(built) {
  const tools = [];
  const packages = [];
  if (built.runtime?.node) tools.push(`node ${built.runtime.node}`);
  for (const [name, version] of Object.entries(built.npm ?? {})) {
    packages.push({ name, version: String(version), scope: "runtime", declaredBy: "built-against.json" });
  }
  for (const [name, version] of Object.entries(built.mcp ?? {})) {
    tools.push(`mcp ${name}${version ? ` ${version}` : ""}`);
  }
  for (const name of Object.keys(built.github ?? {})) tools.push(`git ${name}`);
  for (const [name, version] of Object.entries(built.other ?? {})) {
    tools.push(`${name}${version ? ` ${version}` : ""}`);
  }
  if (built.city) tools.push(`Midnight City skill ${built.city.skill ?? "(unpinned)"}`);

  const tested = Array.isArray(built.tests) ? built.tests.length : 0;
  return {
    tools,
    packages,
    skills: [],
    templates: [],
    platform: built.platform ?? null,
    note:
      "Read from upstream built-against.json: measured runtime, packages and tools. " +
      `${tested} recorded test run${tested === 1 ? "" : "s"}. Nothing is installed or executed by Midnight Mode.`,
  };
}

/**
 * Discover only skills/<id>/SKILL.md packages. Upstream tools/ is shared
 * tooling, not a skill, and is deliberately excluded.
 */
export function buildBeoSkillsCatalog(repoDirectory, { syncedAt = new Date().toISOString() } = {}) {
  const root = path.resolve(repoDirectory);
  const skillsRoot = path.join(root, "skills");
  const licenseText = fs.readFileSync(path.join(root, "LICENSE"), "utf8");
  if (!/Apache License/.test(licenseText) || !/Version 2\.0/.test(licenseText)) {
    throw new Error("Unexpected halfhand-skills license");
  }
  if (!fs.existsSync(path.join(root, "NOTICE"))) throw new Error("Upstream NOTICE is missing");

  const commit = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error("Could not pin the upstream commit");

  const ids = fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => fs.existsSync(path.join(skillsRoot, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();

  const skills = ids.map((id) => {
    const directory = path.join(skillsRoot, id);
    const skillFile = safeResolve(root, path.join("skills", id, "SKILL.md"));
    const { fields, body } = parseFrontmatter(fs.readFileSync(skillFile, "utf8"));
    if (fields.name !== id) throw new Error(`Frontmatter name ${fields.name} != directory ${id}`);

    const builtFile = path.join(directory, "built-against.json");
    const built = fs.existsSync(builtFile) ? readJson(builtFile) : {};

    return {
      id,
      name: fields.name,
      description: fields.description ?? "",
      author: null, // not declared per skill; the package owner is Beo Halfhand
      category: null, // upstream has no category taxonomy
      tags: [fields.status, built.city ? "midnight-city" : null].filter(Boolean),
      version: built.version ?? null,
      sourcePath: `skills/${id}/SKILL.md`,
      sourceUrl: `${REPOSITORY}/blob/${commit}/skills/${id}/SKILL.md`,
      documentationExcerpt: body.slice(0, EXCERPT_LIMIT),
      dependencies: readRequirements(built),
    };
  });

  const allSkillDirs = fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());
  if (allSkillDirs.length !== skills.length) {
    throw new Error("A skills/ directory without SKILL.md exists; discovery assumptions need review");
  }

  return {
    schema: CATALOG_SCHEMA,
    source: {
      id: "beo-skills",
      name: "halfhand-skills",
      repository: REPOSITORY,
      commit,
      license: "Apache-2.0",
      licenseUrl: `${REPOSITORY}/blob/${commit}/LICENSE`,
      packageVersion: null,
      packageAuthor: "Beo Halfhand",
      maintainers: ["Beo-Halfhand"],
      versionPinsPath: null,
      versionPinsUrl: null,
      syncedAt,
    },
    skills,
  };
}
