import { loadCatalogRegistry } from "./adapters/skills/catalog-loader.mjs";
import {
  createSelection,
  filterCapabilities,
  formatSkillVersion,
  getSelectedCapabilities,
  listCategories,
  setSkillSelected,
  summarizeDependencies,
} from "./core/skill-catalog/index.mjs";
import { createVaultPlan } from "./core/box-integration/index.mjs";
import { diagnoseCatalog } from "./core/diagnostics/index.mjs";

const api = window.addonAPI;
const app = document.querySelector("#app");
const notice = document.querySelector("#notice");
const state = {
  view: "library",
  registry: null,
  selection: [],
  activeId: null,
  query: "",
  sourceId: null,
  category: undefined,
  companions: [],
  plannedCompanions: [],
  boxName: "Midnight Starter",
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showNotice(message, error = false) {
  notice.textContent = message;
  notice.classList.toggle("error", error);
}

async function openExternal(url) {
  try { await api.ui.openExternal(url); }
  catch (error) { showNotice(`Could not open source: ${error.message}`, true); }
}

function selectedCapabilities() {
  return getSelectedCapabilities(state.registry, state.selection);
}

async function persistSelection() {
  await api.settings.set({ "selection.v1": state.selection });
  document.querySelector("#selection-count").textContent = `${state.selection.length} selected`;
}

function renderSkillCard(capability) {
  const { id, source, skill } = capability;
  const card = element("article", `skill-card${state.selection.includes(id) ? " selected" : ""}`);
  const checkbox = element("input");
  checkbox.type = "checkbox";
  checkbox.checked = state.selection.includes(id);
  checkbox.setAttribute("aria-label", `Select ${skill.name}`);
  checkbox.addEventListener("change", async () => {
    state.selection = setSkillSelected(state.selection, id, checkbox.checked);
    await persistSelection();
    render();
  });

  const body = element("div");
  const title = element("button", "text-button");
  title.append(element("h3", "", skill.name));
  title.addEventListener("click", () => { state.activeId = id; render(); });
  body.append(title, element("p", "", skill.description));
  const author = skill.author ?? `${source.packageAuthor} (package author)`;
  body.append(element("div", "meta", `${author} · ${source.name} · ${formatSkillVersion(capability)}`));
  body.append(element("div", "meta", `Dependencies: ${summarizeDependencies(skill)}`));
  card.append(checkbox, body);
  return card;
}

function renderDetails() {
  const panel = element("section", "details");
  const capability = state.registry.get(state.activeId) ?? state.registry.capabilities[0];
  if (!capability) return panel;
  state.activeId = capability.id;
  const { source, skill } = capability;
  panel.append(element("p", "eyebrow", `${source.name} / ${skill.category ?? "no upstream category"}`));
  panel.append(element("h2", "", skill.name));
  panel.append(element("p", "muted", skill.description));
  for (const tag of skill.tags) panel.append(element("span", "badge", tag));

  const facts = element("dl", "meta");
  const values = [
    ["Author", skill.author ?? `Not declared per skill; package: ${source.packageAuthor}`],
    ["Version", formatSkillVersion(capability)],
    ["License", source.license],
    ["Source path", skill.sourcePath],
    ["Upstream commit", source.commit],
  ];
  for (const [label, value] of values) {
    facts.append(element("dt", "", label), element("dd", "", value));
  }
  panel.append(facts);

  panel.append(element("h3", "", "Requirements"));
  panel.append(element("p", "small muted", skill.dependencies.note));
  const packages = skill.dependencies.packages;
  if (packages.length) {
    const list = element("ul", "small muted");
    for (const dep of packages) list.append(element("li", "", `${dep.name} ${dep.version} (${dep.scope})`));
    panel.append(list);
  }

  panel.append(element("h3", "", "Documentation excerpt"));
  panel.append(element("pre", "", skill.documentationExcerpt));
  const docs = element("button", "action secondary", "Open full documentation at pinned commit");
  docs.addEventListener("click", () => openExternal(skill.sourceUrl));
  panel.append(docs);
  return panel;
}

function renderLibrary() {
  const layout = element("div", "library");
  const left = element("section");
  const controls = element("div", "controls");
  const search = element("input", "search");
  search.placeholder = "Search names, descriptions, authors, tags…";
  search.value = state.query;
  search.addEventListener("input", () => { state.query = search.value; renderLibraryList(); });

  const source = element("select");
  source.append(new Option("All sources", ""));
  for (const item of state.registry.sources) source.append(new Option(item.name, item.id));
  source.value = state.sourceId ?? "";
  source.addEventListener("change", () => { state.sourceId = source.value || null; state.category = undefined; render(); });

  const category = element("select");
  category.append(new Option("All upstream categories", "__all__"));
  for (const item of listCategories(state.registry, state.sourceId)) {
    const option = new Option(item.category ?? "No upstream category", item.category ?? "__none__");
    option.textContent += ` (${item.count})`;
    category.append(option);
  }
  category.value = state.category === undefined ? "__all__" : (state.category ?? "__none__");
  category.addEventListener("change", () => {
    state.category = category.value === "__all__" ? undefined : category.value === "__none__" ? null : category.value;
    renderLibraryList();
  });
  controls.append(search, source, category);
  const list = element("div", "skill-list");
  list.id = "skill-list";
  left.append(controls, list);
  layout.append(left, renderDetails());
  app.replaceChildren(layout);
  renderLibraryList();
}

function renderLibraryList() {
  const list = document.querySelector("#skill-list");
  if (!list) return;
  const capabilities = filterCapabilities(state.registry, {
    query: state.query, sourceId: state.sourceId, category: state.category,
  });
  list.replaceChildren(...capabilities.map(renderSkillCard));
  if (!capabilities.length) list.append(element("p", "muted", "No skills match these filters."));
}

function planFromUi() {
  return createVaultPlan({
    boxName: state.boxName,
    selectedCapabilities: selectedCapabilities(),
    companionIds: state.plannedCompanions,
  });
}

async function exportPlan() {
  try {
    const plan = planFromUi();
    await api.files.mkdir("plans");
    const file = `plans/${plan.createdAt.replaceAll(":", "-")}.json`;
    await api.files.write(file, `${JSON.stringify(plan, null, 2)}\n`);
    showNotice(`Plan written inside Midnight Mode's private data directory: ${file}. No Vault data or companion grant was changed.`);
  } catch (error) { showNotice(error.message, true); }
}

function renderBoxes() {
  const panel = element("section", "panel stack");
  panel.append(element("h2", "", "Vault Box organization"));
  panel.append(element("div", "warning",
    "MosAIc 0.1.13 reserves vault:read/vault:write and does not expose them to add-ons. " +
    "This screen exports a reference plan only; it does not create or modify a Box. " +
    "The development harness proves this plan against real MosAIc Vault code."));
  const row = element("div", "row");
  const name = element("input");
  name.value = state.boxName;
  name.setAttribute("aria-label", "Planned box name");
  name.addEventListener("input", () => { state.boxName = name.value; });
  const button = element("button", "action", "Export Vault plan");
  button.disabled = state.selection.length === 0;
  button.addEventListener("click", exportPlan);
  row.append(name, button);
  panel.append(row);
  const list = element("ul", "list-plain");
  for (const capability of selectedCapabilities()) {
    list.append(element("li", "", `${capability.skill.name} — ${capability.id}@${capability.source.commit.slice(0, 12)}`));
  }
  if (!state.selection.length) list.append(element("li", "muted", "Select individual skills in the Library first."));
  panel.append(list);
  if (state.plannedCompanions.length) {
    panel.append(element("p", "small muted", `Planned companion IDs: ${state.plannedCompanions.join(", ")}`));
  }
  app.replaceChildren(panel);
}

function renderCompanions() {
  const panel = element("section", "panel stack");
  panel.append(element("h2", "", "Companion assignment"));
  panel.append(element("div", "warning",
    "Selection here affects only the exported plan. MosAIc's agents:write API deliberately forbids boxAccess changes, " +
    "so no live grant is claimed or attempted. Presence in the Vault never implies universal companion access."));
  const list = element("ul", "list-plain");
  for (const companion of state.companions) {
    const item = element("li", "row");
    const label = element("label", "row");
    const checkbox = element("input");
    checkbox.type = "checkbox";
    checkbox.checked = state.plannedCompanions.includes(companion.id);
    checkbox.addEventListener("change", () => {
      state.plannedCompanions = setSkillSelected(state.plannedCompanions, companion.id, checkbox.checked);
    });
    label.append(checkbox, element("span", "", `${companion.name} · ${companion.provider} / ${companion.model}`));
    item.append(label);
    list.append(item);
  }
  if (!state.companions.length) list.append(element("li", "muted", "No companions returned by MosAIc."));
  panel.append(list);
  app.replaceChildren(panel);
}

function renderDiagnostics() {
  const report = diagnoseCatalog(state.registry, state.selection);
  const panel = element("section", "panel stack");
  panel.append(element("h2", "", "Catalog and runtime diagnostics"));
  panel.append(element("p", "", `${report.sources} source · ${report.skills} skills · ${report.selected} selected`));
  panel.append(element("p", "small muted",
    "Renderer-only; no Hermes dependency; no main.entry; catalog metadata and excerpts are pinned to upstream commits."));
  const errors = element("ul", "small error");
  for (const error of report.errors) errors.append(element("li", "", error));
  const warnings = element("ul", "small muted");
  for (const warning of report.warnings) warnings.append(element("li", "", warning));
  panel.append(errors, element("h3", "", "Provenance/dependency notices"), warnings);
  app.replaceChildren(panel);
}

function render() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });
  if (state.view === "library") renderLibrary();
  else if (state.view === "boxes") renderBoxes();
  else if (state.view === "companions") renderCompanions();
  else renderDiagnostics();
}

async function init() {
  if (!api) throw new Error("Midnight Mode must run inside MosAIc's supported add-on renderer");
  await api.init();
  const settings = await api.settings.get();
  state.selection = createSelection(settings["selection.v1"] ?? []);
  const fetchJson = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
    return response.json();
  };
  state.registry = await loadCatalogRegistry(new URL("./sources.json", import.meta.url).href, fetchJson);
  state.selection = state.selection.filter((id) => state.registry.get(id));
  state.activeId = state.registry.capabilities[0]?.id ?? null;
  state.companions = await api.agents.list();
  await persistSelection();
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => { state.view = button.dataset.view; render(); });
  });
  render();
}

init().catch((error) => {
  app.replaceChildren(element("p", "error", error.message));
  console.error(error);
});
