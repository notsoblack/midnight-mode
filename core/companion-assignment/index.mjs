/** Pure companion-grant logic shared by the harness and future Core adapter. */

export function withBoxAccess(agent, boxId, assigned) {
  if (!agent?.id) throw new Error("A companion is required");
  if (!boxId) throw new Error("A box ID is required");
  const current = Array.isArray(agent.boxAccess) ? agent.boxAccess : [];
  const withoutTarget = current.filter((id) => id !== boxId);
  return {
    ...agent,
    boxAccess: assigned ? [...withoutTarget, boxId] : withoutTarget,
  };
}

export function assignmentDiff(agents, boxId, desiredCompanionIds) {
  const desired = new Set(desiredCompanionIds);
  return agents
    .map((agent) => {
      const hasAccess = Array.isArray(agent.boxAccess) && agent.boxAccess.includes(boxId);
      const shouldHaveAccess = desired.has(agent.id);
      return hasAccess === shouldHaveAccess
        ? null
        : { agentId: agent.id, boxId, assigned: shouldHaveAccess };
    })
    .filter(Boolean);
}
