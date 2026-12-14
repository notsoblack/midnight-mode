/** Catalog filtering and cherry-pick selection. Selection stores IDs only. */

export function listCategories(registry, sourceId = null) {
  const counts = new Map();
  for (const { source, skill } of registry.capabilities) {
    if (sourceId && source.id !== sourceId) continue;
    // null is deliberate: do not invent a category when upstream has none.
    const category = skill.category ?? null;
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => String(a.category).localeCompare(String(b.category)));
}

export function filterCapabilities(registry, { query = "", sourceId = null, category } = {}) {
  const needle = query.trim().toLowerCase();
  return registry.capabilities.filter(({ source, skill }) => {
    if (sourceId && source.id !== sourceId) return false;
    if (category !== undefined && (skill.category ?? null) !== category) return false;
    if (!needle) return true;
    const haystack = [skill.name, skill.description, skill.author, ...skill.tags]
      .filter(Boolean)
      .join("\n")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function createSelection(initial = []) {
  if (!Array.isArray(initial) || initial.some((id) => typeof id !== "string")) {
    throw new Error("Selection must be an array of capability IDs");
  }
  return [...new Set(initial)];
}

export function setSkillSelected(selection, capabilityId, selected) {
  const current = new Set(createSelection(selection));
  if (selected) current.add(capabilityId);
  else current.delete(capabilityId);
  return [...current];
}

export function getSelectedCapabilities(registry, selection) {
  return createSelection(selection).map((id) => {
    const capability = registry.get(id);
    if (!capability) throw new Error(`Selected capability is not in the catalog: ${id}`);
    return capability;
  });
}

export function formatSkillVersion(capability) {
  const { skill, source } = capability;
  if (skill.version) return skill.version;
  const packageVersion = source.packageVersion ? `package ${source.packageVersion}; ` : "";
  return `${packageVersion}revision ${source.commit.slice(0, 12)}`;
}

export function summarizeDependencies(skill) {
  const { tools = [], packages = [], templates = [] } = skill.dependencies ?? {};
  const counts = [];
  if (tools.length) counts.push(`${tools.length} tool${tools.length === 1 ? "" : "s"}`);
  if (packages.length) counts.push(`${packages.length} packages`);
  if (templates.length) counts.push(`${templates.length} template${templates.length === 1 ? "" : "s"}`);
  return counts.length ? counts.join(" · ") : "Not declared upstream";
}
