import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const pagePath = new URL("../app/page.tsx", import.meta.url);
const layoutPath = new URL("../app/layout.tsx", import.meta.url);
const mapPath = new URL("../PHASE-02-MAP.md", import.meta.url);
const phaseFourPath = new URL("../PHASE-04-MAP.md", import.meta.url);
const phaseFivePath = new URL("../PHASE-05-MAP.md", import.meta.url);
const phaseSixPath = new URL("../PHASE-06-MAP.md", import.meta.url);
const phaseThreePath = new URL("../PHASE-03-MAP.md", import.meta.url);
const masterSpecPath = new URL("../INTERHOF-PROTOTYPE-MASTER-SPEC.md", import.meta.url);

test("provides one roadmap and restores missing Phase 01 and 02 entry points", async () => {
  const page = await readFile(pagePath, "utf8");
  const phaseThree = await readFile(phaseThreePath, "utf8");
  const master = await readFile(masterSpecPath, "utf8");
  for (const label of ["Prototype roadmap","Notifications","Team & permissions","Send Offer","Ask a Question","Order Confirmation","Order Workspace","Document Center"]) assert.match(page,new RegExp(label));
  assert.doesNotMatch(page, /t="Global search"/);
  assert.match(page, /Search Item ID, product, grade, supplier or location/);
  assert.match(page, /PHASES 01–06 INTEGRATED/);
  assert.match(phaseThree, /Custom Channels are seller-side distribution controls/);
  assert.match(master, /single index for the currently agreed prototype/);
  assert.match(master, /Phase 07 requires a dedicated specification/);
});

test("documents the revised Phase 02 decisions", async () => {
  const map = await readFile(mapPath, "utf8");
  assert.match(map, /Discover accessible stock → Search or apply structured filters/);
  assert.match(map, /Every physical coil, bundle, sheet lot/);
  assert.match(map, /Custom Channels are strictly seller-side/);
  assert.match(map, /Send Offer.*Ask a Question/);
});

test("implements item-level marketplace and negotiation interactions", async () => {
  const page = await readFile(pagePath, "utf8");
  const map = await readFile(mapPath, "utf8");
  assert.match(page, /Search accessible stock quickly/);
  assert.match(page, /professional filters/);
  assert.match(page, /Columns/);
  assert.match(page, /Export results/);
  assert.match(page, /Only buyer-visible item attributes/);
  assert.match(page, /channels and their names are never shown/);
  assert.match(page, /Review & send inquiry/);
  assert.match(page, /Discuss questions or quantity exceptions — this will not modify the formal offer/);
  assert.match(page, /Subject to unsold/);
  assert.match(page, /if \(item\.bundleId\)/);
  assert.match(page, /normalizeLotLines/);
  assert.match(page, /locked lot\. Its items cannot be removed individually/);
  assert.match(map, /shared Bundle\/Lot ID is atomic/);
  assert.doesNotMatch(page, /placeholder="Try:/);
});

test("implements Phase 04 inquiry and formal negotiation separation", async () => {
  const page = await readFile(pagePath, "utf8");
  const map = await readFile(phaseFourPath, "utf8");
  assert.match(page, /Every selected item is requested in full/);
  assert.match(page, /Proposed price for all selected material \/ MT/);
  assert.match(page, /One unit price applies to the full/);
  assert.doesNotMatch(page, /Requested quantity \(MT\)/);
  assert.match(page, /Payment method/);
  assert.match(page, /Request mill test certificates/);
  assert.match(page, /Cash against documents \(CAD\)/);
  assert.match(page, /Open account · 60 days/);
  assert.match(page, /FORMAL COMMERCIAL RECORD/);
  assert.match(page, /ORDINARY CONVERSATION/);
  assert.match(page, /Export transcript PDF/);
  assert.match(page, /FULL CHANGE HISTORY/);
  assert.match(map, /Chat never changes commercial terms/);
});

test("updates product metadata for the current phase", async () => {
  const layout = await readFile(layoutPath, "utf8");
  assert.match(layout, /Order Workspace/);
});

test("implements Phase 05 Order Confirmation and formal change control", async () => {
  const page = await readFile(pagePath, "utf8");
  const map = await readFile(phaseFivePath, "utf8");
  assert.match(page, /no Order exists until both parties confirm/);
  assert.match(page, /SUPPLIER RECONFIRMATION · SUBJECT TO UNSOLD/);
  assert.match(page, /FINAL AGREED VERSION · READ ONLY/);
  assert.match(page, /Confirm as supplier/);
  assert.match(page, /Confirm as buyer/);
  assert.match(page, /IH-ORD-2026-1042/);
  assert.match(page, /Agreement Snapshot locked/);
  assert.match(page, /Amendment register/);
  assert.match(page, /Original Snapshot unchanged/);
  assert.match(map, /Negotiation acceptance never creates an Order automatically/);
  assert.match(map, /Ordinary conversation cannot change/);
});

test("implements Phase 06 unified Order Workspace", async () => {
  const page = await readFile(pagePath, "utf8");
  const layout = await readFile(layoutPath, "utf8");
  const map = await readFile(phaseSixPath, "utf8");
  assert.match(page, /PHASE 06 · ORDER WORKSPACE/);
  assert.match(page, /ORDER SUMMARY/);
  assert.match(page, /FULL ORDER HISTORY/);
  assert.match(page, /Tasks required from each party/);
  assert.match(page, /ORDER-SPECIFIC COMMUNICATION/);
  assert.match(page, /SHARED ORDER FILES/);
  assert.match(page, /PARTIAL FULFILMENT/);
  assert.match(page, /FORMAL CHANGE CONTROL/);
  assert.match(page, /Open a Claim/);
  for (const status of ["Confirmed","Preparing","Ready for dispatch","In transit","Delivered","Completed","Claim opened","Cancelled"]) assert.match(page,new RegExp(status));
  assert.match(layout, /Order Workspace/);
  assert.match(map, /single operational record/);
});
