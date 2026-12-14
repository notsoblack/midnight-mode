import { createCapabilityRegistry } from "../../core/capability-registry/index.mjs";

/** Load any number of source snapshots through a caller-supplied JSON reader. */
export async function loadCatalogRegistry(sourceIndexUrl, fetchJson) {
  const sources = await fetchJson(sourceIndexUrl);
  if (!Array.isArray(sources)) throw new Error("Source index must be an array");
  const catalogs = await Promise.all(sources.map(async (source) => {
    const url = new URL(source.catalog, sourceIndexUrl).href;
    const catalog = await fetchJson(url);
    if (catalog.source?.id !== source.id) {
      throw new Error(`Source index/catalog ID mismatch: ${source.id}`);
    }
    return catalog;
  }));
  return createCapabilityRegistry(catalogs);
}
