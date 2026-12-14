/** Non-mutating catalog/selection health checks surfaced in the add-on UI. */

export function diagnoseCatalog(registry, selection = []) {
  const errors = [];
  const warnings = [];
  const selected = new Set(selection);

  for (const id of selected) {
    if (!registry.get(id)) errors.push(`Selection references an unknown skill: ${id}`);
  }
  for (const { id, source, skill } of registry.capabilities) {
    if (!skill.version) {
      warnings.push(`${id}: no independent upstream version; pinned to ${source.commit.slice(0, 12)}`);
    }
    if (!(skill.dependencies?.tools?.length || skill.dependencies?.packages?.length)) {
      warnings.push(`${id}: no machine-readable dependency declaration`);
    }
  }

  return {
    ok: errors.length === 0,
    sources: registry.sources.length,
    skills: registry.capabilities.length,
    selected: selected.size,
    errors,
    warnings,
  };
}
