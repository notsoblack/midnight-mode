import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const core = path.resolve(process.env.MOSAIC_CORE ?? path.resolve("..", "mosaic-companion"));
const requireFromCore = createRequire(path.join(core, "package.json"));
const { chromium } = requireFromCore("playwright");
const root = path.resolve("dist/midnight-mode");
const output = path.resolve("docs/demo");
fs.mkdirSync(output, { recursive: true });

const mime = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = http.createServer((request, response) => {
  if (request.url === "/favicon.ico") { response.writeHead(204).end(); return; }
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const file = path.resolve(root, `.${pathname === "/" ? "/renderer/index.html" : pathname}`);
  if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    response.writeHead(404).end("Not found"); return;
  }
  response.writeHead(200, { "content-type": mime[path.extname(file)] ?? "text/plain" });
  fs.createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${server.address().port}/renderer/index.html`;

const executablePath = process.env.CHROMIUM ?? (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
const browser = await chromium.launch({ headless: true, executablePath, args: ["--disable-dev-shm-usage"] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const settings = {};
    window.__writtenPlans = [];
    window.addonAPI = {
      init: async () => ({ addonId: "midnight-mode", appVersion: "0.1.13" }),
      settings: {
        get: async () => settings,
        set: async (patch) => Object.assign(settings, patch),
      },
      agents: {
        list: async () => [
          { id: "companion-a", name: "Aster (fixture)", provider: "custom", model: "local-a", isActive: true },
          { id: "companion-b", name: "Brio (fixture)", provider: "custom", model: "local-b", isActive: true },
        ],
      },
      files: {
        mkdir: async () => {},
        write: async (file, content) => window.__writtenPlans.push({ file, plan: JSON.parse(content) }),
      },
      ui: { openExternal: async () => {}, setTitle: async () => {} },
      parseError: (error) => ({ code: "DEMO", message: error.message }),
    };
  });

  await page.goto(url);
  await page.waitForSelector(".skill-card");
  const expectedSkills = JSON.parse(fs.readFileSync("integrations/sources.json", "utf8"))
    .reduce((total, source) => {
      const catalog = JSON.parse(fs.readFileSync(
        path.join("integrations", source.id, source.catalog), "utf8",
      ));
      return total + catalog.skills.length;
    }, 0);
  assert.equal(await page.locator(".skill-card").count(), expectedSkills, "all catalog skills render");

  const compactCard = page.locator(".skill-card").filter({
    has: page.getByRole("heading", { name: "Compact", exact: true }),
  });
  await compactCard.locator('input[type="checkbox"]').check();
  assert.equal(await page.locator('.skill-card input[type="checkbox"]:checked').count(), 1, "one skill selected");
  assert.equal(await page.locator("#selection-count").textContent(), "1 selected");
  await compactCard.getByRole("button", { name: "Compact", exact: true }).click();
  await page.screenshot({ path: path.join(output, "skill-library.png"), fullPage: true });

  await page.getByRole("button", { name: "Companions", exact: true }).click();
  await page.locator("label").filter({ hasText: "Aster (fixture)" }).locator("input").check();
  await page.getByRole("button", { name: "Vault Boxes", exact: true }).click();
  await page.getByLabel("Planned box name").fill("Compact for Aster");
  await page.getByRole("button", { name: "Export Vault plan" }).click();
  await page.screenshot({ path: path.join(output, "vault-plan.png"), fullPage: true });

  const written = await page.evaluate(() => window.__writtenPlans);
  assert.equal(written.length, 1);
  assert.equal(written[0].plan.skills.length, 1);
  assert.equal(written[0].plan.skills[0].id, "midskills:compact");
  assert.deepEqual(written[0].plan.companions, ["companion-a"]);
  assert.match(written[0].plan.execution, /plan-only/);
  assert.deepEqual(errors, []);
  console.log(`PASS renderer demo: ${expectedSkills} skills; Compact only selected; docs/details rendered; Aster-only plan exported.`);
  console.log(`Screenshots: ${path.join(output, "skill-library.png")}, ${path.join(output, "vault-plan.png")}`);
  console.log("Host APIs were fixtures; no Vault write API existed and no live grant was attempted.");
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
