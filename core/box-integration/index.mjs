/**
 * Translate selected skills to ordinary MosAIc Vault entries. Entries contain
 * provenance references, never upstream scripts, API keys, or skill execution.
 */

export const SKILL_REFERENCE_SCHEMA = "midnight-mode.skill-reference/v1";
export const VAULT_PLAN_SCHEMA = "midnight-mode.vault-plan/v1";

export function createSkillReference(capability) {
  const { id, source, skill } = capability;
  return {
    schema: SKILL_REFERENCE_SCHEMA,
    kind: "skill",
    id,
    name: skill.name,
    author: skill.author,
    version: skill.version ?? null,
    revision: source.commit,
    repository: source.repository,
    sourcePath: skill.sourcePath,
    sourceUrl: skill.sourceUrl,
    license: source.license,
    dependencies: skill.dependencies,
  };
}

export function toVaultEntryInput(capability) {
  const reference = createSkillReference(capability);
  return {
    label: `Midnight Mode · ${capability.skill.name}`,
    content: JSON.stringify(reference, null, 2),
  };
}

export function parseSkillReferenceEntry(entry) {
  if (!entry || typeof entry.content !== "string") return null;
  try {
    const reference = JSON.parse(entry.content);
    if (reference?.schema !== SKILL_REFERENCE_SCHEMA || reference.kind !== "skill") return null;
    if (typeof reference.id !== "string" || typeof reference.revision !== "string") return null;
    return reference;
  } catch {
    return null;
  }
}

/**
 * Reconcile only entries owned by Midnight Mode. Foreign entries are returned
 * as preserved and are never edited or deleted. Deselection becomes a delete
 * operation only when the user explicitly applies this reconciliation plan.
 */
export function reconcileSkillEntries(existingEntries, selectedCapabilities) {
  const managed = new Map();
  const preserved = [];
  for (const entry of existingEntries) {
    const reference = parseSkillReferenceEntry(entry);
    if (reference) managed.set(reference.id, { entry, reference });
    else preserved.push(entry.id);
  }

  const desired = new Map(selectedCapabilities.map((capability) => [capability.id, capability]));
  const create = [];
  const update = [];
  const keep = [];

  for (const [id, capability] of desired) {
    const input = toVaultEntryInput(capability);
    const current = managed.get(id);
    if (!current) create.push({ capabilityId: id, input });
    else if (current.entry.content !== input.content || current.entry.label !== input.label) {
      update.push({ capabilityId: id, entryId: current.entry.id, input });
    } else keep.push({ capabilityId: id, entryId: current.entry.id });
  }

  const remove = [...managed]
    .filter(([id]) => !desired.has(id))
    .map(([id, { entry }]) => ({ capabilityId: id, entryId: entry.id }));

  return { create, update, remove, keep, preserved };
}

/** A serializable handoff for a future Core-approved Vault API or manual use. */
export function createVaultPlan({ boxName, selectedCapabilities, companionIds = [] }) {
  if (!boxName?.trim()) throw new Error("A box name is required");
  return {
    schema: VAULT_PLAN_SCHEMA,
    createdAt: new Date().toISOString(),
    box: { name: boxName.trim() },
    skills: selectedCapabilities.map(createSkillReference),
    companions: [...new Set(companionIds)],
    execution: "plan-only; requires an approved MosAIc Core Vault bridge",
  };
}
