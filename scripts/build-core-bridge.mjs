import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const core = path.resolve(process.env.MOSAIC_CORE ?? path.join(root, "..", "mosaic-companion"));
const required = [
  "electron/integrations/vault/index.ts",
  "electron/agents.ts",
  "electron/addons/manifest.ts",
  "tests/stubs/electron.ts",
  "node_modules/.bin/esbuild",
];
for (const relative of required) {
  if (!fs.existsSync(path.join(core, relative))) {
    console.error(`MosAIc development checkout is incomplete: ${path.join(core, relative)}`);
    console.error("Set MOSAIC_CORE to a MosAIc 0.1.13+ source checkout with npm dependencies installed.");
    process.exit(2);
  }
}

const dist = path.join(root, "dist");
fs.mkdirSync(dist, { recursive: true });
const entry = path.join(dist, "mosaic-core-entry.ts");
const electronStub = path.join(dist, "electron-development.ts");
const output = path.join(dist, "mosaic-core.cjs");
const stub = path.join(core, "tests/stubs/electron.ts");

// MosAIc's disposable storage/safeStorage stub plus inert IPC/version APIs
// needed by its real development add-on loader. No real Electron is started.
fs.writeFileSync(electronStub, `
import { app } from ${JSON.stringify(stub)};
app.getVersion = () => "0.1.13";
export * from ${JSON.stringify(stub)};
export const ipcMain = { handle() {}, removeHandler() {} };
export const net = { fetch: async () => { throw new Error("No Electron net in the Node harness"); } };
export const protocol = { handle() {} };
export const session = { defaultSession: undefined };
`);

// Generated inside this repository's ignored dist/, never inside MosAIc.
fs.writeFileSync(entry, `
export * as vault from ${JSON.stringify(path.join(core, "electron/integrations/vault/index.ts"))};
export * as addonLoader from ${JSON.stringify(path.join(core, "electron/addons/loader.ts"))};
export {
  readAgentsStored,
  writeAgents,
  validateActiveHypercycleAgent
} from ${JSON.stringify(path.join(core, "electron/agents.ts"))};
export { validateManifest } from ${JSON.stringify(path.join(core, "electron/addons/manifest.ts"))};
export { VaultToolModule } from ${JSON.stringify(path.join(core, "electron/integrations/tools/modules/vault-tools.ts"))};
export { userDataDir, resetUserData, resetSafeStorage } from ${JSON.stringify(stub)};
`);

execFileSync(path.join(core, "node_modules/.bin/esbuild"), [
  entry,
  "--bundle",
  "--platform=node",
  "--format=cjs",
  "--log-level=warning",
  `--alias:electron=${electronStub}`,
  `--outfile=${output}`,
], { stdio: "inherit" });

const revision = execFileSync("git", ["-C", core, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
fs.writeFileSync(path.join(dist, "mosaic-core-provenance.json"), `${JSON.stringify({
  core,
  revision,
  note: "Development-only bundle of unmodified MosAIc modules; Electron replaced by MosAIc's disposable test stub.",
}, null, 2)}\n`);
console.log(`Built disposable Core bridge from ${core} at ${revision}`);
console.log("MosAIc source and production userData were not modified.");
