import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { loadMosaicCore } from "../../adapters/vault/mosaic-core.mjs";

const core = loadMosaicCore(path.resolve("dist/mosaic-core.cjs"));

test("Real MosAIc development loader installs, activates, lists, and deactivates the add-on", async () => {
  const installed = await core.addonLoader.installDevAddon(path.resolve("dist/midnight-mode"));
  assert.equal(installed.success, true, installed.error);
  assert.equal(installed.id, "midnight-mode");

  const activated = await core.addonLoader.activateAddon("midnight-mode");
  assert.equal(activated.success, true, activated.error);
  assert.equal(core.addonLoader.isAddonActivated("midnight-mode"), true);
  assert.equal(core.addonLoader.getLiveManifest("midnight-mode").renderer.entry, "renderer/index.html");
  assert.equal(core.addonLoader.getLiveManifest("midnight-mode").main, undefined);
  assert.ok(core.addonLoader.listAddons().some((addon) => addon.id === "midnight-mode"));
  assert.ok(core.addonLoader.listAddonTabs().some((tab) => tab.addonId === "midnight-mode"));

  const deactivated = await core.addonLoader.deactivateAddon("midnight-mode", { persist: false });
  assert.equal(deactivated.success, true, deactivated.error);
});
