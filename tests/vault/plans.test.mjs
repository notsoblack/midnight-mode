import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createCapabilityRegistry } from "../../core/capability-registry/index.mjs";
import {
  createVaultPlan,
  parseSkillReferenceEntry,
  reconcileSkillEntries,
  toVaultEntryInput,
} from "../../core/box-integration/index.mjs";
import { assignmentDiff, withBoxAccess } from "../../core/companion-assignment/index.mjs";

const catalog = JSON.parse(fs.readFileSync("integrations/midskills/catalog/midskills.json", "utf8"));
const registry = createCapabilityRegistry([catalog]);
const compact = registry.get("midskills:compact");
const wallets = registry.get("midskills:dynamic-midnight-wallet");

test("Vault entry is a provenance reference, not copied skill source or executable content", () => {
  const input = toVaultEntryInput(compact);
  const reference = parseSkillReferenceEntry({ id: "entry-1", ...input });
  assert.equal(reference.id, "midskills:compact");
  assert.equal(reference.revision, catalog.source.commit);
  assert.equal(reference.repository, catalog.source.repository);
  assert.equal(reference.license, "MIT");
  assert.equal(reference.sourcePath, compact.skill.sourcePath);
  assert.equal(Object.hasOwn(reference, "documentationExcerpt"), false);
  assert.equal(Object.hasOwn(reference, "apiKey"), false);
});

test("Reconciliation is idempotent and never edits or removes foreign Vault entries", () => {
  const foreign = { id: "entry-foreign", label: "Personal note", content: "leave me intact" };
  const first = reconcileSkillEntries([foreign], [compact, wallets]);
  assert.equal(first.create.length, 2);
  assert.deepEqual(first.preserved, ["entry-foreign"]);

  const existing = [foreign, ...first.create.map((item, index) => ({
    id: `entry-${index}`, ...item.input,
  }))];
  const second = reconcileSkillEntries(existing, [compact, wallets]);
  assert.equal(second.create.length + second.update.length + second.remove.length, 0);
  assert.equal(second.keep.length, 2);

  const deselected = reconcileSkillEntries(existing, [compact]);
  assert.equal(deselected.remove.length, 1);
  assert.equal(deselected.remove[0].capabilityId, "midskills:dynamic-midnight-wallet");
  assert.deepEqual(deselected.preserved, ["entry-foreign"]);
  assert.equal(foreign.content, "leave me intact");
});

test("Changed upstream revision updates the existing reference rather than duplicating it", () => {
  const old = { id: "entry-old", ...toVaultEntryInput(compact) };
  const changed = structuredClone(compact);
  changed.source = { ...changed.source, commit: "0".repeat(40) };
  const plan = reconcileSkillEntries([old], [changed]);
  assert.equal(plan.create.length, 0);
  assert.equal(plan.update.length, 1);
  assert.equal(plan.update[0].entryId, "entry-old");
});

test("Companion grant changes are scoped to one box and preserve all other agent data", () => {
  const agent = { id: "a", name: "Aster", apiKey: "stored-key", boxAccess: ["other-box"] };
  const granted = withBoxAccess(agent, "new-box", true);
  assert.deepEqual(granted.boxAccess, ["other-box", "new-box"]);
  assert.equal(granted.apiKey, "stored-key");
  assert.deepEqual(agent.boxAccess, ["other-box"], "input agent is not mutated");
  const revoked = withBoxAccess(granted, "new-box", false);
  assert.deepEqual(revoked.boxAccess, ["other-box"]);
  assert.deepEqual(assignmentDiff([granted, { id: "b", boxAccess: [] }], "new-box", ["a"]), []);
  assert.deepEqual(assignmentDiff([granted, { id: "b", boxAccess: [] }], "new-box", ["a", "b"]), [
    { agentId: "b", boxId: "new-box", assigned: true },
  ]);
});

test("Exported plan remains plan-only and names explicit companion IDs", () => {
  const plan = createVaultPlan({ boxName: "Midnight Compact", selectedCapabilities: [compact], companionIds: ["a"] });
  assert.equal(plan.schema, "midnight-mode.vault-plan/v1");
  assert.equal(plan.skills.length, 1);
  assert.deepEqual(plan.companions, ["a"]);
  assert.match(plan.execution, /plan-only/);
});
