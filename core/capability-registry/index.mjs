/**
 * Combine independently sourced catalogs without merging their upstream
 * identities. A capability ID is always "<source-id>:<upstream-skill-id>".
 * Browser-safe: no filesystem or Node APIs.
 */

export const CATALOG_SCHEMA = "midnight-mode.catalog/v1";

export function createCapabilityRegistry(catalogs) {
  if (!Array.isArray(catalogs) || catalogs.length === 0) {
    throw new Error("At least one skill catalog is required");
  }

  const sources = new Map();
  const capabilities = new Map();

  for (const catalog of catalogs) {
    if (catalog?.schema !== CATALOG_SCHEMA) {
      throw new Error(`Unsupported catalog schema: ${catalog?.schema ?? "missing"}`);
    }
    const source = catalog.source;
    if (!source?.id || !source.repository || !source.commit || !source.license) {
      throw new Error("Every catalog needs source id, repository, commit, and license");
    }
    if (sources.has(source.id)) throw new Error(`Duplicate source: ${source.id}`);
    if (!Array.isArray(catalog.skills)) throw new Error(`Invalid skills list: ${source.id}`);
    sources.set(source.id, source);

    for (const skill of catalog.skills) {
      if (!skill.id || !skill.name || !skill.description || !skill.sourcePath) {
        throw new Error(`Incomplete skill metadata in ${source.id}`);
      }
      const id = `${source.id}:${skill.id}`;
      if (capabilities.has(id)) throw new Error(`Duplicate capability: ${id}`);
      capabilities.set(id, Object.freeze({ id, kind: "skill", source, skill }));
    }
  }

  return Object.freeze({
    sources: Object.freeze([...sources.values()]),
    capabilities: Object.freeze([...capabilities.values()]),
    get(id) {
      return capabilities.get(id) ?? null;
    },
  });
}
