import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadMosaicCore } from "../../adapters/vault/mosaic-core.mjs";
import { createCoreVaultAdapter } from "../../adapters/vault/core-vault-adapter.mjs";
import { createCoreCompanionAdapter } from "../../adapters/companions/core-companion-adapter.mjs";
import { createCapabilityRegistry } from "../../core/capability-registry/index.mjs";
import { parseSkillReferenceEntry } from "../../core/box-integration/index.mjs";

const core = loadMosaicCore(path.resolve("dist/mosaic-core.cjs"));
const vault = createCoreVaultAdapter(core);
const companions = createCoreCompanionAdapter(core);
const catalog = JSON.parse(fs.readFileSync("integrations/midskills/catalog/midskills.json", "utf8"));
const beoCatalog = JSON.parse(fs.readFileSync("integrations/beo-skills/catalog/halfhand-skills.json", "utf8"));
const registry = createCapabilityRegistry([catalog, beoCatalog]);
const compact = registry.get("midskills:compact");
const wallet = registry.get("midskills:dynamic-midnight-wallet");
const safeLogs = registry.get("beo-skills:safe-logs");
let existingBox;
let foreignEntry;

function seedProfile() {
  core.resetUserData();
  core.resetSafeStorage();
  core.writeAgents([
    { id: "companion-a", name: "Aster", provider: "custom", model: "local-a", apiKey: "fake-test-key-a", boxAccess: [] },
    { id: "companion-b", name: "Brio", provider: "custom", model: "local-b", apiKey: "fake-test-key-b", boxAccess: [] },
  ]);
  existingBox = vault.createBox("Existing personal notes", "Pre-existing MosAIc data");
  const created = core.vault.addEntry(existingBox.id, { label: "Keep me", content: "original user content" });
  assert.equal(created.success, true);
  foreignEntry = created.entry;
  companions.setBoxAccess("companion-b", existingBox.id, true);
}

function seedSkillBox() {
  const box = vault.createBox("Midnight Mode PoC", "Selected versioned skill references");
  vault.reconcileSkills(box.id, [compact]);
  return box;
}

test("Test 3: a selected skill is available through real MosAIc Vault storage", () => {
  seedProfile();
  const box = seedSkillBox();
  const entries = vault.listEntries(box.id);
  assert.equal(entries.length, 1);
  const reference = parseSkillReferenceEntry(entries[0]);
  assert.equal(reference.id, "midskills:compact");
  assert.equal(reference.revision, catalog.source.commit);
  assert.equal(core.vault.getBox(box.id).sourceType, "connector");
});

test("Test 4: a user creates and updates a Box with individually selected skills", () => {
  seedProfile();
  const box = seedSkillBox();
  let result = vault.reconcileSkills(box.id, [compact, wallet]);
  assert.equal(result.entries.length, 2);
  assert.equal(result.plan.create.length, 1);
  result = vault.reconcileSkills(box.id, [compact, wallet]);
  assert.equal(result.plan.create.length + result.plan.update.length + result.plan.remove.length, 0);
  result = vault.reconcileSkills(box.id, [compact]);
  assert.equal(result.entries.length, 1);
  assert.equal(parseSkillReferenceEntry(result.entries[0]).id, "midskills:compact");
});

test("Test 5: the Box is assigned to one companion through real boxAccess storage", async () => {
  seedProfile();
  const box = seedSkillBox();
  const storedBefore = core.readAgentsStored().find((agent) => agent.id === "companion-a").apiKey;
  companions.setBoxAccess("companion-a", box.id, true);
  assert.equal(vault.companionCanAccess("companion-a", box.id), true);
  assert.ok(vault.boxesForCompanion("companion-a").some((item) => item.id === box.id));
  assert.equal(core.readAgentsStored().find((agent) => agent.id === "companion-a").apiKey, storedBefore);

  const module = new core.VaultToolModule();
  const readBox = module.tools.find((tool) => tool.name === "read_box");
  const response = await readBox.handler({ boxId: box.id }, { agentId: "companion-a" });
  assert.equal(response.success, true);
  assert.equal(parseSkillReferenceEntry(response.data[0]).id, "midskills:compact");
});

test("Test 6: another companion does not inherit the Box or its skill references", async () => {
  seedProfile();
  const box = seedSkillBox();
  companions.setBoxAccess("companion-a", box.id, true);
  assert.equal(vault.companionCanAccess("companion-b", box.id), false);
  assert.equal(vault.boxesForCompanion("companion-b").some((item) => item.id === box.id), false);

  const module = new core.VaultToolModule();
  const readBox = module.tools.find((tool) => tool.name === "read_box");
  const denied = await readBox.handler({ boxId: box.id }, { agentId: "companion-b" });
  assert.equal(denied.success, false);
  assert.match(denied.error, /Access denied/);
  const noContext = await readBox.handler({ boxId: box.id }, {});
  assert.equal(noContext.success, false);
});

test("Both MidSkills and halfhand skills share a Box as independent versioned references", () => {
  seedProfile();
  const box = vault.createBox("Midnight City Controller", "One Box, two independent sources");
  vault.reconcileSkills(box.id, [compact, safeLogs]);
  const entries = vault.listEntries(box.id);
  assert.equal(entries.length, 2);
  const references = entries.map(parseSkillReferenceEntry);
  assert.deepEqual(references.map((ref) => ref.id).sort(), ["beo-skills:safe-logs", "midskills:compact"]);
  assert.deepEqual(references.map((ref) => ref.license).sort(), ["Apache-2.0", "MIT"]);
  assert.equal(new Set(references.map((ref) => ref.repository)).size, 2);

  const remaining = vault.reconcileSkills(box.id, [compact]);
  assert.equal(remaining.entries.length, 1);
  assert.equal(parseSkillReferenceEntry(remaining.entries[0]).id, "midskills:compact");
  assert.equal(core.vault.vaultConfigError(), null);
});

test("Test 7: skill removal and assignment revocation preserve all other Vault data", () => {
  seedProfile();
  const box = seedSkillBox();
  const foreignInSkillBox = core.vault.addEntry(box.id, { label: "User note", content: "not managed" }).entry;
  companions.setBoxAccess("companion-a", box.id, true);
  const before = fs.readFileSync(path.join(core.userDataDir, "vault-content", `${existingBox.id}.json`), "utf8");

  const result = vault.reconcileSkills(box.id, []);
  assert.equal(result.entries.length, 1);
  assert.equal(result.entries[0].id, foreignInSkillBox.id);
  companions.setBoxAccess("companion-a", box.id, false);
  assert.equal(vault.companionCanAccess("companion-a", box.id), false);
  assert.equal(vault.companionCanAccess("companion-b", existingBox.id), true);
  assert.equal(fs.readFileSync(path.join(core.userDataDir, "vault-content", `${existingBox.id}.json`), "utf8"), before);
  assert.deepEqual(vault.listEntries(existingBox.id), [foreignEntry]);
  assert.equal(core.vault.vaultConfigError(), null);
});

test("Test 8: pre-existing MosAIc Box CRUD and unreadable-data protections still work", () => {
  seedProfile();
  const renamed = core.vault.updateBox(existingBox.id, { description: "Still works" });
  assert.equal(renamed.success, true);
  const added = core.vault.addEntry(existingBox.id, { label: "Second", content: "ordinary MosAIc entry" });
  assert.equal(added.success, true);
  assert.equal(vault.listEntries(existingBox.id).length, 2);
  assert.equal(vault.companionCanAccess("companion-b", existingBox.id), true);

  const contentFile = path.join(core.userDataDir, "vault-content", `${existingBox.id}.json`);
  fs.writeFileSync(contentFile, "{not valid json", "utf8");
  const result = core.vault.addEntry(existingBox.id, { content: "must not overwrite" });
  assert.equal(result.success, false);
  assert.match(result.error, /could not be read/);
  assert.equal(fs.readFileSync(contentFile, "utf8"), "{not valid json", "Core leaves damaged user data untouched");
});
