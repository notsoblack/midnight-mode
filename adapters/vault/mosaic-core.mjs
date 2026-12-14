import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

/** Load the disposable development bundle; this is never imported by the add-on. */
export function loadMosaicCore(bundlePath) {
  if (!bundlePath) throw new Error("Build the Core bridge first: npm run build:core-bridge");
  const core = require(path.resolve(bundlePath));
  const userDataDir = path.resolve(core.userDataDir);
  const relative = path.relative(os.tmpdir(), userDataDir);
  if (relative.startsWith("..") || path.isAbsolute(relative) ||
      !path.basename(userDataDir).startsWith("mosaic-vault-test-")) {
    throw new Error(`Refusing non-disposable MosAIc userData: ${userDataDir}`);
  }
  return core;
}
