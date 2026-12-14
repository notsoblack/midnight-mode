import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const CATALOG_SCHEMA = "midnight-mode.catalog/v1";
const REPOSITORY = "https://github.com/Kali-Decoder/Midnight-Skills";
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

function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}

function templateDependencies(root, entry, commit) {
  if (!entry.templatePath) return { templates: [], packages: [] };
  const templatePath = entry.templatePath.replace(/\/$/, "");
  const template = {
    path: templatePath,
    sourceUrl: `${REPOSITORY}/tree/${commit}/${templatePath}`,
  };
  const manifestPath = safeResolve(root, path.join(templatePath, "package.json"));
  if (!fs.existsSync(manifestPath)) return { templates: [template], packages: [] };

  const manifest = readJson(manifestPath);
  template.packageName = manifest.name ?? null;
  template.packageVersion = manifest.version ?? null;
  const packages = [];
  for (const [scope, field] of [["runtime", "dependencies"], ["development", "devDependencies"]]) {
    for (const [name, version] of Object.entries(manifest[field] ?? {})) {
      packages.push({ name, version, scope, declaredBy: `${templatePath}/package.json` });
    }
  }
  return { templates: [template], packages };
}

/**
 * Read MidSkills without executing any upstream hook, script, or package
 * lifecycle command. skills.json is the discovery authority; a directory is
 * not assumed to be a skill merely because it exists.
 */
export function buildMidSkillsCatalog(repoDirectory, { syncedAt = new Date().toISOString() } = {}) {
  const root = path.resolve(repoDirectory);
  const upstream = readJson(path.join(root, "skills.json"));
  const packageJson = readJson(path.join(root, "package.json"));
  const licenseText = fs.readFileSync(path.join(root, "LICENSE"), "utf8");
  if (!licenseText.startsWith("MIT License")) throw new Error("Unexpected MidSkills license");
  if (!Array.isArray(upstream.skills)) throw new Error("skills.json has no skills array");

  const commit = execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error("Could not pin the upstream commit");

  const skills = upstream.skills.filter((entry) => entry.enabled !== false).map((entry) => {
    const skillFile = safeResolve(root, entry.path);
    if (!fs.existsSync(skillFile)) throw new Error(`Catalog path does not exist: ${entry.path}`);
    const markdown = fs.readFileSync(skillFile, "utf8");
    const { templates, packages } = templateDependencies(root, entry, commit);
    const tools = Array.isArray(entry.requiredTools) ? entry.requiredTools : [];

    return {
      id: entry.id,
      name: entry.name,
      description: entry.description,
      author: entry.author ?? null,
      category: entry.category ?? null,
      tags: Array.isArray(entry.tags) ? entry.tags : [],
      version: entry.version ?? null,
      sourcePath: entry.path,
      sourceUrl: `${REPOSITORY}/blob/${commit}/${entry.path}`,
      documentationExcerpt: stripFrontmatter(markdown).slice(0, EXCERPT_LIMIT),
      dependencies: {
        tools,
        packages,
        skills: Array.isArray(entry.dependencies?.skills) ? entry.dependencies.skills : [],
        templates,
        note: packages.length
          ? "Packages come from the linked template manifest. They are metadata only and are not installed."
          : "No machine-readable per-skill dependency/tool declaration exists in the upstream catalog. Review the full documentation before use.",
      },
    };
  });

  return {
    schema: CATALOG_SCHEMA,
    source: {
      id: "midskills",
      name: "MidSkills",
      repository: REPOSITORY,
      commit,
      license: "MIT",
      licenseUrl: `${REPOSITORY}/blob/${commit}/LICENSE`,
      packageVersion: packageJson.version ?? null,
      packageAuthor: packageJson.author?.name ?? "Tusharpamnani, Kali-Decoder",
      maintainers: ["Kali-Decoder", "tusharpamnani"],
      versionPinsPath: "references/versions.json",
      versionPinsUrl: `${REPOSITORY}/blob/${commit}/references/versions.json`,
      syncedAt,
    },
    skills,
  };
}
