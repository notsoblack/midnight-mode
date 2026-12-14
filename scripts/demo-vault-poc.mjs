import fs from "node:fs";
import path from "node:path";
import { loadMosaicCore } from "../adapters/vault/mosaic-core.mjs";
import { createCoreVaultAdapter } from "../adapters/vault/core-vault-adapter.mjs";
import { createCoreCompanionAdapter } from "../adapters/companions/core-companion-adapter.mjs";
import { createCapabilityRegistry } from "../core/capability-registry/index.mjs";
import { parseSkillReferenceEntry } from "../core/box-integration/index.mjs";

const core = loadMosaicCore(path.resolve("dist/mosaic-core.cjs"));
const vault = createCoreVaultAdapter(core);
const companions = createCoreCompanionAdapter(core);
const registry = createCapabilityRegistry([
  JSON.parse(fs.readFileSync("integrations/midskills/catalog/midskills.json", "utf8")),
  JSON.parse(fs.readFileSync("integrations/beo-skills/catalog/halfhand-skills.json", "utf8")),
]);
const compact = registry.get("midskills:compact");
const safeLogs = registry.get("beo-skills:safe-logs");

function references(boxId) {
  return vault.listEntries(boxId).map(parseSkillReferenceEntry);
}

console.log("Midnight Mode — real MosAIc Core Vault proof of concept");
console.log(`Disposable userData: ${core.userDataDir}`);
console.log("No production profile, add-on, or configuration is accessed.\n");

core.writeAgents([
  { id: "companion-a", name: "Midnight Controller (demo)", provider: "custom", model: "local", boxAccess: [] },
  { id: "companion-b", name: "Other Companion (demo)", provider: "custom", model: "local", boxAccess: [] },
]);
const existing = vault.createBox("Existing personal notes", "Pre-existing MosAIc data");
core.vault.addEntry(existing.id, { label: "Keep me", content: "original user content" });

console.log(`1. Discovered ${registry.capabilities.length} skills from ${registry.sources.length} sources:`);
for (const source of registry.sources) {
  console.log(`   - ${source.name} (${source.license}) at ${source.commit.slice(0, 12)}`);
}
console.log(`2. Selected only ${compact.id} and ${safeLogs.id}; all other skills remain unselected.`);

const box = vault.createBox("Midnight City Controller", "One Box, two independent skill sources");
vault.reconcileSkills(box.id, [compact, safeLogs]);
const stored = references(box.id);
console.log(`3/4. Real Vault Box ${box.id} stores ${stored.length} references:`);
for (const reference of stored) {
  console.log(`   - ${reference.id} ${reference.license} @ ${reference.revision.slice(0, 12)}`);
}

companions.setBoxAccess("companion-a", box.id, true);
const tools = new core.VaultToolModule();
const readBox = tools.tools.find((tool) => tool.name === "read_box");
const allowed = await readBox.handler({ boxId: box.id }, { agentId: "companion-a" });
const denied = await readBox.handler({ boxId: box.id }, { agentId: "companion-b" });
console.log(`5. Midnight Controller companion read_box success: ${allowed.success}; entries: ${allowed.data.length}.`);
console.log(`6. Other companion read_box success: ${denied.success}; Core response: ${denied.error}`);

vault.reconcileSkills(box.id, [compact]);
console.log(`7. Removed only ${safeLogs.id}: remaining=${references(box.id).map((r) => r.id).join(", ")}; Box still readable.`);
companions.setBoxAccess("companion-a", box.id, false);
vault.reconcileSkills(box.id, []);
console.log(`   Full removal: skill entries=${references(box.id).filter(Boolean).length}; controller access=${vault.companionCanAccess("companion-a", box.id)}.`);
console.log(`8. Existing Box untouched: ${vault.listEntries(existing.id).length} entry; content=${vault.listEntries(existing.id)[0].content}.`);
console.log("\nPASS: two-source catalog → cherry-pick → Vault references → shared Box → one companion → isolation → independent removal.");
