import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createCapabilityRegistry } from "../../core/capability-registry/index.mjs";
import {
  createSelection,
  filterCapabilities,
  getSelectedCapabilities,
  listCategories,
  setSkillSelected,
} from "../../core/skill-catalog/index.mjs";

const catalog = JSON.parse(fs.readFileSync("integrations/midskills/catalog/midskills.json", "utf8"));
const registry = createCapabilityRegistry([catalog]);

test("Test 1: actual MidSkills are discovered and available to the catalog UI", () => {
  assert.equal(catalog.schema, "midnight-mode.catalog/v1");
  assert.equal(registry.sources[0].repository, "https://github.com/Kali-Decoder/Midnight-Skills");
  assert.match(registry.sources[0].commit, /^[0-9a-f]{40}$/);
  assert.equal(registry.capabilities.length, 43);
  assert.ok(filterCapabilities(registry, { query: "Circuits" }).some((item) => item.id === "midskills:compact"));
  assert.deepEqual(listCategories(registry).map((item) => item.category), [
    "domain", "foundation", "full-template", "meta", "sdk", "wallet",
  ]);
  for (const { skill } of registry.capabilities) {
    assert.ok(skill.name && skill.description && skill.sourcePath && skill.sourceUrl);
    assert.ok(skill.documentationExcerpt.length > 0);
    assert.ok(skill.dependencies.note);
  }
});

test("Test 2: one skill is cherry-picked without enabling any other skill", () => {
  let selection = createSelection();
  selection = setSkillSelected(selection, "midskills:compact", true);
  assert.deepEqual(selection, ["midskills:compact"]);
  assert.equal(getSelectedCapabilities(registry, selection).length, 1);
  assert.equal(getSelectedCapabilities(registry, selection)[0].skill.id, "compact");
  assert.equal(registry.capabilities.length, 43, "selection does not alter discovery");
  selection = setSkillSelected(selection, "midskills:compact", false);
  assert.deepEqual(selection, []);
});

test("Every imported skill retains authorship, source, license, revision, and dependency status", () => {
  for (const { source, skill } of registry.capabilities) {
    assert.ok(Object.hasOwn(skill, "author"), "missing authors stay null instead of being invented");
    assert.equal(source.license, "MIT");
    assert.ok(skill.sourceUrl.includes(source.commit));
    assert.ok(skill.sourceUrl.includes(skill.sourcePath));
    assert.equal(skill.version, null, "no per-skill version exists upstream");
    assert.ok(source.packageVersion);
  }
  const template = registry.get("midskills:example-counter");
  assert.ok(template.skill.dependencies.packages.length > 0);
  assert.ok(template.skill.dependencies.packages.every((dep) => dep.declaredBy.endsWith("package.json")));
  const compact = registry.get("midskills:compact");
  assert.equal(compact.skill.dependencies.tools.length, 0);
  assert.match(compact.skill.dependencies.note, /No machine-readable/);
});
