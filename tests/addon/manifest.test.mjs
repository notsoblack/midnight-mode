import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const manifest = JSON.parse(fs.readFileSync("addon/manifest.json", "utf8"));

test("Manifest stays within the third-party renderer security boundary", () => {
  assert.equal(manifest.id, "midnight-mode");
  assert.equal(manifest.manifestVersion, 1);
  assert.equal(manifest.mountPoint, "tab");
  assert.equal(manifest.minAppVersion, "0.1.13");
  assert.equal(Object.hasOwn(manifest, "main"), false, "no privileged main.entry/addon.js");
  assert.deepEqual(manifest.permissions.sort(), ["agents:read", "shell:open-external"]);
  for (const forbidden of ["vault:read", "vault:write", "agents:write", "mcp:call"]) {
    assert.equal(manifest.permissions.includes(forbidden), false);
  }
});

test("Built add-on has the required directory identity and local renderer assets", () => {
  for (const file of [
    "dist/midnight-mode/manifest.json",
    "dist/midnight-mode/renderer/index.html",
    "dist/midnight-mode/renderer/app.js",
    "dist/midnight-mode/renderer/styles.css",
    "dist/midnight-mode/renderer/catalog/midskills.json",
    "dist/midnight-mode/renderer/catalog/halfhand-skills.json",
    "dist/midnight-mode/renderer/LICENSE.midskills",
    "dist/midnight-mode/renderer/LICENSE.beo-skills",
    "dist/midnight-mode/renderer/NOTICE.beo-skills",
  ]) assert.ok(fs.existsSync(file), `missing ${file}`);
  assert.equal(fs.existsSync("dist/midnight-mode/main"), false);
  const renderer = fs.readFileSync("dist/midnight-mode/renderer/app.js", "utf8");
  assert.doesNotMatch(renderer, /from ["']node:|require\(|child_process|window\.electronAPI|api\.agents\.update/);
});
