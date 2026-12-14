import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createCapabilityRegistry } from "../../core/capability-registry/index.mjs";
import { filterCapabilities, listCategories, setSkillSelected } from "../../core/skill-catalog/index.mjs";

const beo = JSON.parse(fs.readFileSync("integrations/beo-skills/catalog/halfhand-skills.json", "utf8"));
const mid = JSON.parse(fs.readFileSync("integrations/midskills/catalog/midskills.json", "utf8"));
const registry = createCapabilityRegistry([mid, beo]);

test("Only skills/<id>/SKILL.md packages are discovered; upstream tools/ is not a skill", () => {
  assert.equal(beo.schema, "midnight-mode.catalog/v1");
  assert.equal(beo.source.repository, "https://github.com/Beo-Halfhand/halfhand-skills");
  assert.match(beo.source.commit, /^[0-9a-f]{40}$/);
  assert.equal(beo.source.license, "Apache-2.0");
  assert.equal(beo.skills.length, 18);
  assert.equal(beo.skills.some((skill) => skill.id === "tools"), false);
  assert.equal(beo.skills.some((skill) => skill.id === "safe-logs"), true);
});

test("Beo skills keep independent versions and measured requirements from built-against.json", () => {
  assert.equal(beo.skills.filter((skill) => skill.version).length, 12);
  const dust = beo.skills.find((skill) => skill.id === "dust-wallet");
  assert.equal(dust.version, "0.1.0");
  assert.ok(dust.dependencies.packages.some((dep) => dep.name === "@midnightntwrk/wallet-sdk"));
  assert.ok(dust.dependencies.tools.includes("node 22.23.5"));
  const nightgate = beo.skills.find((skill) => skill.id === "nightgate-anchor");
  assert.ok(nightgate.dependencies.tools.some((tool) => tool.includes("mcp @odatano/nightgate-mcp")));
  for (const skill of beo.skills) {
    assert.equal(skill.author, null, "no per-skill author is invented");
    assert.equal(skill.category, null, "no upstream category taxonomy is invented");
    assert.match(skill.sourceUrl, new RegExp(beo.source.commit));
    assert.ok(skill.dependencies.note);
  }
});

test("Both sources coexist in one catalog with namespaced IDs and no collisions", () => {
  assert.equal(registry.sources.length, 2);
  assert.equal(registry.capabilities.length, 61);
  assert.ok(registry.get("midskills:compact"));
  assert.ok(registry.get("beo-skills:safe-logs"));
  assert.equal(registry.get("compact"), null, "unqualified IDs are not capabilities");
  assert.deepEqual(listCategories(registry, "beo-skills"), [{ category: null, count: 18 }]);
  assert.equal(filterCapabilities(registry, { query: "secret", sourceId: "beo-skills" }).length > 0, true);
  let selection = setSkillSelected([], "beo-skills:safe-logs", true);
  selection = setSkillSelected(selection, "midskills:compact", true);
  assert.deepEqual(selection, ["beo-skills:safe-logs", "midskills:compact"]);
});
