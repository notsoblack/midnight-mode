import { withBoxAccess } from "../../core/companion-assignment/index.mjs";

function publicAgent(agent) {
  return {
    id: agent.id,
    name: agent.name,
    provider: agent.provider,
    model: agent.model,
    isActive: agent.isActive,
    boxAccess: Array.isArray(agent.boxAccess) ? [...agent.boxAccess] : [],
  };
}

/**
 * Mirror MosAIc's ai-agents:update path, narrowed to boxAccess only. Stored
 * (possibly encrypted) agents are merged so undecryptable API keys survive.
 */
export function createCoreCompanionAdapter(core) {
  return {
    list() {
      return core.readAgentsStored().map(publicAgent);
    },

    setBoxAccess(agentId, boxId, assigned) {
      const agents = core.readAgentsStored();
      const index = agents.findIndex((agent) => agent.id === agentId);
      if (index === -1) throw new Error("Companion not found");
      const merged = withBoxAccess(agents[index], boxId, assigned);
      const validationError = core.validateActiveHypercycleAgent(merged);
      if (validationError) throw new Error(validationError);
      agents[index] = merged;
      if (!core.writeAgents(agents)) throw new Error("MosAIc could not persist companion grants");
      return publicAgent(agents[index]);
    },
  };
}
