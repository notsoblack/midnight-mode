import { reconcileSkillEntries } from "../../core/box-integration/index.mjs";

// MosAIc 0.1.13 uses Date.now() for Box/entry IDs. Human UI actions do not
// normally collide, but automated calls can. Keep ID-generating calls on
// distinct milliseconds in this development adapter; Core remains unmodified.
function separateCoreIds() {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2);
}

function unwrap(result, action) {
  if (!result?.success) throw new Error(`${action}: ${result?.error ?? "unknown MosAIc error"}`);
  return result;
}

/**
 * Development adapter over MosAIc's real, unmodified Vault functions. It has
 * no storage of its own and honors the Core unreadable-data write refusals.
 */
export function createCoreVaultAdapter(core) {
  return {
    listBoxes() {
      return core.vault.getBoxes();
    },

    createBox(name, description) {
      separateCoreIds();
      return unwrap(
        core.vault.addBox({ name, description, sourceType: "connector" }),
        "Create box",
      ).box;
    },

    listEntries(boxId) {
      const result = core.vault.getBoxContent(boxId);
      if (result.state === "unreadable") throw new Error(`Box is unreadable: ${result.reason}`);
      return result.entries;
    },

    reconcileSkills(boxId, selectedCapabilities) {
      const plan = reconcileSkillEntries(this.listEntries(boxId), selectedCapabilities);
      for (const item of plan.create) {
        separateCoreIds();
        unwrap(core.vault.addEntry(boxId, item.input), `Add ${item.capabilityId}`);
      }
      for (const item of plan.update) {
        unwrap(core.vault.updateEntry(boxId, item.entryId, item.input), `Update ${item.capabilityId}`);
      }
      for (const item of plan.remove) {
        unwrap(core.vault.deleteEntry(boxId, item.entryId), `Remove ${item.capabilityId}`);
      }
      return { plan, entries: this.listEntries(boxId) };
    },

    boxesForCompanion(agentId) {
      return core.vault.getAgentBoxes(agentId);
    },

    companionCanAccess(agentId, boxId) {
      return core.vault.canAgentAccessBox(agentId, boxId);
    },
  };
}
