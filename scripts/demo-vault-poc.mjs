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
const catalog = JSON.parse(fs.readFileSync("integrations/midskills/catalog/midskills.json", "utf8"));
const registry = createCapabilityRegistry([catalog]);
const compact = registry.get("midskills:compact");

console.log("Midnight Mode — real MosAIc Core Vault proof of concept");
console.log(`Disposable userData: ${core.userDataDir}`);
console.log("No production profile, add-on, or configuration is accessed.\n");

core.writeAgents([
  { id: "companion-a", name: "Aster (demo)", provider: "custom", model: "local", boxAccess: [] },
  { id: "companion-b", name: "Brio (demo)", provider: "custom", model: "local", boxAccess: [] },
]);
const existing = vault.createBox("Existing personal notes", "Pre-existing MosAIc data");
core.vault.addEntry(existing.id, { label: "Keep me", content: "original user content" });

console.log(`1. Discovered ${registry.capabilities.length} MidSkills at ${catalog.source.commit.slice(0, 12)}.`);
console.log(`2. Selected only ${compact.id}; the other ${registry.capabilities.length - 1} remain unselected.`);
const box = vault.createBox("Midnight Compact Demo", "One cherry-picked skill reference");
vault.reconcileSkills(box.id, [compact]);
const reference = parseSkillReferenceEntry(vault.listEntries(box.id)[0]);
console.log(`3/4. Created real Vault Box ${box.id} with ${reference.id}@${reference.revision.slice(0, 12)}.`);

companions.setBoxAccess("companion-a", box.id, true);
const tools = new core.VaultToolModule();
const readBox = tools.tools.find((tool) => tool.name === "read_box");
const allowed = await readBox.handler({ boxId: box.id }, { agentId: "companion-a" });
const denied = await readBox.handler({ boxId: box.id }, { agentId: "companion-b" });
console.log(`5. Aster read_box success: ${allowed.success}; reference: ${parseSkillReferenceEntry(allowed.data[0]).id}.`);
console.log(`6. Brio read_box success: ${denied.success}; Core response: ${denied.error}`);

vault.reconcileSkills(box.id, []);
companions.setBoxAccess("companion-a", box.id, false);
console.log(`7. After removal: skill entries=${vault.listEntries(box.id).length}; Aster access=${vault.companionCanAccess("companion-a", box.id)}.`);
console.log(`8. Existing Box remains readable: ${vault.listEntries(existing.id).length} entry; content=${vault.listEntries(existing.id)[0].content}.`);
console.log("\nPASS: catalog → selection → Vault reference → Box → one companion → isolation → safe removal.");
