import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadMosaicCore } from "../../adapters/vault/mosaic-core.mjs";

const core = loadMosaicCore(path.resolve("dist/mosaic-core.cjs"));
const manifest = JSON.parse(fs.readFileSync("dist/midnight-mode/manifest.json", "utf8"));

test("Installed MosAIc validator accepts the actual built add-on manifest", () => {
  const result = core.validateManifest(manifest, "midnight-mode");
  assert.deepEqual(result.errors, []);
  assert.equal(result.valid, true);
  assert.equal(result.manifest.renderer.entry, "renderer/index.html");
});

test("Installed MosAIc validator rejects the reserved Vault permission route", () => {
  const result = core.validateManifest(
    { ...manifest, permissions: [...manifest.permissions, "vault:write"] },
    "midnight-mode",
  );
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("vault:write")));
});
