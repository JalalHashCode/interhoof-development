"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  canRespondToOffer,
  createNegotiationsBySeller,
  nextConfirmationState,
  roleForCompany,
  type TradeMode,
  type WorkflowNegotiation,
} from "./commercial-workflow";
type Screen =
  | "login"
  | "workspace"
  | "dashboard"
  | "notifications"
  | "team"
  | "market"
  | "saved"
  | "detail"
  | "stockList"
  | "selectionReview"
  | "negotiations"
  | "negotiate"
  | "sellerLists"
  | "sellerList"
  | "importStock"
  | "distribution"
  | "channels"
  | "orders"
  | "orderConfirmation"
  | "orderWorkspace"
  | "documents"
  | "map";
type OfferLine = {
  id: string;
  quantity: number;
};
type FormalOffer = {
  id: number;
  side: "Buyer" | "Seller";
  version: number;
  status: "Pending" | "Accepted" | "Rejected" | "Superseded";
  lines: OfferLine[];
  price: string;
  incoterm: string;
  destination: string;
  payment: string;
  validUntil: string;
  note: string;
};
type Amendment = {
  id: string;
  requestedBy: "Buyer" | "Seller";
  summary: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  created: string;
};
type Mode = TradeMode;
type Section =
  | "identification"
  | "material"
  | "surface"
  | "quality"
  | "mechanical"
  | "chemical"
  | "logistics"
  | "mill";
type Stock = {
  id: string;
  product: string;
  family: string;
  subFamily: string;
  form: string;
  category: string;
  grade: string;
  standard: string;
  thickness: number;
  width: number;
  length: string;
  weight: number;
  location: string;
  country: string;
  supplier: string;
  mill: string;
  status: string;
  availability: string;
  price: string;
  updated: string;
  dateAdded: string;
  coating: string;
  defect: string;
  packing: string;
  incoterm: string;
  transportMode: string;
  galvanizing: boolean;
  slitCoil: boolean;
  edgeTrim: string;
  bundleId: string;
  fullBundle: boolean;
  images: number;
  attachments: string[];
  notes: string;
  sellerHidden: boolean;
  stockList: string;
  details: Partial<Record<Section, Record<string, string>>>;
};
const companies = [
  {
    name: "Averon Metals GmbH",
    city: "Düsseldorf, Germany",
    role: "Admin",
    access: "Buy & Sell",
    initials: "AM",
  },
  {
    name: "Heliora Trade AG",
    city: "Hamburg, Germany",
    role: "Member",
    access: "Buy & Sell",
    initials: "HT",
  },
  {
    name: "Northgate Demo Workspace",
    city: "Prototype environment",
    role: "Viewer",
    access: "Demo only",
    initials: "ND",
  },
];
const suppliers = [
  "Viremont Steel BV",
  "Kestrel Alloy Trading",
  "Ordanza Metals SRL",
  "Blueforge Materials GmbH",
  "Selwick Tubes Sp. z o.o.",
  "Aurelis Metals SAS",
  "Norvale Stockholding Ltd",
  "Caldora Industrial Metals",
];
const mills = [
  "Westhaven Mill",
  "Arden Peak Works",
  "Valcera Rolling Works",
  "Northbridge Metals Plant",
  "Silvermere Mill",
  "Duncrest Steelworks",
];
const locations = [
  ["Antwerp", "Belgium"],
  ["Duisburg", "Germany"],
  ["Rotterdam", "Netherlands"],
  ["Brescia", "Italy"],
  ["Katowice", "Poland"],
  ["Ghent", "Belgium"],
  ["Genoa", "Italy"],
  ["Ostrava", "Czechia"],
  ["Lyon", "France"],
  ["Bilbao", "Spain"],
  ["Koper", "Slovenia"],
  ["Hamburg", "Germany"],
];
const templates = [
  {
    product: "Hot-dip galvanized coil",
    family: "Carbon steel",
    subFamily: "Coated flat",
    form: "Coil",
    category: "Flat product",
    grade: "DX51D+Z",
    standard: "EN 10346",
    coating: "Z275",
    th: [0.45, 0.5, 0.6, 0.7, 0.8, 1, 1.2],
    width: [900, 1000, 1200, 1250, 1500],
    status: "Prime excess",
    defect: "Coating variation",
  },
  {
    product: "Pre-painted galvanized coil",
    family: "Carbon steel",
    subFamily: "Organic coated",
    form: "Coil",
    category: "Flat product",
    grade: "DX51D+Z100",
    standard: "EN 10169",
    coating: "Z100 / RAL 9002",
    th: [0.4, 0.45, 0.5, 0.6, 0.7],
    width: [1000, 1200, 1250],
    status: "Second choice",
    defect: "Colour variation",
  },
  {
    product: "Cold rolled coil",
    family: "Carbon steel",
    subFamily: "Cold rolled flat",
    form: "Coil",
    category: "Flat product",
    grade: "DC01",
    standard: "EN 10130",
    coating: "Uncoated",
    th: [0.6, 0.7, 0.8, 1, 1.2, 1.5],
    width: [1000, 1100, 1250, 1500],
    status: "Overstock",
    defect: "Storage marks",
  },
  {
    product: "Hot rolled pickled coil",
    family: "Carbon steel",
    subFamily: "Hot rolled flat",
    form: "Coil",
    category: "Flat product",
    grade: "S235JR",
    standard: "EN 10025-2",
    coating: "Pickled & oiled",
    th: [2, 2.5, 3, 4, 5],
    width: [1000, 1250, 1500],
    status: "Overrolling",
    defect: "Telescopicity",
  },
  {
    product: "Stainless sheet package",
    family: "Stainless steel",
    subFamily: "Cold rolled sheet",
    form: "Sheet",
    category: "Flat product",
    grade: "304 / 2B",
    standard: "EN 10088-2",
    coating: "2B finish",
    th: [0.8, 1, 1.5, 2, 3],
    width: [1000, 1250, 1500],
    status: "Cancelled order",
    defect: "Surface scratches",
  },
  {
    product: "Stainless coil",
    family: "Stainless steel",
    subFamily: "Cold rolled coil",
    form: "Coil",
    category: "Flat product",
    grade: "316L / 2B",
    standard: "EN 10088-2",
    coating: "2B finish",
    th: [1, 1.5, 2, 2.5],
    width: [1000, 1250, 1500],
    status: "Second choice",
    defect: "Roll marks",
  },
  {
    product: "Aluminium coil",
    family: "Non-ferrous",
    subFamily: "Aluminium flat",
    form: "Coil",
    category: "Flat product",
    grade: "EN AW-1050",
    standard: "EN 485",
    coating: "Mill finish",
    th: [0.6, 0.8, 0.9, 1, 1.2, 1.5],
    width: [1000, 1250, 1500],
    status: "Prime excess",
    defect: "Unknown",
  },
  {
    product: "Welded tube bundle",
    family: "Carbon steel",
    subFamily: "Hollow section",
    form: "Tube",
    category: "Pipes & tubes",
    grade: "S235JRH",
    standard: "EN 10219",
    coating: "Black",
    th: [2, 2.5, 3, 4],
    width: [40, 60, 80, 100, 120],
    status: "Overstock",
    defect: "Packing damage",
  },
  {
    product: "Structural beam bundle",
    family: "Carbon steel",
    subFamily: "Sections",
    form: "Long product",
    category: "Long product",
    grade: "S355JR",
    standard: "EN 10025-2",
    coating: "Uncoated",
    th: [0],
    width: [160, 180, 200, 240, 300],
    status: "Cancelled order",
    defect: "Light rust",
  },
  {
    product: "Copper strip coil",
    family: "Non-ferrous",
    subFamily: "Copper strip",
    form: "Strip",
    category: "Flat product",
    grade: "Cu-ETP",
    standard: "EN 13599",
    coating: "Bare",
    th: [0.4, 0.5, 0.6, 0.8, 1],
    width: [150, 200, 250, 300, 400],
    status: "Prime excess",
    defect: "Edge damage",
  },
];
function makeStock(): Stock[] {
  return Array.from({ length: 96 }, (_, i) => {
    const bundleGroup =
      i % 13 === 0 || i % 13 === 1 || i % 13 === 2
        ? Math.floor(i / 13) + 410
        : 0;
    const bundleId = bundleGroup ? `LOT-${bundleGroup}` : "";
    const fullBundle = Boolean(bundleId);
    // A mandatory lot is one commercial object: one seller, site, stock list and set of terms.
    const commercialIndex = bundleId ? Math.floor(i / 13) * 13 : i;
    const t = templates[i % templates.length],
      loc = locations[(commercialIndex * 5) % locations.length],
      supplier = suppliers[(commercialIndex * 3) % suppliers.length];
    const thickness = t.th[(i * 2) % t.th.length],
      width = t.width[(i * 3 + 1) % t.width.length],
      weight = +(2.4 + ((i * 37) % 224) / 10).toFixed(1);
    const length =
      t.form === "Coil" || t.form === "Strip"
        ? "Coil"
        : t.form === "Sheet"
          ? `${[2000, 2500, 3000, 6000][i % 4]} mm`
          : `${[6000, 12000][i % 2]} mm`;
    const mill = mills[(commercialIndex * 2) % mills.length],
      defect = i % 7 === 0 ? "Unknown" : t.defect;
    const details: Stock["details"] = {
      identification: {
        "Metal unit":
          t.form === "Coil"
            ? `Coil ${String(80000 + i)}`
            : `Package ${String(6100 + i)}`,
        Category: t.category,
        "Product family": t.family,
        "Sub family": t.subFamily,
        "Supplier order number": `SO-${2026}${String(3200 + i)}`,
        "Customer order number": i % 4 === 0 ? `CO-${8800 + i}` : "",
        "Bid ID": i % 9 === 0 ? `BID-${720 + i}` : "",
        "Auction name": i % 9 === 0 ? "Summer surplus release" : "",
        "Auction status":
          i % 9 === 0 ? (i % 18 === 0 ? "Open" : "Award pending") : "",
        "Auction start date": i % 9 === 0 ? "16 Jul 2026" : "",
        "Auction end date": i % 9 === 0 ? "24 Jul 2026" : "",
        Market: i % 3 === 0 ? "EU export" : "European domestic",
        "Order item status": "Available",
        "Detailed batch status":
          i % 5 === 0 ? "Awaiting seller reconfirmation" : "Released for sale",
      },
      material: {
        "Non-prime steelgrade standard": t.standard,
        "Commercial steelgrade": t.grade,
        Weight: `${weight.toFixed(1)} MT`,
        Thickness: thickness ? `${thickness.toFixed(2)} mm` : "Not applicable",
        "Width / OD": `${width} mm`,
        Length: length,
        Bore:
          t.form === "Tube"
            ? `${Math.max(10, width - 2 * thickness).toFixed(1)} mm`
            : "",
        "Internal diameter": t.form === "Coil" ? "508 mm" : "",
        "External diameter":
          t.form === "Coil" ? `${1250 + (i % 5) * 90} mm` : "",
        "# Units in stack": t.form === "Sheet" ? String(1 + (i % 4)) : "",
        "# Sheets per package": t.form === "Sheet" ? String(120 + i * 3) : "",
        "Slit coil": i % 6 === 0 ? "Yes" : "No",
        "Edge trim": i % 4 === 0 ? "Mill edge" : "Trimmed",
        "Axis orientation":
          t.form === "Coil" ? (i % 2 ? "Eye to sky" : "Eye horizontal") : "",
      },
      surface: {
        Coating: t.coating,
        "Coating sides": t.coating === "Uncoated" ? "None" : "Both sides",
        "Coating thickness side 1": t.coating.includes("Z") ? "140 g/m²" : "",
        "Coating thickness side 2": t.coating.includes("Z") ? "135 g/m²" : "",
        "Organic coating side 1": t.product.includes("painted") ? "Top" : "",
        "Primer thickness side 1": t.product.includes("painted") ? "5 μm" : "",
        "Finish thickness side 1": t.product.includes("painted") ? "20 μm" : "",
        "Colour top side": t.product.includes("painted")
          ? ["RAL 9002", "RAL 3009", "RAL 7016"][i % 3]
          : "",
        "Colour bottom side": t.product.includes("painted") ? "Light grey" : "",
        Varnish: i % 8 === 0 ? "Protective varnish" : "",
        Spangle: t.product.includes("galvanized") ? "Regular" : "",
        Roughness: i % 3 === 0 ? "0.8–1.4 μm" : "",
        "Pattern type": i % 10 === 0 ? "Stucco" : "",
        "Pattern type position": i % 10 === 0 ? "Top side" : "",
        "Nominal gloss top side": t.product.includes("painted")
          ? `${25 + (i % 10)} GU`
          : "",
        "Chemical treatment": i % 5 === 0 ? "Passivated" : "",
        "Chemical treatment quantity": i % 5 === 0 ? "35 mg/m²" : "",
        "Oil reference": i % 3 === 0 ? "PROT-OL 42" : "",
        "Oil quantity": i % 3 === 0 ? "1.2 g/m²" : "",
        "Kind of oil": i % 3 === 0 ? "Protective" : "",
        "Side containing marking": i % 4 === 0 ? "Top side" : "",
      },
      quality: {
        "Main defect": defect,
        "Defect description 1":
          defect === "Unknown"
            ? "Exact downgrade reason not disclosed by source."
            : `${defect} reported on a portion of the material.`,
        "Defect description 2":
          i % 3 === 0 ? "Extent not quantified; sold as-is." : "",
        "Quality family":
          i % 5 === 0 ? "Commercial quality" : "Secondary / surplus",
        "Suitable for galvanizing":
          t.product.includes("Cold rolled") && i % 2 === 0
            ? "Yes"
            : "Not declared",
        "Welds before rolling": t.form === "Coil" ? String(i % 2) : "",
        "Welds after rolling": t.form === "Coil" ? "0" : "",
        "Transport condition":
          i % 4 === 0 ? "Minor packing wear" : "Dry and covered",
      },
      mechanical: {
        "Min yield strength":
          t.family === "Carbon steel" ? `${220 + (i % 5) * 20} MPa` : "",
        "Max yield strength":
          t.family === "Carbon steel" ? `${360 + (i % 5) * 20} MPa` : "",
        "Min ultimate tensile strength":
          t.family === "Carbon steel" ? `${320 + (i % 5) * 20} MPa` : "",
        "Max ultimate tensile strength":
          t.family === "Carbon steel" ? `${510 + (i % 5) * 20} MPa` : "",
        "Min elongation": t.family === "Carbon steel" ? `${18 + (i % 7)}%` : "",
        "Max elongation": t.family === "Carbon steel" ? `${30 + (i % 5)}%` : "",
      },
      chemical: {
        Aluminum: i % 2 ? "0.036%" : "",
        Carbon: t.family === "Carbon steel" ? "0.082%" : "",
        Chromium: t.family === "Stainless steel" ? "18.20%" : "0.031%",
        Copper: "0.022%",
        Manganese: t.family === "Carbon steel" ? "0.74%" : "1.12%",
        Molybdenum: t.grade.includes("316") ? "2.12%" : "",
        Nickel: t.family === "Stainless steel" ? "8.14%" : "",
        Niobium: i % 6 === 0 ? "0.018%" : "",
        Nitrogen: "0.006%",
        Phosphorus: "0.014%",
        Silicon: "0.021%",
        Sulfur: "0.007%",
        Titanium: i % 8 === 0 ? "0.011%" : "",
        Vanadium: i % 7 === 0 ? "0.015%" : "",
      },
      logistics: {
        "Delivery address": `${loc[0]} bonded warehouse`,
        Location: loc[0],
        Country: loc[1],
        Incoterm: commercialIndex % 3 === 0 ? "FCA" : "EXW",
        "Incoterm 2":
          commercialIndex % 10 === 0 ? "FOB available on request" : "",
        "Transport mode": commercialIndex % 4 === 0 ? "Sea / road" : "Road",
        "Transport cost":
          commercialIndex % 6 === 0
            ? `${35 + (commercialIndex % 15)} €/ton`
            : "",
        "Packing code": `PK-${100 + (commercialIndex % 9)}`,
        Packing:
          t.form === "Coil"
            ? "Mill packing, steel bands"
            : t.form === "Sheet"
              ? "Steel pallet"
              : "Bundled and strapped",
        "FCA sales only": commercialIndex % 8 === 0 ? "Yes" : "No",
      },
      mill: {
        Mill: mill,
        "Mill contact name": i % 4 === 0 ? "Elena Marin" : "",
        "Mill contact email":
          i % 4 === 0 ? "elena.marin@westhaven-example.invalid" : "",
      },
    };
    return {
      id: `IH-${79000 - i}`,
      product: t.product,
      family: t.family,
      subFamily: t.subFamily,
      form: t.form,
      category: t.category,
      grade: t.grade,
      standard: t.standard,
      thickness,
      width,
      length,
      weight,
      location: loc[0],
      country: loc[1],
      supplier,
      mill,
      status: i % 11 === 0 ? "Mixed lot" : t.status,
      availability: "Subject to unsold",
      price:
        commercialIndex % 3 === 0
          ? "On request"
          : `€${510 + (commercialIndex % 17) * 23} / MT`,
      updated:
        i < 8
          ? `${12 + i * 7} min ago`
          : i < 32
            ? "Today"
            : i < 64
              ? "Yesterday"
              : `${2 + (i % 5)} days ago`,
      dateAdded: `2026-07-${String(21 - (i % 12)).padStart(2, "0")}`,
      coating: t.coating,
      defect,
      packing: details.logistics?.Packing || "Standard packing",
      incoterm: details.logistics?.Incoterm || "EXW",
      transportMode: details.logistics?.["Transport mode"] || "Road",
      galvanizing: details.quality?.["Suitable for galvanizing"] === "Yes",
      slitCoil: details.material?.["Slit coil"] === "Yes",
      edgeTrim: details.material?.["Edge trim"] || "",
      bundleId,
      fullBundle,
      images: i % 6,
      attachments:
        i % 4 === 0
          ? ["MTC", "Packing list", "Photos"]
          : i % 4 === 1
            ? ["Packing list"]
            : ["MTC", "Packing list"],
      notes: details.quality?.["Defect description 1"] || "Sold as-is.",
      sellerHidden: commercialIndex % 4 === 0,
      stockList: `${supplier.split(" ")[0]} surplus · July`,
      details,
    };
  });
}
const stock = makeStock();
function normalizeLotLines(next: OfferLine[]) {
  const normalized = [...next],
    ids = new Set(next.map((x) => x.id)),
    lots = new Set(
      next
        .map((x) => stock.find((s) => s.id === x.id)?.bundleId)
        .filter(Boolean),
    );
  for (const lot of lots)
    for (const item of stock.filter((x) => x.bundleId === lot))
      if (!ids.has(item.id)) {
        normalized.push({ id: item.id, quantity: item.weight });
        ids.add(item.id);
      }
  return normalized;
}
function lotItems(item: Stock) {
  return item.bundleId
    ? stock.filter((x) => x.bundleId === item.bundleId)
    : [item];
}
function lotWeight(item: Stock) {
  return lotItems(item).reduce((sum, x) => sum + x.weight, 0);
}
function toggleCommercialSelection(current: string[], id: string) {
  const item = stock.find((x) => x.id === id);
  if (!item) return current;
  const ids = lotItems(item).map((x) => x.id),
    all = ids.every((x) => current.includes(x));
  return all
    ? current.filter((x) => !ids.includes(x))
    : Array.from(new Set([...current, ...ids]));
}
const columns: {
  key: keyof Stock;
  label: string;
}[] = [
  { key: "id", label: "Item" },
  { key: "bundleId", label: "Bundle / Lot" },
  { key: "product", label: "Product" },
  { key: "grade", label: "Grade" },
  { key: "thickness", label: "Thick. mm" },
  { key: "width", label: "Width / OD" },
  { key: "weight", label: "Weight MT" },
  { key: "location", label: "Location" },
  { key: "supplier", label: "Supplier" },
  { key: "status", label: "Status" },
  { key: "defect", label: "Defect" },
  { key: "price", label: "Price" },
  { key: "updated", label: "Updated" },
];
const defaultColumns = (columns.map((x) => x.key) as string[]).slice(0, 11);
const savedViews = [
  [
    "HDG 0.5–1.0 mm in Benelux",
    "Coated flat steel currently accessible in Belgium and Netherlands",
    "HDG · 0.50–1.00 mm · Benelux",
    "18",
    "12 min ago",
  ],
  [
    "PPGI full-width coils",
    "Full-width pre-painted coils with colour and coating details",
    "PPGI · Coil · Width ≥ 1,000 mm",
    "11",
    "Today",
  ],
  [
    "CRC suitable for galvanizing",
    "Cold rolled input identified as suitable for subsequent galvanizing",
    "CRC · Suitable for galvanizing",
    "7",
    "Today",
  ],
  [
    "Full bundles only",
    "Lots whose seller requires all linked items to be negotiated together",
    "Full bundle only",
    "15",
    "34 min ago",
  ],
  [
    "Items under 10 tons",
    "Smaller individual pieces and packages suitable for mixed purchasing",
    "Weight < 10 MT",
    "31",
    "Yesterday",
  ],
  [
    "Recently added stock",
    "Accessible items added during the last seven days",
    "Date added · Last 7 days",
    "64",
    "5 min ago",
  ],
  [
    "Syria export candidates",
    "Commercially relevant dimensions, packing and export terms",
    "Carbon steel · Export · FCA/EXW",
    "22",
    "1 h ago",
  ],
  [
    "My shortlisted items",
    "Items manually shortlisted for commercial review",
    "Shortlisted by me",
    "9",
    "Yesterday",
  ],
];
type NegotiationRecord = WorkflowNegotiation;
const negotiationRecords: NegotiationRecord[] = [
  {
    ref: "IH-NG-1042",
    buyer: "Averon Metals GmbH",
    seller: "Viremont Steel BV",
    ids: ["IH-79000", "IH-78999"],
    status: "Agreement reached · Order not created",
    awaiting: "Seller",
    activity: "8 min ago",
    version: 2,
    orderRef: "IH-ORD-2026-1042",
    orderStage: "Confirmation",
  },
  {
    ref: "IH-NG-1051",
    buyer: "Averon Metals GmbH",
    seller: "Kestrel Alloy Trading",
    ids: ["IH-78994", "IH-78993", "IH-78992"],
    status: "Counteroffer received",
    awaiting: "Buyer",
    activity: "42 min ago",
    version: 3,
  },
  {
    ref: "IH-NG-1038",
    buyer: "Heliora Trade AG",
    seller: "Averon Metals GmbH",
    ids: ["IH-78987", "IH-78986"],
    status: "Order confirmed",
    awaiting: "Nobody",
    activity: "Today · 09:16",
    version: 4,
    orderRef: "IH-ORD-2026-1038",
    orderStage: "Order",
  },
  {
    ref: "IH-NG-1029",
    buyer: "Northstar Components BV",
    seller: "Averon Metals GmbH",
    ids: ["IH-78979"],
    status: "Question open",
    awaiting: "Seller",
    activity: "Yesterday",
    version: 0,
  },
];
export default function Home() {
  const [screen, setScreen] = useState<Screen>("login"),
    [mode, setMode] = useState<Mode>("buyer"),
    [company, setCompany] = useState(companies[0]);
  const [active, setActive] = useState(stock[0]),
    [selected, setSelected] = useState<string[]>([]),
    [reviewSelection, setReviewSelection] = useState<string[]>([]),
    [activeNegotiation, setActiveNegotiation] = useState("IH-NG-1042"),
    [toast, setToast] = useState(""),
    [accountOpen, setAccountOpen] = useState(false);
  const [records, setRecords] =
    useState<NegotiationRecord[]>(negotiationRecords);
  const nextNegotiationSequence = useRef(1060);
  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2300);
  };
  const viewer = company.role === "Viewer",
    demo = company.access === "Demo only",
    canTrade = !viewer && !demo,
    canManage = company.role === "Admin" && !demo;
  useEffect(() => {
    document.body.dataset.tradeMode = mode;
  }, [mode]);
  useEffect(() => {
    if (screen !== "orders" && screen !== "negotiations") return;
    fetch("/api/commercial-records")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ records: stored }) =>
        setRecords((current) => {
          const fromStorage = stored.map(
            (row: {
              ref: string;
              buyer: string;
              seller: string;
              payload: {
                lines?: OfferLine[];
                status?: string;
                offers?: FormalOffer[];
                orderRef?: string;
                snapshot?: FormalOffer | null;
                confirmationOpen?: boolean;
                buyerConfirmed?: boolean;
                sellerConfirmed?: boolean;
              };
              updatedAt?: string;
            }) =>
              ({
                ref: row.ref,
                buyer: row.buyer,
                seller: row.seller,
                ids: row.payload.lines?.map((line) => line.id) || [],
                status: row.payload.status || "Draft inquiry",
                awaiting: row.payload.buyerConfirmed
                  ? "Nobody"
                  : row.payload.sellerConfirmed
                    ? "Buyer"
                    : "Seller",
                activity: "Saved",
                version: row.payload.offers?.length || 0,
                orderRef: row.payload.orderRef,
                orderStage:
                  row.payload.orderRef && row.payload.snapshot
                    ? "Order"
                    : row.payload.confirmationOpen
                      ? "Confirmation"
                      : undefined,
              }) as NegotiationRecord,
          );
          const merged = [...current];
          for (const record of fromStorage) {
            const index = merged.findIndex((item) => item.ref === record.ref);
            if (index >= 0)
              merged[index] = {
                ...merged[index],
                ...record,
                ids: record.ids.length ? record.ids : merged[index].ids,
                orderRef: record.orderRef || merged[index].orderRef,
                orderStage: record.orderStage || merged[index].orderStage,
              };
            else merged.push(record);
          }
          return merged;
        }),
      )
      .catch(() => {});
  }, [screen]);
  useEffect(() => {
    if (demo)
      flash(
        "Demo workspace · exploration only; commercial actions are disabled",
      );
    else if (viewer) flash("Viewer access · read only");
  }, [company.name]);
  useEffect(() => {
    const guard = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        canTrade ||
        !target.closest(
          '.stock-table input[type="checkbox"], .selection-bar, .buy-card .primary, .intent-cards button, .manage-toolbar button, .seller-stock-table select, .party-confirmations button, .create-order-bar button',
        )
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      flash(
        demo
          ? "Demo only · no real commercial action is permitted"
          : "Viewer role · read-only access",
      );
    };
    document.addEventListener("click", guard, true);
    return () => document.removeEventListener("click", guard, true);
  }, [canTrade, demo]);
  useEffect(() => {
    const guard = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (canManage || !target.closest(".team-list button, .role-cards button"))
        return;
      event.preventDefault();
      event.stopPropagation();
      flash("Admin permission required");
    };
    document.addEventListener("click", guard, true);
    return () => document.removeEventListener("click", guard, true);
  }, [canManage]);
  const selectItem = (id: string) => {
    const item = stock.find((x) => x.id === id)!;
    setSelected((current) => {
      if (item.bundleId) {
        const lotIds = stock
            .filter((x) => x.bundleId === item.bundleId)
            .map((x) => x.id),
          allSelected = lotIds.every((x) => current.includes(x));
        flash(
          `${item.bundleId} ${allSelected ? "removed" : "selected"} as one locked lot (${lotIds.length} items)`,
        );
        return allSelected
          ? current.filter((x) => !lotIds.includes(x))
          : Array.from(new Set([...current, ...lotIds]));
      }
      return current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
    });
  };
  const registerNegotiations = (ids: string[], focusIds = ids) => {
    const highestExisting = records.reduce(
      (highest, record) =>
        Math.max(highest, Number(record.ref.split("-").pop()) || 0),
      1059,
    );
    const firstSequence = Math.max(
      nextNegotiationSequence.current,
      highestExisting + 1,
    );
    const created = createNegotiationsBySeller(
      ids,
      stock,
      company.name,
      firstSequence,
    );
    nextNegotiationSequence.current = firstSequence + created.length;
    setRecords((current) => [
      ...current,
      ...created.filter(
        (record) => !current.some((item) => item.ref === record.ref),
      ),
    ]);
    const focusSupplier = stock.find((item) =>
      focusIds.includes(item.id),
    )?.supplier;
    const focused =
      created.find((record) => record.seller === focusSupplier) || created[0];
    if (focused) {
      setSelected(focused.ids);
      setActiveNegotiation(focused.ref);
      setScreen("negotiate");
      flash(
        created.length > 1
          ? `${created.length} separate negotiations created and saved`
          : `${focused.ref} created and saved`,
      );
    }
  };
  const goFromStock = (target: Screen) => {
    if (target === "selectionReview") {
      setReviewSelection(selected);
      setScreen(target);
      return;
    }
    if (target === "negotiate") {
      registerNegotiations(selected);
      return;
    }
    setScreen(target);
  };
  if (screen === "login") return <Login next={() => setScreen("workspace")} />;
  if (screen === "workspace")
    return (
      <Workspace
        company={company}
        setCompany={setCompany}
        next={() => setScreen("dashboard")}
      />
    );
  const titles: Record<Screen, string> = {
    login: "Sign in",
    workspace: "Choose workspace",
    dashboard: "Overview",
    notifications: "Notifications",
    team: "Team & permissions",
    market: "Discover stock",
    saved: "Saved views",
    detail: "Item details",
    stockList: "Supplier stock",
    selectionReview: "Review by seller",
    negotiations: "Negotiations",
    negotiate: activeNegotiation,
    sellerLists: "My stock",
    sellerList: "Manage stock",
    importStock: "Import stock",
    distribution: "Distribution",
    channels: "Sales channels",
    orders: "Orders",
    orderConfirmation: "Order Confirmation",
    orderWorkspace: "Order Workspace",
    documents: "Document Center",
    map: "Prototype roadmap",
  };
  return (
    <div className="shell">
      {toast && <div className="toast">✓ {toast}</div>}
      <aside className="sidebar">
        <button className="brand" onClick={() => setScreen("dashboard")}>
          <span>IH</span>
          <div>
            InterHof<small>SECONDARY METALS</small>
          </div>
        </button>
        <button className="company" onClick={() => setScreen("workspace")}>
          <b>{company.initials}</b>
          <span>
            {company.name}
            <small>Buyer & seller · {company.role}</small>
          </span>
          <i>⌄</i>
        </button>
        <nav>
          <Nav
            a={screen === "dashboard"}
            i="⌂"
            t="Overview"
            on={() => setScreen("dashboard")}
          />
          <label>MARKETPLACE</label>
          <Nav
            a={["market", "detail", "stockList", "selectionReview"].includes(
              screen,
            )}
            i="▦"
            t="Discover stock"
            on={() => setScreen("market")}
          />
          <Nav
            a={screen === "saved"}
            i="☆"
            t="Saved views"
            badge="8"
            on={() => setScreen("saved")}
          />
          <Nav
            a={
              ["negotiations", "negotiate"].includes(screen) && mode === "buyer"
            }
            i="▤"
            t="My negotiations"
            badge="2"
            on={() => {
              setMode("buyer");
              setScreen("negotiations");
            }}
          />
          <label>MY COMPANY</label>
          <Nav
            a={["sellerLists", "sellerList", "importStock"].includes(screen)}
            i="▥"
            t="My stock"
            badge="96"
            on={() => {
              setMode("seller");
              setScreen("sellerLists");
            }}
          />
          <Nav
            a={["distribution", "channels"].includes(screen)}
            i="◉"
            t="Sales channels"
            badge="4"
            on={() => {
              setMode("seller");
              setScreen("channels");
            }}
          />
          <Nav
            a={
              ["negotiations", "negotiate"].includes(screen) &&
              mode === "seller"
            }
            i="⇄"
            t="Negotiations"
            badge="2"
            on={() => {
              setMode("seller");
              setScreen("negotiations");
            }}
          />
          <Nav
            a={["orders", "orderConfirmation", "orderWorkspace"].includes(
              screen,
            )}
            i="□"
            t="Orders"
            badge="2"
            on={() => setScreen("orders")}
          />
          <Nav
            a={screen === "documents"}
            i="▱"
            t="Documents"
            on={() => setScreen("documents")}
          />
          <Nav
            a={screen === "team"}
            i="♙"
            t="Team & permissions"
            on={() => setScreen("team")}
          />
          <label>REVIEW</label>
          <Nav
            a={screen === "map"}
            i="◇"
            t="Prototype roadmap"
            on={() => setScreen("map")}
          />
        </nav>
        <div className="phase">
          PHASES 01–06 <b>Integrated prototype</b>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="crumb">
            <span>{company.name}</span>
            <i>/</i>
            <b>{titles[screen]}</b>
          </div>
          <div className="top-actions">
            <button
              className={`mode ${mode}`}
              onClick={() => {
                const next = mode === "buyer" ? "seller" : "buyer";
                setMode(next);
                if (screen === "negotiate") return;
                if (next === "seller") setScreen("sellerLists");
                else setScreen("market");
              }}
            >
              <small>{mode === "buyer" ? "BUY" : "SELL"}</small>
              {mode === "buyer" ? "Buyer mode" : "Seller mode"} ⌄
            </button>
            <button className="bell" onClick={() => setScreen("notifications")}>
              ♢<em>3</em>
            </button>
            <div className="account-wrap">
              <button
                className="user"
                onClick={() => setAccountOpen(!accountOpen)}
              >
                NB
              </button>
              {accountOpen && (
                <div className="account-menu">
                  <b>Nadher Barham</b>
                  <small>
                    {company.name} · {company.role}
                  </small>
                  <button
                    onClick={() => {
                      setAccountOpen(false);
                      setScreen("team");
                    }}
                  >
                    Team & permissions
                  </button>
                  <button
                    onClick={() => {
                      setAccountOpen(false);
                      setScreen("workspace");
                    }}
                  >
                    Switch workspace
                  </button>
                  <button
                    onClick={() =>
                      flash(
                        "Profile settings are outside the current prototype scope",
                      )
                    }
                  >
                    Profile settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        {screen === "dashboard" && <Dashboard go={setScreen} mode={mode} />}{" "}
        {screen === "notifications" && <Notifications go={setScreen} />}{" "}
        {screen === "team" && <Team flash={flash} />}{" "}
        {screen === "market" && (
          <Marketplace
            selected={selected}
            toggle={selectItem}
            open={(x) => {
              setActive(x);
              setScreen("detail");
            }}
            list={(x) => {
              setActive(x);
              setScreen("stockList");
            }}
            go={goFromStock}
            flash={flash}
          />
        )}{" "}
        {screen === "saved" && (
          <SavedViews open={() => setScreen("market")} flash={flash} />
        )}{" "}
        {screen === "detail" && (
          <Detail
            item={active}
            selected={selected}
            toggle={selectItem}
            back={() => setScreen("market")}
            list={() => setScreen("stockList")}
            negotiate={() =>
              registerNegotiations(
                toggleCommercialSelection(selected, active.id),
              )
            }
          />
        )}{" "}
        {screen === "stockList" && (
          <SupplierList
            item={active}
            selected={selected}
            toggle={selectItem}
            open={(x) => {
              setActive(x);
              setScreen("detail");
            }}
            go={goFromStock}
            flash={flash}
          />
        )}{" "}
        {screen === "selectionReview" && (
          <MultiSellerReview
            ids={reviewSelection}
            back={() => setScreen("market")}
            start={(groupIds) =>
              registerNegotiations(reviewSelection, groupIds)
            }
          />
        )}{" "}
        {screen === "negotiations" && (
          <NegotiationsIndex
            records={records}
            companyName={company.name}
            mode={mode}
            open={(record) => {
              setActiveNegotiation(record.ref);
              setScreen("negotiate");
            }}
          />
        )}{" "}
        {records.map((record) => (
          <div
            className={
              screen === "negotiate" && activeNegotiation === record.ref
                ? "persistent-route active"
                : "persistent-route"
            }
            key={record.ref}
          >
            <Negotiate
              mode={mode}
              ids={record.ids}
              record={record}
              remove={selectItem}
              go={setScreen}
              flash={flash}
            />
          </div>
        ))}{" "}
        {screen === "sellerLists" && (
          <SellerLists go={setScreen} flash={flash} />
        )}{" "}
        {screen === "sellerList" && <SellerList go={setScreen} flash={flash} />}{" "}
        {screen === "importStock" && (
          <ImportStock go={setScreen} flash={flash} />
        )}{" "}
        {screen === "distribution" && (
          <Distribution go={setScreen} flash={flash} />
        )}{" "}
        {screen === "channels" && <Channels go={setScreen} flash={flash} />}{" "}
        {screen === "orders" && (
          <Orders
            records={records}
            open={(record) => {
              setActiveNegotiation(record.ref);
              setScreen("negotiate");
            }}
          />
        )}{" "}
        {screen === "documents" && <DocumentCenter flash={flash} />}{" "}
        {screen === "map" && <Map go={setScreen} />}
      </main>
    </div>
  );
}
function Login({ next }: { next: () => void }) {
  const [email, setEmail] = useState("nadher@averon-metals.example"),
    [password, setPassword] = useState("prototype"),
    [error, setError] = useState("");
  return (
    <div className="auth">
      <section>
        <div className="auth-brand">
          <b>IH</b> InterHof
        </div>
        <div>
          <small>SECONDARY METALS, STRUCTURED</small>
          <h1>One workspace for materials outside the standard market.</h1>
          <p>
            Discover individual items, compare them and start a private
            negotiation.
          </p>
        </div>
        <footer>Interactive prototype · Phases 01–06</footer>
      </section>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!email.trim() || !password) {
            setError("Enter both your work email and password.");
            return;
          }
          setError("");
          next();
        }}
      >
        <small>WELCOME BACK</small>
        <h2>Sign in to your workspace</h2>
        <p>Use the prototype credentials already filled in.</p>
        {error && <div className="auth-error">{error}</div>}
        <label>
          Work email
          <input value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button className="primary">
          Continue <span>→</span>
        </button>
        <em>🔒 Private prototype environment</em>
      </form>
    </div>
  );
}
function Workspace({
  company,
  setCompany,
  next,
}: {
  company: (typeof companies)[0];
  setCompany: (x: (typeof companies)[0]) => void;
  next: () => void;
}) {
  return (
    <div className="workspace">
      <header>
        <b>
          <i>IH</i> InterHof
        </b>
        <button>NB</button>
      </header>
      <main>
        <small>CHOOSE YOUR CONTEXT</small>
        <h1>Choose your company workspace</h1>
        <p>
          Select the company workspace you want to open. Your role and access
          level may differ between workspaces.
        </p>
        {companies.map((c) => (
          <button
            className={c.name === company.name ? "active" : ""}
            key={c.name}
            onClick={() => setCompany(c)}
          >
            <b>{c.initials}</b>
            <span>
              <strong>{c.name}</strong>
              <small>{c.city}</small>
              <em>
                Your role: {c.role}
                <br />
                Access: {c.access}
              </em>
            </span>
            <i>{c.name === company.name ? "✓" : "→"}</i>
          </button>
        ))}
        <button className="primary open" onClick={next}>
          Open workspace <span>→</span>
        </button>
      </main>
    </div>
  );
}
function Nav({
  a,
  i,
  t,
  badge,
  on,
}: {
  a?: boolean;
  i: string;
  t: string;
  badge?: string;
  on: () => void;
}) {
  return (
    <button className={`nav ${a ? "active" : ""}`} onClick={on}>
      <span>{i}</span>
      <b>{t}</b>
      {badge && <em>{badge}</em>}
    </button>
  );
}
function Dashboard({ go, mode }: { go: (s: Screen) => void; mode: Mode }) {
  const seller = mode === "seller";
  return (
    <div className="page">
      <div className="intro">
        <div>
          <small>{seller ? "SELLER WORKSPACE" : "BUYER WORKSPACE"}</small>
          <h1>Good morning, Nadher.</h1>
          <p>
            {seller
              ? "Manage stock exposure, buyer access and incoming negotiations."
              : "Review new stock, saved views and negotiations requiring attention."}
          </p>
        </div>
        <button className="outline" onClick={() => go("map")}>
          ◇ Review prototype roadmap
        </button>
      </div>
      <div className="metrics">
        {seller ? (
          <>
            <div>
              <small>ACTIVE STOCK</small>
              <b>96</b>
              <p>Across 4 sales channels</p>
            </div>
            <div>
              <small>INCOMING NEGOTIATIONS</small>
              <b>7</b>
              <p>2 awaiting availability check</p>
            </div>
            <div>
              <small>LISTS EXPIRING</small>
              <b>3</b>
              <p>Within the next 7 days</p>
            </div>
            <div>
              <small>OPEN ORDERS</small>
              <b>5</b>
              <p>1 preparing for dispatch</p>
            </div>
          </>
        ) : (
          <>
            <div>
              <small>OPEN NEGOTIATIONS</small>
              <b>12</b>
              <p>3 awaiting reply</p>
            </div>
            <div>
              <small>NEW STOCK ITEMS</small>
              <b>96</b>
              <p>Across 8 suppliers</p>
            </div>
            <div>
              <small>SAVED VIEWS</small>
              <b>8</b>
              <p>4 new matches</p>
            </div>
            <div>
              <small>FULL BUNDLES</small>
              <b>15</b>
              <p>Selection rules enforced</p>
            </div>
          </>
        )}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-title">
            <small>PRIORITY QUEUE</small>
            <h2>Needs your attention</h2>
          </div>
          <button
            className="activity"
            onClick={() => go(seller ? "sellerLists" : "market")}
          >
            <b>⌁</b>
            <span>
              <strong>
                {seller
                  ? "Three stock lists expire soon"
                  : "New accessible stock"}
              </strong>
              <small>
                {seller
                  ? "Review validity and publish updates"
                  : "96 individual items · 8 fictional suppliers"}
              </small>
            </span>
            <i>→</i>
          </button>
          <button
            className="activity"
            onClick={() => go(seller ? "channels" : "saved")}
          >
            <b>☆</b>
            <span>
              <strong>
                {seller
                  ? "Review channel exposure"
                  : "Saved view has new matches"}
              </strong>
              <small>
                {seller
                  ? "4 active channels · 30 permitted companies"
                  : "HDG 0.5–1.0 mm in Benelux · 4 new items"}
              </small>
            </span>
            <i>→</i>
          </button>
        </section>
        <section className="panel quick">
          <div className="panel-title">
            <small>QUICK START</small>
            <h2>
              {seller ? "Manage company stock" : "Find your next opportunity"}
            </h2>
          </div>
          <button onClick={() => go(seller ? "importStock" : "market")}>
            <b>▦</b>
            <span>
              <strong>{seller ? "Import stock" : "Discover stock"}</strong>
              <small>
                {seller
                  ? "Upload Excel or CSV"
                  : "Filter 96 individual metal items"}
              </small>
            </span>
            <i>→</i>
          </button>
          <button onClick={() => go(seller ? "orders" : "saved")}>
            <b>☆</b>
            <span>
              <strong>{seller ? "Open orders" : "Open saved views"}</strong>
              <small>
                {seller
                  ? "Continue operational execution"
                  : "Reusable buyer workflows"}
              </small>
            </span>
            <i>→</i>
          </button>
        </section>
      </div>
    </div>
  );
}
function Notifications({ go }: { go: (s: Screen) => void }) {
  const [filter, setFilter] = useState("Unread");
  const rows = [
    [
      "Negotiation",
      "Viremont Steel sent a counteroffer",
      "IH-NG-1042 · 8 min ago",
    ],
    [
      "Stock",
      "Four new items match your saved view",
      "HDG 0.5–1.0 mm · 24 min ago",
    ],
    [
      "Order",
      "Supplier confirmed material availability",
      "IH-ORD-2026-1042 · 1 h ago",
    ],
    [
      "System",
      "Heliora Trade workspace invitation accepted",
      "Team & permissions · Yesterday",
    ],
  ];
  return (
    <div className="page phase-one-page">
      <div className="intro">
        <div>
          <small>PHASE 01 · ATTENTION CENTER</small>
          <h1>Notifications</h1>
          <p>
            Permission-aware updates across negotiations, stock, orders and your
            company.
          </p>
        </div>
        <button className="outline" onClick={() => go("team")}>
          Notification preferences
        </button>
      </div>
      <div className="notice-filters">
        {["Unread", "All", "Negotiations", "Stock", "Orders"].map((x) => (
          <button
            className={filter === x ? "active" : ""}
            onClick={() => setFilter(x)}
            key={x}
          >
            {x}
          </button>
        ))}
      </div>
      <section className="panel notification-list">
        {rows
          .filter(
            (x, i) =>
              filter === "All" ||
              (filter === "Unread" && i < 3) ||
              x[0] === filter.slice(0, -1) ||
              x[0] === filter,
          )
          .map((x, i) => (
            <button
              key={x[1]}
              onClick={() =>
                go(
                  x[0] === "Stock"
                    ? "market"
                    : x[0] === "Order"
                      ? "orders"
                      : x[0] === "System"
                        ? "team"
                        : "negotiate",
                )
              }
            >
              <i>{i < 3 ? "●" : "○"}</i>
              <span>
                <small>{x[0].toUpperCase()}</small>
                <b>{x[1]}</b>
                <em>{x[2]}</em>
              </span>
              <strong>→</strong>
            </button>
          ))}
      </section>
    </div>
  );
}
function Team({ flash }: { flash: (x: string) => void }) {
  const [members, setMembers] = useState([
    ["Nadher Barham", "nadher@averon-metals.example", "Admin", "Active"],
    ["Marta Klein", "marta@averon-metals.example", "Member", "Active"],
    ["Jonas Weber", "jonas@averon-metals.example", "Viewer", "Invited"],
  ]);
  return (
    <div className="page phase-one-page">
      <div className="intro">
        <div>
          <small>PHASE 01 · COMPANY ACCESS</small>
          <h1>Team & permissions</h1>
          <p>
            Roles control what members can do; Buyer and Seller remain working
            modes.
          </p>
        </div>
        <button
          className="primary"
          onClick={() => {
            setMembers((v) => [
              ...v,
              [
                "New team member",
                "pending@company.example",
                "Member",
                "Invited",
              ],
            ]);
            flash("Invitation added to the prototype");
          }}
        >
          ＋ Invite member
        </button>
      </div>
      <div className="role-cards">
        <article>
          <b>Admin</b>
          <p>Manage company, members, stock, negotiations and orders.</p>
        </article>
        <article>
          <b>Member</b>
          <p>
            Work with permitted stock, negotiations and operational records.
          </p>
        </article>
        <article>
          <b>Viewer</b>
          <p>Read permitted records without commercial actions.</p>
        </article>
      </div>
      <section className="panel team-list">
        <div className="panel-title">
          <small>AVERON METALS GMBH</small>
          <h2>{members.length} workspace members</h2>
        </div>
        {members.map((m, i) => (
          <div key={m[1]}>
            <span>
              {m[0]
                .split(" ")
                .map((x) => x[0])
                .join("")}
            </span>
            <p>
              <b>{m[0]}</b>
              <small>{m[1]}</small>
            </p>
            <select defaultValue={m[2]} disabled={i === 0}>
              <option>Admin</option>
              <option>Member</option>
              <option>Viewer</option>
            </select>
            <em>{m[3]}</em>
            <button
              disabled={i === 0}
              onClick={() => setMembers((v) => v.filter((x) => x[1] !== m[1]))}
            >
              Remove
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
function NegotiationsIndex({
  records,
  companyName,
  mode,
  open,
}: {
  records: NegotiationRecord[];
  companyName: string;
  mode: Mode;
  open: (record: NegotiationRecord) => void;
}) {
  const [query, setQuery] = useState(""),
    [statusFilter, setStatusFilter] = useState("All statuses"),
    [partyFilter, setPartyFilter] = useState("All parties"),
    [roleFilter, setRoleFilter] = useState<"Current view" | "All roles">(
      "Current view",
    );
  const rows = records.filter(
    (r) =>
      (roleFilter === "All roles" || roleForCompany(r, companyName) === mode) &&
      (statusFilter === "All statuses" || r.status === statusFilter) &&
      (partyFilter === "All parties" ||
        [r.buyer, r.seller].includes(partyFilter)) &&
      `${r.ref} ${r.buyer} ${r.seller} ${r.status}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const parties = Array.from(
    new Set(records.flatMap((r) => [r.buyer, r.seller])),
  );
  return (
    <div className="page negotiations-index">
      <div className="intro">
        <div>
          <small>SHARED COMMERCIAL RECORD</small>
          <h1>
            {mode === "buyer" ? "My negotiations" : "Incoming negotiations"}
          </h1>
          <p>
            {mode === "buyer"
              ? "Negotiations started by your company as buyer."
              : "Buyer inquiries and offers received by your company as seller."}
          </p>
        </div>
        <span className={`mode-view ${mode}`}>
          {mode === "buyer" ? "BUYER VIEW" : "SELLER VIEW"}
        </span>
      </div>
      <div className="negotiation-filters">
        <label className="neg-search">
          ⌕
          <input
            aria-label="Search negotiations"
            placeholder="Search reference or counterparty"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All statuses</option>
          {Array.from(new Set(records.map((r) => r.status))).map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          value={partyFilter}
          onChange={(e) => setPartyFilter(e.target.value)}
        >
          <option>All parties</option>
          {parties.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value as "Current view" | "All roles")
          }
        >
          <option>Current view</option>
          <option>All roles</option>
        </select>
      </div>
      <section className="panel negotiation-register">
        <div className="negotiation-register-head">
          <b>Reference / counterparty</b>
          <b>Status</b>
          <b>Awaiting whom</b>
          <b>Quantity</b>
          <b>Last formal version</b>
          <b>Last activity</b>
          <span />
        </div>
        {rows.map((r) => {
          const material = r.ids
              .map((id) => stock.find((x) => x.id === id)!)
              .filter(Boolean),
            role = roleForCompany(r, companyName),
            counterparty = role === "seller" ? r.buyer : r.seller,
            weight = material.reduce((n, x) => n + x.weight, 0);
          return (
            <button key={r.ref} onClick={() => open(r)}>
              <span>
                <small>
                  {r.ref} · {(role || "shared").toUpperCase()}
                </small>
                <b>{counterparty}</b>
                <em>{material.map((x) => x.product).join(" · ")}</em>
              </span>
              <span className="neg-index-status">{r.status}</span>
              <strong>{r.awaiting}</strong>
              <strong>
                {weight.toFixed(1)} MT
                <small>
                  {r.ids.length} item{r.ids.length > 1 ? "s" : ""}
                </small>
              </strong>
              <strong>
                {r.version ? `Formal Offer V${r.version}` : "No formal offer"}
              </strong>
              <strong>{r.activity}</strong>
              <i>→</i>
            </button>
          );
        })}
        {!rows.length && (
          <div className="negotiation-empty">
            <b>No matching negotiations</b>
            <span>Try clearing one of the filters.</span>
          </div>
        )}
      </section>
    </div>
  );
}
function Orders({
  records,
  open,
}: {
  records: NegotiationRecord[];
  open: (record: NegotiationRecord) => void;
}) {
  const linked = records.filter(
    (record) =>
      record.orderStage ||
      record.status.includes("Agreement") ||
      record.status === "Order confirmed",
  );
  return (
    <div className="page">
      <div className="intro">
        <div>
          <small>NEGOTIATION → ORDER</small>
          <h1>Orders</h1>
          <p>
            Every record below opens its own shared commercial state, with the
            same reference, materials, parties and terms.
          </p>
        </div>
      </div>
      <div className="workflow-strip">
        <b>Negotiation</b>
        <i>→</i>
        <b>Accepted Formal Offer</b>
        <i>→</i>
        <b>Order Confirmation</b>
        <i>→</i>
        <b>Order</b>
        <i>→</i>
        <b>Order Workspace</b>
      </div>
      <div className="order-index">
        {linked.map((r) => (
          <article key={r.ref}>
            <span
              className={`phase-status ${r.orderStage === "Order" ? "complete" : "partial"}`}
            >
              {r.orderStage === "Order" ? "CONFIRMED" : "ACTION REQUIRED"}
            </span>
            <small>
              {r.orderStage === "Order" ? "ORDER" : "ORDER CONFIRMATION"} ·{" "}
              {r.orderRef || r.ref}
            </small>
            <h2>
              {r.buyer} ↔ {r.seller}
            </h2>
            <p>
              Source {r.ref} · Formal Offer V{r.version} · {r.ids.length} line
              items ·{" "}
              {r.orderStage === "Order"
                ? "Locked agreement Snapshot"
                : "Party confirmations required"}
              .
            </p>
            <button
              className={`primary ${r.orderStage === "Order" ? "dark" : ""}`}
              onClick={() => open(r)}
            >
              Open{" "}
              {r.orderStage === "Order"
                ? "Order Workspace"
                : "Order Confirmation"}{" "}
              →
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
function DocumentCenter({ flash }: { flash: (x: string) => void }) {
  const docs = [
    ["ORDER", "Order confirmation.pdf", "IH-ORD-2026-1042", "Final"],
    ["MTC", "Mill test certificates.pdf", "IH-ORD-2026-1042", "Verified"],
    ["PACKING", "Packing list · draft.xlsx", "IH-ORD-2026-1042", "Draft"],
    ["PHOTO", "Loading photos.zip", "IH-NG-1042", "Shared"],
  ];
  return (
    <div className="page">
      <div className="intro">
        <div>
          <small>PHASE 07 · PLANNED PREVIEW</small>
          <h1>Document Center</h1>
          <p>
            A cross-record preview. Detailed Phase 07 rules and workflows are
            not yet approved.
          </p>
        </div>
        <button
          className="outline"
          onClick={() =>
            flash("Upload belongs to the future Phase 07 specification")
          }
        >
          ＋ Upload document
        </button>
      </div>
      <div className="planned-banner">
        <b>Planned — not yet completed</b>
        <span>
          This screen makes the next phase visible without treating it as an
          approved final workflow.
        </span>
      </div>
      <section className="panel document-center">
        <div className="panel-title row">
          <div>
            <small>COMPANY DOCUMENT REGISTER</small>
            <h2>Files linked to negotiations and orders</h2>
          </div>
          <select>
            <option>All record types</option>
            <option>Orders</option>
            <option>Negotiations</option>
          </select>
        </div>
        {docs.map((d) => (
          <article key={d[1]}>
            <i>{d[0]}</i>
            <span>
              <b>{d[1]}</b>
              <small>{d[2]} · Averon Metals GmbH</small>
            </span>
            <em>{d[3]}</em>
            <button onClick={() => flash(`Opened ${d[1]}`)}>Open</button>
          </article>
        ))}
      </section>
    </div>
  );
}
function Marketplace({
  selected,
  toggle,
  open,
  list,
  go,
  flash,
}: {
  selected: string[];
  toggle: (x: string) => void;
  open: (x: Stock) => void;
  list: (x: Stock) => void;
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const [query, setQuery] = useState(""),
    [family, setFamily] = useState("All"),
    [sub, setSub] = useState("All"),
    [form, setForm] = useState("All"),
    [country, setCountry] = useState("All"),
    [availability, setAvailability] = useState("All"),
    [grade, setGrade] = useState("All"),
    [bundle, setBundle] = useState("All"),
    [coating, setCoating] = useState("All"),
    [defect, setDefect] = useState("All"),
    [packing, setPacking] = useState("All"),
    [incoterm, setIncoterm] = useState("All"),
    [transport, setTransport] = useState("All"),
    [galv, setGalv] = useState("All"),
    [slit, setSlit] = useState("All"),
    [edge, setEdge] = useState("All"),
    [mill, setMill] = useState("All"),
    [auction, setAuction] = useState("All"),
    [date, setDate] = useState("All");
  const [t0, setT0] = useState(""),
    [t1, setT1] = useState(""),
    [w0, setW0] = useState(""),
    [w1, setW1] = useState(""),
    [kg0, setKg0] = useState(""),
    [kg1, setKg1] = useState(""),
    [sort, setSort] = useState<keyof Stock>("id"),
    [asc, setAsc] = useState(false),
    [visible, setVisible] = useState(defaultColumns),
    [showCols, setShowCols] = useState(false);
  const yes = (value: boolean, filter: string) =>
    filter === "All" || (filter === "Yes" ? value : !value);
  const rows = useMemo(
    () =>
      stock
        .filter(
          (x) =>
            (!query ||
              `${x.id} ${x.product} ${x.grade} ${x.sellerHidden ? "Supplier hidden" : x.supplier} ${x.location} ${x.country}`
                .toLowerCase()
                .includes(query.toLowerCase())) &&
            (family === "All" || x.family === family) &&
            (sub === "All" || x.subFamily === sub) &&
            (form === "All" || x.form === form) &&
            (country === "All" || x.country === country) &&
            (availability === "All" || x.availability === availability) &&
            (grade === "All" || x.grade === grade) &&
            (bundle === "All" ||
              (bundle === "Lots / Bundles only"
                ? Boolean(x.bundleId)
                : bundle === "Individual items"
                  ? !x.bundleId
                  : x.bundleId === bundle)) &&
            (coating === "All" || x.coating === coating) &&
            (defect === "All" || x.defect === defect) &&
            (packing === "All" || x.packing === packing) &&
            (incoterm === "All" || x.incoterm === incoterm) &&
            (transport === "All" || x.transportMode === transport) &&
            yes(x.galvanizing, galv) &&
            yes(x.slitCoil, slit) &&
            (edge === "All" || x.edgeTrim === edge) &&
            (mill === "All" || x.mill === mill) &&
            (auction === "All" ||
              x.details.identification?.["Auction status"] === auction) &&
            (date === "All" ||
              (date === "Last 7 days" && x.dateAdded >= "2026-07-14")) &&
            (!t0 || x.thickness >= +t0) &&
            (!t1 || x.thickness <= +t1) &&
            (!w0 || x.width >= +w0) &&
            (!w1 || x.width <= +w1) &&
            (!kg0 || x.weight >= +kg0) &&
            (!kg1 || x.weight <= +kg1),
        )
        .sort(
          (a, b) =>
            String(a[sort]).localeCompare(String(b[sort]), undefined, {
              numeric: true,
            }) * (asc ? 1 : -1),
        ),
    [
      query,
      family,
      sub,
      form,
      country,
      availability,
      grade,
      bundle,
      coating,
      defect,
      packing,
      incoterm,
      transport,
      galv,
      slit,
      edge,
      mill,
      auction,
      date,
      t0,
      t1,
      w0,
      w1,
      kg0,
      kg1,
      sort,
      asc,
    ],
  );
  const uniq = (key: keyof Stock) => [
    "All",
    ...Array.from(new Set(stock.map((x) => String(x[key])).filter(Boolean))),
  ];
  const reset = () => {
    setQuery("");
    setFamily("All");
    setSub("All");
    setForm("All");
    setCountry("All");
    setAvailability("All");
    setGrade("All");
    setBundle("All");
    setCoating("All");
    setDefect("All");
    setPacking("All");
    setIncoterm("All");
    setTransport("All");
    setGalv("All");
    setSlit("All");
    setEdge("All");
    setMill("All");
    setAuction("All");
    setDate("All");
    setT0("");
    setT1("");
    setW0("");
    setW1("");
    setKg0("");
    setKg1("");
  };
  return (
    <div className="page market">
      <div className="intro market-intro">
        <div>
          <small>STOCK MARKETPLACE</small>
          <h1>Discover stock items</h1>
          <p>
            Search accessible stock quickly, then narrow the results with
            professional filters.
          </p>
        </div>
        <div>
          <button
            className="outline"
            onClick={() => flash("Current filters and columns saved as a view")}
          >
            ☆ Save view
          </button>
          <button
            className="excel"
            onClick={() =>
              flash(`Exported ${rows.length} individual rows to Excel`)
            }
          >
            ⇩ Export results
          </button>
        </div>
      </div>
      <label className="market-search">
        <span>⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Item ID, product, grade, supplier or location"
          aria-label="Search accessible stock"
        />
        {query && (
          <button onClick={() => setQuery("")} aria-label="Clear stock search">
            ×
          </button>
        )}
      </label>
      <div className="market-layout">
        <aside className="filters">
          <div className="filter-head">
            <span>
              <b>Professional filters</b>
              <small>Only buyer-visible item attributes</small>
            </span>
            <button onClick={reset}>Reset</button>
          </div>
          <Select
            l="Product family"
            v={family}
            set={setFamily}
            o={uniq("family")}
          />
          <Select
            l="Product sub family"
            v={sub}
            set={setSub}
            o={uniq("subFamily")}
          />
          <Select l="Product form" v={form} set={setForm} o={uniq("form")} />
          <Select l="Grade" v={grade} set={setGrade} o={uniq("grade")} />
          <Range l="Thickness (mm)" a={t0} b={t1} sa={setT0} sb={setT1} />
          <Range l="Width / OD (mm)" a={w0} b={w1} sa={setW0} sb={setW1} />
          <Range l="Weight (MT)" a={kg0} b={kg1} sa={setKg0} sb={setKg1} />
          <Select
            l="Bundle / Lot"
            v={bundle}
            set={setBundle}
            o={[
              "All",
              "Full bundle only",
              "Individual items",
              ...Array.from(
                new Set(stock.map((x) => x.bundleId).filter(Boolean)),
              ),
            ]}
          />
          <Select
            l="Coating"
            v={coating}
            set={setCoating}
            o={uniq("coating")}
          />
          <Select
            l="Location country"
            v={country}
            set={setCountry}
            o={uniq("country")}
          />
          <Select
            l="Availability"
            v={availability}
            set={setAvailability}
            o={uniq("availability")}
          />
          <Select l="Defect" v={defect} set={setDefect} o={uniq("defect")} />
          <Select
            l="Packing"
            v={packing}
            set={setPacking}
            o={uniq("packing")}
          />
          <Select
            l="Incoterm"
            v={incoterm}
            set={setIncoterm}
            o={uniq("incoterm")}
          />
          <Select
            l="Transport mode"
            v={transport}
            set={setTransport}
            o={uniq("transportMode")}
          />
          <Select
            l="Suitable for galvanizing"
            v={galv}
            set={setGalv}
            o={["All", "Yes", "No"]}
          />
          <Select
            l="Slit coil"
            v={slit}
            set={setSlit}
            o={["All", "Yes", "No"]}
          />
          <Select l="Edge trim" v={edge} set={setEdge} o={uniq("edgeTrim")} />
          <Select l="Mill" v={mill} set={setMill} o={uniq("mill")} />
          <Select
            l="Auction status"
            v={auction}
            set={setAuction}
            o={["All", "Open", "Award pending"]}
          />
          <Select
            l="Date added"
            v={date}
            set={setDate}
            o={["All", "Last 7 days"]}
          />
          <div className="buyer-access-note">
            <b>Access is automatic</b>
            <p>
              You see permitted stock naturally. Seller-defined distribution
              channels and their names are never shown.
            </p>
          </div>
        </aside>
        <section className="stock-area">
          <div className="view-strip">
            <div>
              <button className="view active">
                All accessible items <b>{rows.length}</b>
              </button>
              <button className="view" onClick={() => go("saved")}>
                Saved views <b>8</b>
              </button>
            </div>
            <p>
              {query ? (
                <>
                  <b>Search:</b> {query}
                </>
              ) : (
                <>
                  Updated <b>2 min ago</b>
                </>
              )}
            </p>
          </div>
          <div className="table-tools">
            <div>
              <b>{rows.length} individual items</b>
              <span>·</span>
              <span>
                {rows.reduce((n, x) => n + x.weight, 0).toFixed(1)} MT total
              </span>
            </div>
            <div className="tool-buttons">
              <div className="popover-wrap">
                <button onClick={() => setShowCols(!showCols)}>
                  ☷ Columns <b>{visible.length}</b>
                </button>
                {showCols && (
                  <div className="columns-menu">
                    <strong>VISIBLE COLUMNS</strong>
                    {columns.map((c) => (
                      <label key={c.key}>
                        <input
                          type="checkbox"
                          checked={visible.includes(c.key)}
                          onChange={() =>
                            setVisible((v) =>
                              v.includes(c.key)
                                ? v.filter((x) => x !== c.key)
                                : [...v, c.key],
                            )
                          }
                        />
                        {c.label}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <Table
            rows={rows}
            visible={visible}
            selected={selected}
            toggle={toggle}
            open={open}
            list={list}
            sort={sort}
            setSort={(k) => {
              if (k === sort) setAsc(!asc);
              else {
                setSort(k);
                setAsc(true);
              }
            }}
            asc={asc}
          />
        </section>
      </div>
      {selected.length > 0 && (
        <Selection
          ids={selected}
          clear={() => selected.forEach(toggle)}
          excel={() => flash(`Exported ${selected.length} selected items`)}
          next={() =>
            go(
              new Set(
                stock
                  .filter((x) => selected.includes(x.id))
                  .map((x) => x.supplier),
              ).size > 1
                ? "selectionReview"
                : "negotiate",
            )
          }
        />
      )}
    </div>
  );
}
function Select({
  l,
  v,
  set,
  o,
}: {
  l: string;
  v: string;
  set: (x: string) => void;
  o: string[];
}) {
  return (
    <label className="filter-field">
      <span>{l}</span>
      <select
        value={v === "Lots / Bundles only" ? "Full bundle only" : v}
        onChange={(e) =>
          set(
            e.target.value === "Full bundle only"
              ? "Lots / Bundles only"
              : e.target.value,
          )
        }
      >
        {o.map((x) => (
          <option key={x} value={x}>
            {x === "Full bundle only" ? "Lots / Bundles only" : x}
          </option>
        ))}
      </select>
    </label>
  );
}
function Range({
  l,
  a,
  b,
  sa,
  sb,
}: {
  l: string;
  a: string;
  b: string;
  sa: (x: string) => void;
  sb: (x: string) => void;
}) {
  return (
    <label className="filter-field">
      <span>{l}</span>
      <div className="range">
        <input
          placeholder="Min"
          value={a}
          onChange={(e) => sa(e.target.value)}
        />
        <i>–</i>
        <input
          placeholder="Max"
          value={b}
          onChange={(e) => sb(e.target.value)}
        />
      </div>
    </label>
  );
}
function Table({
  rows,
  visible,
  selected,
  toggle,
  open,
  list,
  sort,
  setSort,
  asc,
}: {
  rows: Stock[];
  visible: string[];
  selected: string[];
  toggle: (x: string) => void;
  open: (x: Stock) => void;
  list: (x: Stock) => void;
  sort: keyof Stock;
  setSort: (x: keyof Stock) => void;
  asc: boolean;
}) {
  if (!rows.length)
    return (
      <div className="market-empty">
        <b>No matching stock</b>
        <span>
          Clear the search and filters to return to all accessible items.
        </span>
      </div>
    );
  return (
    <div className="stock-table">
      <table>
        <thead>
          <tr>
            <th className="select"></th>
            {columns
              .filter((c) => visible.includes(c.key))
              .map((c) => (
                <th key={c.key}>
                  <button onClick={() => setSort(c.key)}>
                    {c.label}
                    <i>{sort === c.key ? (asc ? "↑" : "↓") : "↕"}</i>
                  </button>
                </th>
              ))}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((x) => (
            <tr
              key={x.id}
              className={selected.includes(x.id) ? "selected" : ""}
            >
              <td className="select">
                <input
                  aria-label={`Select ${x.id}${x.bundleId ? ` and complete ${x.bundleId}` : ""}`}
                  type="checkbox"
                  checked={selected.includes(x.id)}
                  onChange={() => toggle(x.id)}
                />
              </td>
              {columns
                .filter((c) => visible.includes(c.key))
                .map((c) => (
                  <td
                    className={c.key === "product" ? "product-cell" : ""}
                    key={c.key}
                  >
                    {c.key === "id" ? (
                      <button className="item-id" onClick={() => open(x)}>
                        {x.id}
                      </button>
                    ) : c.key === "supplier" ? (
                      x.sellerHidden ? (
                        <span className="supplier-hidden">
                          🔒 Supplier hidden
                        </span>
                      ) : (
                        <button
                          className="supplier-link"
                          onClick={() => list(x)}
                        >
                          {x.supplier}
                        </button>
                      )
                    ) : c.key === "bundleId" ? (
                      x.bundleId ? (
                        <span className="bundle-cell">
                          <span className="bundle-chip locked">
                            {x.bundleId}
                          </span>
                          <small>
                            {lotItems(x).length} items ·{" "}
                            {lotWeight(x).toFixed(1)} MT total
                          </small>
                        </span>
                      ) : (
                        "Individual"
                      )
                    ) : c.key === "status" ? (
                      <span className="tag">{x.status}</span>
                    ) : c.key === "weight" ? (
                      x.weight.toFixed(1)
                    ) : (
                      String(x[c.key])
                    )}
                  </td>
                ))}
              <td>
                <button className="row-open" onClick={() => open(x)}>
                  Details →
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Selection({
  ids,
  clear,
  excel,
  next,
}: {
  ids: string[];
  clear: () => void;
  excel: () => void;
  next: () => void;
}) {
  const items = stock.filter((x) => ids.includes(x.id)),
    bundles = Array.from(
      new Set(items.filter((x) => x.fullBundle).map((x) => x.bundleId)),
    ),
    sellerCount = new Set(items.map((x) => x.supplier)).size;
  return (
    <div className="selection-bar">
      <div>
        <b>
          {ids.length} items ·{" "}
          {items.reduce((n, x) => n + x.weight, 0).toFixed(1)} MT ·{" "}
          {sellerCount} seller{sellerCount > 1 ? "s" : ""}
        </b>
        <span>
          {sellerCount > 1
            ? "The selection will be separated into one negotiation per seller"
            : bundles.length
              ? `${bundles.length} mandatory full bundle${bundles.length > 1 ? "s" : ""} retained in selection`
              : "One seller · one commercial negotiation"}
        </span>
      </div>
      <button onClick={clear}>Clear</button>
      <button onClick={excel}>⇩ Excel</button>
      <button className="primary" onClick={next}>
        {sellerCount > 1 ? "Review by seller →" : "Start negotiation →"}
      </button>
    </div>
  );
}
function MultiSellerReview({
  ids,
  back,
  start,
}: {
  ids: string[];
  back: () => void;
  start: (ids: string[]) => void;
}) {
  const items = stock.filter((x) => ids.includes(x.id));
  const groups = Array.from(new Set(items.map((x) => x.supplier))).map(
    (supplier) => ({
      supplier,
      items: items.filter((x) => x.supplier === supplier),
    }),
  );
  return (
    <div className="page seller-review-page">
      <div className="backline">
        <button onClick={back}>← Edit stock selection</button>
        <span>Your original multi-seller selection is preserved</span>
      </div>
      <div className="intro">
        <div>
          <small>MULTI-SELLER SELECTION REVIEW</small>
          <h1>
            {groups.length} sellers require {groups.length} separate
            negotiations
          </h1>
          <p>
            Materials are grouped by commercial counterparty. Prices, terms,
            confirmations and resulting Orders remain independent.
          </p>
        </div>
        <span className="phase-chip">
          {items.length} ITEMS ·{" "}
          {items.reduce((n, x) => n + x.weight, 0).toFixed(1)} MT
        </span>
      </div>
      <div className="seller-split-rule">
        <b>Why are they separated?</b>
        <span>
          A Formal Offer can have only one buyer and one seller. No material
          will be moved between the groups below. Continuing from any group
          creates and saves every negotiation shown here, then opens the group
          you selected.
        </span>
      </div>
      <div className="seller-review-groups">
        {groups.map((group, index) => {
          const hidden = group.items.every((x) => x.sellerHidden),
            weight = group.items.reduce((n, x) => n + x.weight, 0),
            bundles = Array.from(
              new Set(group.items.map((x) => x.bundleId).filter(Boolean)),
            );
          return (
            <section className="panel seller-review-card" key={group.supplier}>
              <header>
                <div>
                  <small>
                    NEGOTIATION {index + 1} OF {groups.length}
                  </small>
                  <h2>
                    {hidden ? `Private supplier ${index + 1}` : group.supplier}
                  </h2>
                  <p>
                    {group.items.length} items · {weight.toFixed(1)} MT ·{" "}
                    {bundles.length
                      ? `${bundles.length} locked lot${bundles.length > 1 ? "s" : ""}`
                      : "Individual items"}
                  </p>
                </div>
                <span>ONE SELLER</span>
              </header>
              <div className="seller-review-lines">
                {group.items.map((item) => (
                  <div key={item.id}>
                    <span>
                      <b>
                        {item.id} · {item.product}
                      </b>
                      <small>
                        {item.grade} · {item.location}
                        {item.bundleId ? ` · ${item.bundleId}` : ""}
                      </small>
                    </span>
                    <strong>{item.weight.toFixed(1)} MT</strong>
                  </div>
                ))}
              </div>
              <footer>
                <span>All {groups.length} records will appear in Negotiations</span>
                <button
                  className="primary"
                  onClick={() => start(group.items.map((x) => x.id))}
                >
                  Create all & open this negotiation →
                </button>
              </footer>
            </section>
          );
        })}
      </div>
    </div>
  );
}
function Detail({
  item,
  selected,
  toggle,
  back,
  list,
  negotiate,
}: {
  item: Stock;
  selected: string[];
  toggle: (x: string) => void;
  back: () => void;
  list: () => void;
  negotiate: () => void;
}) {
  const [tab, setTab] = useState<Section>("identification");
  const basics = [
    ["Item ID", item.id],
    ["Supplier", item.supplier],
    ["Product", item.product],
    ["Grade", item.grade],
    ["Weight", `${item.weight.toFixed(1)} MT`],
    [
      "Dimensions",
      `${item.thickness || "—"} × ${item.width} mm · ${item.length}`,
    ],
    ["Location", `${item.location}, ${item.country}`],
    ["Availability", item.availability],
    ["Bundle / Lot", item.bundleId || "Individual item"],
    ["Subject to unsold", "Yes"],
  ];
  const sectionNames: Record<Section, string> = {
    identification: "Identification & commercial",
    material: "Material & dimensions",
    surface: "Coating & surface",
    quality: "Quality & defects",
    mechanical: "Mechanical properties",
    chemical: "Chemical composition",
    logistics: "Logistics & sale",
    mill: "Mill & contact",
  };
  const section = item.details[tab] || {};
  return (
    <div className="page">
      <div className="backline">
        <button onClick={back}>← Back to accessible stock</button>
        <span>One physical stock item · empty optional fields are hidden</span>
      </div>
      <div className="detail-grid">
        <section>
          <div className="material-head">
            <div>
              <span className="tag large">{item.status}</span>
              <h1>{item.product}</h1>
              <p>
                {item.grade} · {item.thickness || "—"} × {item.width} mm ·{" "}
                {item.id}
              </p>
              {item.bundleId && (
                <span
                  className={`bundle-banner ${item.fullBundle ? "mandatory" : ""}`}
                >
                  {item.bundleId} ·{" "}
                  {item.fullBundle
                    ? "Full bundle only — all linked items are added together"
                    : "Bundle reference, partial selection allowed"}
                </span>
              )}
            </div>
            <button
              className={
                selected.includes(item.id)
                  ? "outline selected-button"
                  : "outline"
              }
              onClick={() => toggle(item.id)}
            >
              {selected.includes(item.id) ? "✓ Selected" : "＋ Select item"}
            </button>
          </div>
          <div className="detail-gallery">
            <div className="photo-box">
              <b>
                {item.images
                  ? `${item.images} material photos`
                  : "Photos not supplied"}
              </b>
              <span>
                {item.images
                  ? "Open gallery and inspect full resolution"
                  : "A normal information state in non-prime trading"}
              </span>
            </div>
          </div>
          <section className="panel facts core-facts">
            <div className="panel-title">
              <small>ALWAYS VISIBLE</small>
              <h2>Core item facts</h2>
            </div>
            <div className="fact-grid">
              {basics.map(([a, b]) => (
                <div key={a}>
                  <small>{a}</small>
                  <b>{b || "Not provided"}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="panel detail-sections">
            <div className="detail-tabs">
              {(Object.keys(sectionNames) as Section[]).map((x) => (
                <button
                  className={tab === x ? "active" : ""}
                  onClick={() => setTab(x)}
                  key={x}
                >
                  {sectionNames[x]}
                </button>
              ))}
            </div>
            <div className="panel-title">
              <small>ITEM DATA</small>
              <h2>{sectionNames[tab]}</h2>
            </div>
            <div className="fact-grid rich">
              {Object.entries(section)
                .filter(([, v]) => v)
                .map(([a, b]) => (
                  <div key={a}>
                    <small>{a}</small>
                    <b>{b}</b>
                  </div>
                ))}
              {!Object.values(section).some(Boolean) && (
                <div>
                  <small>Information</small>
                  <b>No additional data supplied</b>
                </div>
              )}
            </div>
          </section>
          <section className="panel note">
            <div className="panel-title">
              <small>SELLER DISCLOSURE</small>
              <h2>Notes & files</h2>
            </div>
            <p>{item.notes}</p>
            <div className="file-pills">
              {item.attachments.map((a) => (
                <button key={a}>▱ {a}</button>
              ))}
            </div>
          </section>
        </section>
        <aside className="detail-side">
          <section className="panel buy-card">
            <small>PRICE</small>
            <b>{item.price}</b>
            <p>
              <strong>{item.weight.toFixed(1)} MT</strong> in this physical
              item.
            </p>
            {item.fullBundle && (
              <div className="split-warning">
                This item belongs to mandatory bundle <b>{item.bundleId}</b>.
                Starting negotiation adds every linked item.
              </div>
            )}
            <button className="primary dark" onClick={negotiate}>
              Start negotiation
            </button>
            <button className="excel">⇩ Export item</button>
          </section>
          <section className="panel availability-card">
            <small>AVAILABILITY</small>
            <h2>{item.availability}</h2>
            <p>
              The seller must reconfirm every selected item before agreement.
            </p>
            <dl>
              <div>
                <dt>Location</dt>
                <dd>
                  {item.location}, {item.country}
                </dd>
              </div>
              <div>
                <dt>Incoterm</dt>
                <dd>{item.incoterm}</dd>
              </div>
              <div>
                <dt>Transport</dt>
                <dd>{item.transportMode}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{item.updated}</dd>
              </div>
            </dl>
          </section>
          <section className="panel seller-card">
            <small>SUPPLIER</small>
            <h2>{item.supplier}</h2>
            <p>Verified fictional prototype company.</p>
            <button onClick={list}>
              View accessible stock from supplier →
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
function SavedViews({
  open,
  flash,
}: {
  open: () => void;
  flash: (x: string) => void;
}) {
  const [views, setViews] = useState(savedViews),
    [showEmpty, setShowEmpty] = useState(false);
  return (
    <div className="page">
      <div className="intro">
        <div>
          <small>REUSABLE BUYER WORKFLOWS</small>
          <h1>Saved views</h1>
          <p>
            Reopen professional filter sets, export results and pin frequent
            views.
          </p>
        </div>
        <div>
          <button className="outline" onClick={() => setShowEmpty(!showEmpty)}>
            Preview empty state
          </button>
          <button
            className="primary"
            onClick={() => flash("Create-view dialog opened")}
          >
            ＋ Create saved view
          </button>
        </div>
      </div>
      {showEmpty ? (
        <section className="panel saved-empty">
          <span>☆</span>
          <h2>No saved views yet</h2>
          <p>
            Apply filters in Discover Stock Items, then save the result as a
            reusable view.
          </p>
          <button className="primary" onClick={open}>
            Discover stock & create first view →
          </button>
        </section>
      ) : (
        <div className="saved-grid expanded">
          {views.map((v, i) => (
            <article key={v[0]}>
              <span>☆</span>
              <small>SAVED VIEW · {i < 3 ? "PINNED" : "NOT PINNED"}</small>
              <h2>{v[0]}</h2>
              <p>{v[1]}</p>
              <div className="filter-summary">
                <b>{v[2]}</b>
                <small>
                  {v[3]} results · updated {v[4]}
                </small>
              </div>
              <footer>
                <button className="open-view" onClick={open}>
                  Open
                </button>
                <div>
                  <button onClick={() => flash(`Renaming “${v[0]}”`)}>
                    Rename
                  </button>
                  <button onClick={() => flash(`Duplicated “${v[0]}”`)}>
                    Duplicate
                  </button>
                  <button onClick={() => flash(`Exported ${v[3]} results`)}>
                    Export
                  </button>
                  <button
                    onClick={() =>
                      flash(
                        i < 3 ? "Unpinned from sidebar" : "Pinned to sidebar",
                      )
                    }
                  >
                    {i < 3 ? "Unpin" : "Pin"}
                  </button>
                  <button
                    className="danger"
                    onClick={() =>
                      setViews((x) => x.filter((y) => y[0] !== v[0]))
                    }
                  >
                    Delete
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
function SupplierList({
  item,
  selected,
  toggle,
  open,
  go,
  flash,
}: {
  item: Stock;
  selected: string[];
  toggle: (x: string) => void;
  open: (x: Stock) => void;
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const rows = stock.filter((x) => x.supplier === item.supplier);
  return (
    <div className="page">
      <div className="backline">
        <button onClick={() => go("market")}>
          ← Back to all accessible stock
        </button>
        <span>Buyer view · seller distribution logic hidden</span>
      </div>
      <div className="supplier-hero">
        <div className="supplier-avatar">
          {item.supplier
            .split(" ")
            .map((x) => x[0])
            .slice(0, 2)
            .join("")}
        </div>
        <div>
          <small>VERIFIED FICTIONAL SUPPLIER</small>
          <h1>{item.supplier}</h1>
          <p>
            {rows.length} individual items currently visible to your company
          </p>
        </div>
        <button
          className="excel"
          onClick={() => flash(`Exported ${rows.length} supplier items`)}
        >
          ⇩ Export visible items
        </button>
      </div>
      <div className="access-note neutral">
        <b>Accessible stock</b>
        <p>
          Items appear as one natural list. The buyer cannot see whether access
          came from public distribution, a seller-defined channel or direct
          sharing.
        </p>
      </div>
      <Table
        rows={rows}
        visible={defaultColumns}
        selected={selected}
        toggle={toggle}
        open={open}
        list={() => {}}
        sort="id"
        setSort={() => {}}
        asc={false}
      />
      {selected.length > 0 && (
        <Selection
          ids={selected}
          clear={() => selected.forEach(toggle)}
          excel={() => flash("Selection exported")}
          next={() =>
            go(
              new Set(
                stock
                  .filter((x) => selected.includes(x.id))
                  .map((x) => x.supplier),
              ).size > 1
                ? "selectionReview"
                : "negotiate",
            )
          }
        />
      )}
    </div>
  );
}
type OrderTab =
  | "summary"
  | "timeline"
  | "tasks"
  | "messages"
  | "documents"
  | "shipments"
  | "amendments"
  | "claim";
const orderStatuses = [
  "Confirmed",
  "Preparing",
  "Ready for dispatch",
  "In transit",
  "Delivered",
  "Completed",
  "Claim opened",
  "Cancelled",
];
function OrderWorkspace({
  negotiationRef,
  orderRef,
  participants,
  offer,
  itemFor,
  initialAmendments,
  back,
}: {
  negotiationRef: string;
  orderRef: string;
  participants: { buyer: string; seller: string };
  offer: FormalOffer;
  itemFor: (id: string) => Stock;
  initialAmendments: Amendment[];
  back: () => void;
}) {
  const [tab, setTab] = useState<OrderTab>("summary"),
    [orderStatus, setOrderStatus] = useState("Confirmed"),
    [notice, setNotice] = useState("");
  const [tasks, setTasks] = useState([
    {
      id: 1,
      owner: "Seller",
      title: "Upload signed order confirmation",
      due: "22 Jul",
      done: true,
    },
    {
      id: 2,
      owner: "Seller",
      title: "Confirm loading date with warehouse",
      due: "24 Jul",
      done: false,
    },
    {
      id: 3,
      owner: "Buyer",
      title: "Provide final delivery contact",
      due: "23 Jul",
      done: false,
    },
    {
      id: 4,
      owner: "Buyer",
      title: "Send advance payment evidence",
      due: "25 Jul",
      done: false,
    },
  ]);
  const snapshotRef = `SNAP-${negotiationRef.replace("IH-NG-", "IH-")}-V${offer.version}`;
  const [orderMessages, setOrderMessages] = useState([
      {
        side: "System",
        text: `Order created from locked Snapshot ${snapshotRef}.`,
        time: "00:08",
      },
      {
        side: "Seller",
        text: "Warehouse preparation has started. We will confirm the loading slot here.",
        time: "09:15",
      },
    ]),
    [message, setMessage] = useState("");
  const [documents, setDocuments] = useState([
    {
      name: "Order confirmation.pdf",
      kind: "ORDER",
      party: "System",
      state: "Final",
    },
    {
      name: "Packing list · draft.xlsx",
      kind: "PACKING",
      party: "Seller",
      state: "Draft",
    },
    {
      name: "Mill test certificates.pdf",
      kind: "MTC",
      party: "Seller",
      state: "Verified",
    },
  ]);
  const [shipments, setShipments] = useState([
    {
      id: "SHP-001",
      quantity: offer.lines[0]?.quantity || 0,
      status: "Ready for dispatch",
      eta: "28 Jul 2026",
      line: offer.lines[0]?.id || "",
    },
  ]);
  const [workspaceAmendments, setWorkspaceAmendments] =
      useState<Amendment[]>(initialAmendments),
    [claimForm, setClaimForm] = useState(false),
    [claimNote, setClaimNote] = useState("");
  const totalWeight = offer.lines.reduce((n, x) => n + x.quantity, 0),
    doneTasks = tasks.filter((x) => x.done).length;
  const flash = (text: string) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 2200);
  };
  const setStatus = (next: string) => {
    setOrderStatus(next);
    flash(`Order status changed to ${next}`);
  };
  const tabs: {
    id: OrderTab;
    label: string;
    badge?: number;
  }[] = [
    { id: "summary", label: "Summary" },
    { id: "timeline", label: "Timeline" },
    { id: "tasks", label: "Tasks", badge: tasks.length - doneTasks },
    { id: "messages", label: "Messages", badge: orderMessages.length },
    { id: "documents", label: "Documents", badge: documents.length },
    { id: "shipments", label: "Shipments", badge: shipments.length },
    {
      id: "amendments",
      label: "Amendments",
      badge: workspaceAmendments.length,
    },
    { id: "claim", label: "Claim" },
  ];
  return (
    <div className="page order-workspace">
      {notice && <div className="toast">✓ {notice}</div>}
      <div className="backline">
        <button onClick={back}>← Order Confirmation record</button>
        <span>Unified workspace · {orderRef}</span>
      </div>
      <header className="order-workspace-head">
        <div>
          <small>PHASE 06 · ORDER WORKSPACE</small>
          <h1>{orderRef}</h1>
          <p>{participants.buyer} ↔ {participants.seller} · Created 2 Aug 2026</p>
        </div>
        <div>
          <label>
            ORDER STATUS
            <select
              value={orderStatus}
              onChange={(e) => setStatus(e.target.value)}
            >
              {orderStatuses.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button className="outline" onClick={() => window.print()}>
            ⇩ Export Order
          </button>
        </div>
      </header>
      <div className="order-kpis">
        <article>
          <small>TOTAL QUANTITY</small>
          <b>{totalWeight.toFixed(1)} MT</b>
          <span>{offer.lines.length} full items</span>
        </article>
        <article>
          <small>COMMERCIAL TERMS</small>
          <b>{offer.price ? `€${offer.price} / MT` : "Price on request"}</b>
          <span>
            {offer.incoterm} · {offer.destination}
          </span>
        </article>
        <article>
          <small>OPEN TASKS</small>
          <b>{tasks.length - doneTasks}</b>
          <span>
            {doneTasks} of {tasks.length} completed
          </span>
        </article>
        <article>
          <small>FULFILMENT</small>
          <b>
            {shipments.reduce((n, x) => n + x.quantity, 0).toFixed(1)} /{" "}
            {totalWeight.toFixed(1)} MT
          </b>
          <span>{shipments.length} partial shipment</span>
        </article>
      </div>
      <nav className="order-tabs">
        {tabs.map((x) => (
          <button
            className={tab === x.id ? "active" : ""}
            onClick={() => setTab(x.id)}
            key={x.id}
          >
            {x.label}
            {Boolean(x.badge) && <em>{x.badge}</em>}
          </button>
        ))}
      </nav>
      <div className="order-workspace-grid">
        <main>
          {tab === "summary" && (
            <>
              <section className="panel workspace-summary">
                <div className="panel-title row">
                  <div>
                    <small>ORDER SUMMARY</small>
                    <h2>Confirmed commercial record</h2>
                  </div>
                  <span className="locked-tag">🔒 Snapshot locked</span>
                </div>
                <OrderRecord offer={offer} itemFor={itemFor} />
              </section>
              <div className="summary-columns">
                <section className="panel">
                  <div className="panel-title row">
                    <div>
                      <small>NEXT ACTIONS</small>
                      <h2>Tasks by party</h2>
                    </div>
                    <button onClick={() => setTab("tasks")}>View all →</button>
                  </div>
                  {tasks
                    .filter((x) => !x.done)
                    .slice(0, 3)
                    .map((x) => (
                      <div className="mini-task" key={x.id}>
                        <span>{x.owner[0]}</span>
                        <div>
                          <b>{x.title}</b>
                          <small>
                            {x.owner} · Due {x.due}
                          </small>
                        </div>
                      </div>
                    ))}
                </section>
                <section className="panel">
                  <div className="panel-title row">
                    <div>
                      <small>LATEST ACTIVITY</small>
                      <h2>Order timeline</h2>
                    </div>
                    <button onClick={() => setTab("timeline")}>
                      View all →
                    </button>
                  </div>
                  <div className="mini-timeline">
                    <i />
                    <div>
                      <b>Warehouse preparation started</b>
                      <small>Seller · Today 09:15</small>
                    </div>
                    <i />
                    <div>
                      <b>Order confirmed by both parties</b>
                      <small>System · Today 00:08</small>
                    </div>
                    <i />
                    <div>
                      <b>Agreement Snapshot locked</b>
                      <small>System · Today 00:08</small>
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}
          {tab === "timeline" && (
            <section className="panel workspace-panel">
              <div className="panel-title">
                <small>FULL ORDER HISTORY</small>
                <h2>Timeline</h2>
              </div>
              {[
                [
                  "Today · 09:15",
                  "Preparing",
                  "Seller started warehouse preparation.",
                ],
                [
                  "Today · 00:08",
                  "Order confirmed",
                  "Order created after both parties confirmed.",
                ],
                [
                  "Today · 00:08",
                  "Snapshot locked",
                  `${snapshotRef} preserved the accepted offer.`,
                ],
                [
                  "Yesterday · 23:58",
                  "Buyer confirmed",
                  "Buyer accepted the final terms.",
                ],
                [
                  "Yesterday · 23:56",
                  "Supplier confirmed",
                  "Supplier reconfirmed all material as available.",
                ],
                [
                  "Yesterday · 23:40",
                  "Agreement reached",
                  "Offer accepted; no Order created automatically.",
                ],
              ].map((x, i) => (
                <article className="timeline-event" key={x[0] + x[1]}>
                  <span>{i === 0 ? "●" : "○"}</span>
                  <div>
                    <small>{x[0]}</small>
                    <h3>{x[1]}</h3>
                    <p>{x[2]}</p>
                  </div>
                </article>
              ))}
            </section>
          )}
          {tab === "tasks" && (
            <section className="panel workspace-panel">
              <div className="panel-title">
                <small>RESPONSIBILITIES</small>
                <h2>Tasks required from each party</h2>
              </div>
              {tasks.map((t) => (
                <label
                  className={`workspace-task ${t.done ? "done" : ""}`}
                  key={t.id}
                >
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() =>
                      setTasks((v) =>
                        v.map((x) =>
                          x.id === t.id ? { ...x, done: !x.done } : x,
                        ),
                      )
                    }
                  />
                  <span>
                    <b>{t.title}</b>
                    <small>
                      Owner: {t.owner} · Due {t.due}
                    </small>
                  </span>
                  <em>{t.done ? "Completed" : "Required"}</em>
                </label>
              ))}
            </section>
          )}
          {tab === "messages" && (
            <section className="panel workspace-panel">
              <div className="panel-title">
                <small>ORDER-SPECIFIC COMMUNICATION</small>
                <h2>Messages</h2>
                <p>
                  Messages belong to the Order and never alter locked terms.
                </p>
              </div>
              <div className="order-message-list">
                {orderMessages.map((m, i) => (
                  <article key={i}>
                    <span>
                      {m.side === "Buyer"
                        ? "AM"
                        : m.side === "Seller"
                          ? "VS"
                          : "IH"}
                    </span>
                    <div>
                      <b>
                        {m.side}
                        <small>{m.time}</small>
                      </b>
                      <p>{m.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="order-compose">
                <textarea
                  aria-label="Order message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write an order-related message"
                />
                <button
                  className="primary"
                  onClick={() => {
                    if (message.trim()) {
                      setOrderMessages((v) => [
                        ...v,
                        { side: "Buyer", text: message.trim(), time: "Now" },
                      ]);
                      setMessage("");
                    }
                  }}
                >
                  Send message
                </button>
              </div>
            </section>
          )}
          {tab === "documents" && (
            <section className="panel workspace-panel">
              <div className="panel-title row">
                <div>
                  <small>SHARED ORDER FILES</small>
                  <h2>Documents</h2>
                </div>
                <button
                  className="outline"
                  onClick={() =>
                    setDocuments((v) => [
                      ...v,
                      {
                        name: "Supporting document.pdf",
                        kind: "OTHER",
                        party: "Buyer",
                        state: "Uploaded",
                      },
                    ])
                  }
                >
                  ＋ Upload document
                </button>
              </div>
              <div className="document-register">
                {documents.map((d) => (
                  <article key={d.name}>
                    <i>{d.kind}</i>
                    <span>
                      <b>{d.name}</b>
                      <small>{d.party} · Order file</small>
                    </span>
                    <em>{d.state}</em>
                    <button>Download</button>
                  </article>
                ))}
              </div>
            </section>
          )}
          {tab === "shipments" && (
            <section className="panel workspace-panel">
              <div className="panel-title row">
                <div>
                  <small>PARTIAL FULFILMENT</small>
                  <h2>Shipments</h2>
                </div>
                <button
                  className="outline"
                  onClick={() => {
                    if (shipments.length < 2)
                      setShipments((v) => [
                        ...v,
                        {
                          id: "SHP-002",
                          quantity: offer.lines[1]?.quantity || 0,
                          status: "Preparing",
                          eta: "31 Aug 2026",
                          line: offer.lines[1]?.id || "",
                        },
                      ]);
                    flash("Partial shipment added");
                  }}
                >
                  ＋ Add partial shipment
                </button>
              </div>
              <div className="shipment-progress">
                <span
                  style={{
                    width: `${Math.min(100, (shipments.reduce((n, x) => n + x.quantity, 0) / totalWeight) * 100)}%`,
                  }}
                />
                <b>
                  {shipments.reduce((n, x) => n + x.quantity, 0).toFixed(1)} of{" "}
                  {totalWeight.toFixed(1)} MT allocated
                </b>
              </div>
              {shipments.map((s) => (
                <article className="shipment-card" key={s.id}>
                  <header>
                    <b>{s.id}</b>
                    <em>{s.status}</em>
                  </header>
                  <div>
                    <span>
                      <small>QUANTITY</small>
                      <b>{s.quantity.toFixed(1)} MT</b>
                    </span>
                    <span>
                      <small>ITEM</small>
                      <b>{s.line}</b>
                    </span>
                    <span>
                      <small>ESTIMATED DATE</small>
                      <b>{s.eta}</b>
                    </span>
                  </div>
                </article>
              ))}
            </section>
          )}
          {tab === "amendments" && (
            <section className="panel workspace-panel">
              <div className="panel-title row">
                <div>
                  <small>FORMAL CHANGE CONTROL</small>
                  <h2>Amendments</h2>
                </div>
                <button
                  className="outline"
                  onClick={() => {
                    setWorkspaceAmendments((v) => [
                      ...v,
                      {
                        id: `AMD-${String(v.length + 1).padStart(3, "0")}`,
                        requestedBy: "Buyer",
                        summary: "Update requested delivery contact",
                        reason:
                          "Operational contact changed after confirmation",
                        status: "Pending",
                        created: "Today · Now",
                      },
                    ]);
                    flash("Formal Amendment recorded");
                  }}
                >
                  ＋ Request Amendment
                </button>
              </div>
              {!workspaceAmendments.length ? (
                <div className="workspace-empty">
                  <b>No Amendments</b>
                  <span>The locked Order remains unchanged.</span>
                </div>
              ) : (
                workspaceAmendments.map((a) => (
                  <article className="workspace-amendment" key={a.id}>
                    <span>
                      <b>{a.id}</b>
                      <small>{a.created}</small>
                    </span>
                    <div>
                      <b>{a.summary}</b>
                      <p>{a.reason}</p>
                      <small>
                        Requested by {a.requestedBy} · Snapshot unchanged
                      </small>
                    </div>
                    <em>{a.status}</em>
                  </article>
                ))
              )}
            </section>
          )}
          {tab === "claim" && (
            <section className="panel workspace-panel">
              <div className="panel-title">
                <small>COMMERCIAL EXCEPTION</small>
                <h2>Claim</h2>
                <p>
                  Open a formal Claim while preserving the original Snapshot and
                  evidence.
                </p>
              </div>
              {!claimForm ? (
                <div className="claim-empty">
                  <span>◇</span>
                  <h3>No Claim is open</h3>
                  <p>
                    Start a traceable Claim for delivery, quantity, documents or
                    material condition.
                  </p>
                  <button
                    className="outline"
                    onClick={() => setClaimForm(true)}
                  >
                    Open a Claim
                  </button>
                </div>
              ) : (
                <div className="claim-form">
                  <label>
                    Claim reason
                    <select>
                      <option>
                        Material condition differs from agreed description
                      </option>
                      <option>Quantity discrepancy</option>
                      <option>Delivery delay</option>
                      <option>Missing or incorrect documents</option>
                    </select>
                  </label>
                  <label>
                    Details
                    <textarea
                      value={claimNote}
                      onChange={(e) => setClaimNote(e.target.value)}
                      placeholder="Describe the issue and affected items"
                    />
                  </label>
                  <button
                    className="primary"
                    disabled={!claimNote.trim()}
                    onClick={() => {
                      setStatus("Claim opened");
                      setClaimForm(false);
                      setClaimNote("");
                      flash("Claim CLM-001 opened and added to the timeline");
                    }}
                  >
                    Submit Claim
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
        <aside className="order-side">
          <section className="panel">
            <small>ORDER PARTIES</small>
            <div className="order-party">
              <b>AM</b>
              <span>
                <strong>Averon Metals GmbH</strong>
                <small>Buyer · Nadher Barham</small>
              </span>
            </div>
            <div className="order-party">
              <b>VS</b>
              <span>
                <strong>Viremont Steel BV</strong>
                <small>Supplier · Commercial desk</small>
              </span>
            </div>
          </section>
          <section className="panel">
            <small>LOCKED REFERENCES</small>
            <dl>
              <div>
                <dt>Agreement</dt>
                <dd>Formal Offer V{offer.version}</dd>
              </div>
              <div>
                <dt>Snapshot</dt>
                <dd>{snapshotRef}</dd>
              </div>
              <div>
                <dt>Negotiation</dt>
                <dd>{negotiationRef}</dd>
              </div>
            </dl>
          </section>
          <section className="panel">
            <small>DELIVERY</small>
            <dl>
              <div>
                <dt>Incoterm</dt>
                <dd>{offer.incoterm}</dd>
              </div>
              <div>
                <dt>Destination</dt>
                <dd>{offer.destination}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>{offer.payment}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
function OrderConfirmation({
  mode,
  negotiationRef,
  orderParticipants,
  offer,
  itemFor,
  availabilityConfirmed,
  toggleAvailability,
  sellerConfirmed,
  confirmSeller,
  buyerConfirmed,
  confirmBuyer,
  orderRef,
  snapshot,
  createOrder,
  amendments,
  amendmentOpen,
  setAmendmentOpen,
  amendmentSummary,
  setAmendmentSummary,
  amendmentReason,
  setAmendmentReason,
  submitAmendment,
  back,
}: {
  mode: Mode;
  negotiationRef: string;
  orderParticipants: { buyer: string; seller: string };
  offer: FormalOffer;
  itemFor: (id: string) => Stock;
  availabilityConfirmed: string[];
  toggleAvailability: (id: string) => void;
  sellerConfirmed: boolean;
  confirmSeller: () => void;
  buyerConfirmed: boolean;
  confirmBuyer: () => void;
  orderRef: string;
  snapshot: FormalOffer | null;
  createOrder: () => void;
  amendments: Amendment[];
  amendmentOpen: boolean;
  setAmendmentOpen: (v: boolean) => void;
  amendmentSummary: string;
  setAmendmentSummary: (v: string) => void;
  amendmentReason: string;
  setAmendmentReason: (v: string) => void;
  submitAmendment: () => void;
  back: () => void;
}) {
  const allAvailable = offer.lines.every((line) =>
    availabilityConfirmed.includes(line.id),
  );
  const totalWeight = offer.lines.reduce((n, x) => n + x.quantity, 0);
  const total = offer.price ? Number(offer.price) * totalWeight : 0;
  const record = snapshot || offer;
  const confirmation = nextConfirmationState({
    mode,
    allAvailable,
    sellerConfirmed,
    buyerConfirmed,
  });
  if (orderRef && snapshot)
    return (
      <OrderWorkspace
        negotiationRef={negotiationRef}
        orderRef={orderRef}
        participants={orderParticipants}
        offer={snapshot}
        itemFor={itemFor}
        initialAmendments={amendments}
        back={back}
      />
    );
  return (
    <div className="page order-confirmation-page">
      <div className="backline">
        <button onClick={back}>← Negotiation {negotiationRef}</button>
        <span>
          Formal order control · Ordinary conversation remains separate
        </span>
      </div>
      <div className="order-confirmation-head">
        <div>
          <small>PHASE 05 · INDEPENDENT CONTROL STEP</small>
          <h1>{orderRef ? `Order ${orderRef}` : "Order Confirmation"}</h1>
          <p>
            {orderRef
              ? "The order was created from a locked agreement snapshot."
              : "The commercial agreement is recorded, but no Order exists until both parties confirm this exact version."}
          </p>
        </div>
        <span className={orderRef ? "created" : "pending"}>
          {orderRef ? "✓ ORDER CREATED" : "ORDER NOT CREATED"}
        </span>
      </div>
      {!orderRef ? (
        <>
          <div className="confirmation-progress">
            <span className={allAvailable ? "done" : "active"}>
              <b>{allAvailable ? "✓" : "1"}</b> Availability
            </span>
            <i />
            <span
              className={
                sellerConfirmed ? "done" : allAvailable ? "active" : ""
              }
            >
              <b>{sellerConfirmed ? "✓" : "2"}</b> Supplier terms
            </span>
            <i />
            <span
              className={
                buyerConfirmed ? "done" : sellerConfirmed ? "active" : ""
              }
            >
              <b>{buyerConfirmed ? "✓" : "3"}</b> Buyer terms
            </span>
            <i />
            <span>
              <b>4</b> Create Order
            </span>
          </div>
          <section className="panel stock-reconfirmation">
            <div className="panel-title">
              <small>SUPPLIER RECONFIRMATION · SUBJECT TO UNSOLD</small>
              <h2>Confirm the materials are still available</h2>
              <p>
                Check every material below first. The supplier confirmation
                button unlocks only after every checkbox is selected.
              </p>
            </div>
            {offer.lines.map((l) => {
              const x = itemFor(l.id),
                checked = availabilityConfirmed.includes(l.id);
              return (
                <label key={l.id}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={mode !== "seller" || sellerConfirmed}
                    onChange={() => toggleAvailability(l.id)}
                  />
                  <span>
                    <b>
                      {x.id} · {x.product}
                    </b>
                    <small>
                      {l.quantity.toFixed(1)} MT · {x.location} · Full item
                    </small>
                  </span>
                  <em>{checked ? "✓ Available" : "Reconfirm"}</em>
                </label>
              );
            })}
          </section>
          <section className="panel final-agreement">
            <div className="panel-title row">
              <div>
                <small>FINAL AGREED VERSION · READ ONLY</small>
                <h2>Formal Offer V{offer.version}</h2>
              </div>
              <span className="read-only-chip">READ ONLY</span>
            </div>
            <OrderRecord offer={offer} itemFor={itemFor} />
            <div className="order-total">
              <span>
                <small>TOTAL QUANTITY</small>
                <b>{totalWeight.toFixed(1)} MT</b>
              </span>
              <span>
                <small>UNIFIED UNIT PRICE</small>
                <b>{offer.price ? `€${offer.price} / MT` : "On request"}</b>
              </span>
              <span>
                <small>ESTIMATED TOTAL</small>
                <b>
                  {total
                    ? `€${total.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
                    : "To be stated"}
                </b>
              </span>
            </div>
          </section>
          <div className="party-confirmations">
            <article className={sellerConfirmed ? "confirmed" : ""}>
              <span>{orderParticipants.seller.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
              <div>
                <small>SUPPLIER · {orderParticipants.seller.toUpperCase()}</small>
                <h3>
                  {sellerConfirmed
                    ? "Availability and terms confirmed"
                    : "Supplier confirmation required"}
                </h3>
                <p>
                  I confirm the checked items remain available and accept the
                  final terms above.
                </p>
              </div>
              <button
                disabled={!confirmation.supplierEnabled}
                onClick={confirmSeller}
              >
                {sellerConfirmed
                  ? "✓ Confirmed"
                  : mode !== "seller"
                    ? "Switch to Seller view"
                  : !allAvailable
                    ? "Complete availability first"
                    : "Confirm as supplier"}
              </button>
            </article>
            <article className={buyerConfirmed ? "confirmed" : ""}>
              <span>{orderParticipants.buyer.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
              <div>
                <small>BUYER · {orderParticipants.buyer.toUpperCase()}</small>
                <h3>
                  {buyerConfirmed
                    ? "Final terms confirmed"
                    : "Buyer confirmation required"}
                </h3>
                <p>
                  I accept this exact version as the immutable basis of the
                  Order.
                </p>
              </div>
              <button
                disabled={!confirmation.buyerEnabled}
                onClick={confirmBuyer}
              >
                {buyerConfirmed
                  ? "✓ Confirmed"
                  : mode !== "buyer"
                    ? "Switch to Buyer view"
                  : !sellerConfirmed
                    ? "Supplier must confirm first"
                    : "Confirm as buyer"}
              </button>
            </article>
          </div>
          <footer className="create-order-bar">
            <div>
              <b>Two confirmations create one locked commercial record</b>
              <span>
                The Order reference and agreement Snapshot are generated
                together.
              </span>
            </div>
            <button
              className="primary"
              disabled={!confirmation.createOrderEnabled}
              onClick={createOrder}
            >
              Create final Order →
            </button>
          </footer>
        </>
      ) : (
        <>
          <div className="locked-banner">
            <b>🔒 Agreement Snapshot locked</b>
            <span>
              Snapshot SNAP-IH-1042-V1 preserves the original terms. It cannot
              be edited or replaced.
            </span>
            <button onClick={() => window.print()}>⇩ Export Snapshot</button>
          </div>
          <section className="panel final-agreement snapshot">
            <div className="panel-title row">
              <div>
                <small>IMMUTABLE COMMERCIAL RECORD</small>
                <h2>{orderRef} · Original agreement</h2>
              </div>
              <span className="read-only-chip">SNAP-IH-1042-V1</span>
            </div>
            <OrderRecord offer={record} itemFor={itemFor} />
          </section>
          <section className="panel amendment-register">
            <div className="panel-title row">
              <div>
                <small>FORMAL CHANGE CONTROL</small>
                <h2>Amendment register</h2>
              </div>
              <button
                className="outline"
                onClick={() => setAmendmentOpen(!amendmentOpen)}
              >
                ＋ Request Amendment
              </button>
            </div>
            {amendmentOpen && (
              <div className="amendment-form">
                <label>
                  Requested change
                  <input
                    value={amendmentSummary}
                    onChange={(e) => setAmendmentSummary(e.target.value)}
                    placeholder="e.g. Change delivery destination"
                  />
                </label>
                <label>
                  Business reason
                  <textarea
                    value={amendmentReason}
                    onChange={(e) => setAmendmentReason(e.target.value)}
                    placeholder="Explain why this change is required"
                  />
                </label>
                <div>
                  <button onClick={() => setAmendmentOpen(false)}>
                    Cancel
                  </button>
                  <button
                    className="primary"
                    disabled={
                      !amendmentSummary.trim() || !amendmentReason.trim()
                    }
                    onClick={submitAmendment}
                  >
                    Submit formal Amendment
                  </button>
                </div>
              </div>
            )}
            {!amendments.length ? (
              <div className="empty-amendments">
                <b>No Amendments recorded</b>
                <span>
                  The original Order remains in force without changes.
                </span>
              </div>
            ) : (
              amendments.map((a) => (
                <article key={a.id}>
                  <span>
                    <b>{a.id}</b>
                    <small>{a.created}</small>
                  </span>
                  <div>
                    <b>{a.summary}</b>
                    <p>{a.reason}</p>
                    <small>
                      Requested by {a.requestedBy} · Original Snapshot unchanged
                    </small>
                  </div>
                  <em>{a.status}</em>
                </article>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
function OrderRecord({
  offer,
  itemFor,
}: {
  offer: FormalOffer;
  itemFor: (id: string) => Stock;
}) {
  return (
    <>
      <div className="order-lines">
        <div>
          <b>Material</b>
          <b>Quantity</b>
          <b>Unit price</b>
        </div>
        {offer.lines.map((l) => {
          const x = itemFor(l.id);
          return (
            <div key={l.id}>
              <span>
                <b>{x.id}</b>
                <small>
                  {x.product} · {x.grade}
                </small>
              </span>
              <strong>{l.quantity.toFixed(1)} MT</strong>
              <strong>
                {offer.price ? `€${offer.price} / MT` : "On request"}
              </strong>
            </div>
          );
        })}
      </div>
      <div className="order-terms">
        <span>
          <small>INCOTERM</small>
          <b>{offer.incoterm}</b>
        </span>
        <span>
          <small>DESTINATION</small>
          <b>{offer.destination}</b>
        </span>
        <span>
          <small>PAYMENT</small>
          <b>{offer.payment}</b>
        </span>
        <span>
          <small>AGREED NOTE</small>
          <b>{offer.note}</b>
        </span>
      </div>
    </>
  );
}
function Negotiate({
  mode,
  ids,
  record,
  remove: toggleSelection,
  go,
  flash,
}: {
  mode: Mode;
  ids: string[];
  record?: NegotiationRecord;
  remove: (x: string) => void;
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const viewMode = mode;
  const selectedItems = stock.filter((x) => ids.includes(x.id));
  const remove = (id: string) => {
    const item = stock.find((x) => x.id === id);
    if (item?.bundleId) {
      flash(
        `${item.bundleId} is a locked lot. Its items cannot be removed individually.`,
      );
      return;
    }
    toggleSelection(id);
  };
  const [intent, setIntent] = useState<"offer" | "question" | null>(
    record?.status === "Draft inquiry"
      ? null
      : record
        ? record.version
          ? "offer"
          : "question"
        : null,
  );
  const [stage, setStage] = useState<"inquiry" | "workspace">(
    record?.status === "Draft inquiry"
      ? "inquiry"
      : record
        ? "workspace"
        : "inquiry",
  );
  const [lines, setLinesState] = useState<OfferLine[]>(() =>
    normalizeLotLines(
      selectedItems.map((x) => ({ id: x.id, quantity: x.weight })),
    ),
  );
  const setLines = (
    next: OfferLine[] | ((current: OfferLine[]) => OfferLine[]),
  ) =>
    setLinesState((current) =>
      normalizeLotLines(typeof next === "function" ? next(current) : next),
    );
  const [price, setPrice] = useState("");
  const [incoterm, setIncoterm] = useState("FCA"),
    [destination, setDestination] = useState("Hamburg warehouse, Germany"),
    [payment, setPayment] = useState("30% advance / 70% before dispatch"),
    [validUntil, setValidUntil] = useState("2026-08-12"),
    [notes, setNotes] = useState(
      "Please reconfirm availability and packing condition.",
    ),
    [requestPhotos, setRequestPhotos] = useState(true),
    [requestCertificates, setRequestCertificates] = useState(true);
  const [status, setStatus] = useState(
      record?.status || "Awaiting seller response",
    ),
    [tab, setTab] = useState<"conversation" | "history" | "files">(
      "conversation",
    ),
    [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      side: "Seller",
      text: "Thank you for the detailed inquiry. We are checking the two coils with the warehouse.",
      time: "10:18",
    },
    {
      side: "Buyer",
      text: "Please also confirm whether loading photos can be provided.",
      time: "10:24",
    },
  ]);
  const initialOffers = useMemo<FormalOffer[]>(
    () =>
      record?.version
        ? Array.from({ length: record.version }, (_, i) => ({
            id: i + 1,
            side: i % 2 ? "Seller" : "Buyer",
            version: i + 1,
            status:
              i === record.version - 1
                ? record.orderStage
                  ? "Accepted"
                  : "Pending"
                : "Superseded",
            lines: normalizeLotLines(
              selectedItems.map((x) => ({ id: x.id, quantity: x.weight })),
            ),
            price: String(612 + i * 8),
            incoterm: "FCA",
            destination: "Hamburg warehouse, Germany",
            payment: "30% advance / 70% before dispatch",
            validUntil: "2026-08-12",
            note: i
              ? "Updated commercial terms after availability review."
              : "Please reconfirm availability and packing condition.",
          }))
        : [],
    [record?.ref],
  );
  const [offers, setOffers] = useState<FormalOffer[]>(initialOffers),
    [editing, setEditing] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(
      Boolean(record?.orderStage),
    ),
    [availabilityConfirmed, setAvailabilityConfirmed] = useState<string[]>(
      record?.orderStage === "Order" ? ids : [],
    ),
    [sellerConfirmed, setSellerConfirmed] = useState(
      record?.orderStage === "Order",
    ),
    [buyerConfirmed, setBuyerConfirmed] = useState(
      record?.orderStage === "Order",
    );
  const [orderRef, setOrderRef] = useState(
      record?.orderStage === "Order" ? record.orderRef || "" : "",
    ),
    [snapshot, setSnapshot] = useState<FormalOffer | null>(() =>
      record?.orderStage === "Order"
        ? initialOffers[initialOffers.length - 1] || null
        : null,
    ),
    [amendments, setAmendments] = useState<Amendment[]>([]),
    [amendmentOpen, setAmendmentOpen] = useState(false),
    [amendmentSummary, setAmendmentSummary] = useState(""),
    [amendmentReason, setAmendmentReason] = useState("");
  const [recordSync, setRecordSync] = useState<
      "loading" | "saved" | "saving" | "offline"
    >(record ? "loading" : "saved"),
    [persistTick, setPersistTick] = useState(0);
  const persistenceReady = useRef(false);
  useEffect(() => {
    if (!record) return;
    let cancelled = false;
    fetch(`/api/commercial-records?ref=${encodeURIComponent(record.ref)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ record: stored }) => {
        if (cancelled) return;
        const data = stored?.payload;
        if (data) {
          setIntent(data.intent);
          setStage(data.stage);
          setLinesState(data.lines || []);
          setPrice(data.price || "");
          setIncoterm(data.incoterm || "FCA");
          setDestination(data.destination || "");
          setPayment(data.payment || "");
          setValidUntil(data.validUntil || "");
          setNotes(data.notes || "");
          setStatus(data.status || record.status);
          setMessages(data.messages || []);
          setOffers(data.offers || []);
          setAvailabilityConfirmed(
            data.availabilityConfirmed ||
              (record.orderStage === "Order" ? ids : []),
          );
          setSellerConfirmed(
            Boolean(data.sellerConfirmed || record.orderStage === "Order"),
          );
          setBuyerConfirmed(
            Boolean(data.buyerConfirmed || record.orderStage === "Order"),
          );
          setOrderRef(
            data.orderRef ||
              (record.orderStage === "Order" ? record.orderRef || "" : ""),
          );
          setSnapshot(
            data.snapshot ||
              (record.orderStage === "Order"
                ? initialOffers[initialOffers.length - 1] || null
                : null),
          );
          setAmendments(data.amendments || []);
          setConfirmationOpen(
            Boolean(data.confirmationOpen || record.orderStage),
          );
        }
        persistenceReady.current = true;
        setRecordSync("saved");
        setPersistTick((x) => x + 1);
      })
      .catch(() => {
        persistenceReady.current = true;
        setRecordSync("offline");
      });
    return () => {
      cancelled = true;
    };
  }, [record?.ref]);
  useEffect(() => {
    if (!record || !persistenceReady.current) return;
    setRecordSync("saving");
    const timer = setTimeout(() => {
      const payload = {
        intent,
        stage,
        lines,
        price,
        incoterm,
        destination,
        payment,
        validUntil,
        notes,
        status,
        messages,
        offers,
        availabilityConfirmed,
        sellerConfirmed,
        buyerConfirmed,
        orderRef,
        snapshot,
        amendments,
        confirmationOpen,
      };
      fetch("/api/commercial-records", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ref: record.ref,
          buyer: record.buyer,
          seller: record.seller,
          role: "Shared",
          payload,
        }),
      })
        .then((r) => {
          if (!r.ok) throw new Error();
          setRecordSync("saved");
        })
        .catch(() => setRecordSync("offline"));
    }, 350);
    return () => clearTimeout(timer);
  }, [
    record?.ref,
    persistTick,
    intent,
    stage,
    lines,
    price,
    incoterm,
    destination,
    payment,
    validUntil,
    notes,
    status,
    messages,
    offers,
    availabilityConfirmed,
    sellerConfirmed,
    buyerConfirmed,
    orderRef,
    snapshot,
    amendments,
    confirmationOpen,
  ]);
  const itemFor = (id: string) => stock.find((x) => x.id === id)!;
  const addItem = () => {
    const next = stock.find((x) => !lines.some((l) => l.id === x.id));
    if (next) setLines((v) => [...v, { id: next.id, quantity: next.weight }]);
  };
  const submitInquiry = () => {
    const first: FormalOffer = {
      id: 1,
      side: viewMode === "buyer" ? "Buyer" : "Seller",
      version: 1,
      status: "Pending",
      lines: lines.map((x) => ({ ...x })),
      price,
      incoterm,
      destination,
      payment,
      validUntil,
      note: notes,
    };
    setOffers([first]);
    setStage("workspace");
    flash(
      `Formal ${viewMode === "buyer" ? "inquiry sent to the seller" : "offer sent to the buyer"}`,
    );
  };
  const askQuestion = () => {
    setOffers([]);
    setMessages([
      {
        side: "Buyer",
        text: "Could you confirm the exact packing condition and provide current loading photos for these items?",
        time: "Now",
      },
    ]);
    setStage("workspace");
    setIntent("question");
    flash("Question thread opened — no Formal Offer was created");
  };
  const counter = () => {
    const latest = offers[offers.length - 1];
    setLines(latest.lines.map((x) => ({ ...x })));
    setPrice(latest.price ? String(Number(latest.price) + 12) : "635");
    setIncoterm(latest.incoterm);
    setDestination(latest.destination);
    setPayment(latest.payment);
    setValidUntil("2026-08-14");
    setNotes("Counteroffer based on confirmed availability and loading costs.");
    setEditing(true);
  };
  const saveCounter = () => {
    setOffers((v) => [
      ...v.map((o) =>
        o.status === "Pending" ? { ...o, status: "Superseded" as const } : o,
      ),
      {
        id: Date.now(),
        side: viewMode === "buyer" ? "Buyer" : "Seller",
        version: v.length + 1,
        status: "Pending",
        lines: lines.map((x) => ({ ...x })),
        price,
        incoterm,
        destination,
        payment,
        validUntil,
        note: notes,
      },
    ]);
    setEditing(false);
    setStatus(`Counteroffer sent by ${viewMode}`);
    flash("Counteroffer recorded as a formal offer");
  };
  const decide = (decision: "Accepted" | "Rejected") => {
    setOffers((v) =>
      v.map((o, i) => (i === v.length - 1 ? { ...o, status: decision } : o)),
    );
    setStatus(
      decision === "Accepted"
        ? "Agreement reached · Order not created"
        : "Offer rejected",
    );
    setConfirmationOpen(decision === "Accepted");
    flash(
      decision === "Accepted"
        ? "Agreement recorded — Order Confirmation is now required"
        : "Offer rejected and recorded in history",
    );
  };
  const toggleAvailability = (id: string) =>
    setAvailabilityConfirmed((v) =>
      v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
    );
  const createOrder = () => {
    const finalOffer = {
        ...activeOffer,
        lines: activeOffer.lines.map((x) => ({ ...x })),
      },
      nextOrderRef =
        record?.orderRef ||
        `IH-ORD-2026-${record?.ref.split("-").pop() || "NEW"}`;
    setSnapshot(finalOffer);
    setOrderRef(nextOrderRef);
    setStatus("Order confirmed");
    flash(`Order ${nextOrderRef} created · agreement snapshot locked`);
  };
  const submitAmendment = () => {
    if (!amendmentSummary.trim() || !amendmentReason.trim()) return;
    setAmendments((v) => [
      ...v,
      {
        id: `AMD-${String(v.length + 1).padStart(3, "0")}`,
        requestedBy: "Buyer",
        summary: amendmentSummary.trim(),
        reason: amendmentReason.trim(),
        status: "Pending",
        created: "Today · Now",
      },
    ]);
    setAmendmentSummary("");
    setAmendmentReason("");
    setAmendmentOpen(false);
    flash(
      "Formal amendment request recorded without changing the locked order",
    );
  };
  const sendMessage = () => {
    if (!message.trim()) return;
    setMessages((v) => [
      ...v,
      {
        side: viewMode === "buyer" ? "Buyer" : "Seller",
        text: message.trim(),
        time: "Now",
      },
    ]);
    setMessage("");
  };
  const openIncomingSellerNegotiation = () => {
    const incoming: FormalOffer = {
      id: 1,
      side: "Buyer",
      version: 1,
      status: "Pending",
      lines: lines.map((x) => ({ ...x })),
      price: "612",
      incoterm: "FCA",
      destination: "Hamburg warehouse, Germany",
      payment: "30% advance / 70% before dispatch",
      validUntil: "2026-08-12",
      note: "Please reconfirm availability and packing condition.",
    };
    setOffers([incoming]);
    setIntent("offer");
    setStage("workspace");
    setStatus("Awaiting seller response");
  };
  if (!selectedItems.length && !lines.length)
    return (
      <div className="page no-selection">
        <h1>No items selected</h1>
        <p>Select one or more stock items before starting a negotiation.</p>
        <button className="primary" onClick={() => go("market")}>
          Discover stock
        </button>
      </div>
    );
  if (viewMode === "seller" && !intent)
    return (
      <div className="page">
        <div className="intro">
          <div>
            <small>SELLER NEGOTIATIONS</small>
            <h1>Incoming negotiations</h1>
            <p>Buyer inquiries requiring a response from your company.</p>
          </div>
          <span className="phase-chip">SELLER VIEW</span>
        </div>
        <section className="panel seller-negotiation-index">
          <button onClick={openIncomingSellerNegotiation}>
            <span>
              <small>IH-NG-1042 · BUYER INQUIRY</small>
              <b>Averon Metals GmbH</b>
              <em>
                2 items ·{" "}
                {lines.reduce((sum, line) => sum + line.quantity, 0).toFixed(1)}{" "}
                MT
              </em>
            </span>
            <span>
              <small>STATUS</small>
              <b>Awaiting your response</b>
              <em>Latest Formal Offer V1 · 12 min ago</em>
            </span>
            <strong>Review inquiry →</strong>
          </button>
        </section>
      </div>
    );
  if (!intent)
    return (
      <div className="page intent-page">
        <div className="backline">
          <button onClick={() => go("market")}>← Back to selected stock</button>
          <span>
            {lines.length} full items ·{" "}
            {lines.reduce((n, x) => n + x.quantity, 0).toFixed(1)} MT attached
          </span>
        </div>
        <div className="intro">
          <div>
            <small>PHASE 02 · START A COMMERCIAL CONVERSATION</small>
            <h1>What would you like to do?</h1>
            <p>
              The same selected physical items remain attached whichever route
              you choose.
            </p>
          </div>
        </div>
        <div className="intent-cards">
          <button onClick={() => setIntent("offer")}>
            <i>€</i>
            <span>
              <small>FORMAL COMMERCIAL ROUTE</small>
              <h2>Send Offer</h2>
              <p>
                Propose one price for the complete selection and define
                delivery, payment and validity terms.
              </p>
              <b>Build formal inquiry →</b>
            </span>
          </button>
          <button onClick={askQuestion}>
            <i>?</i>
            <span>
              <small>QUESTION-FIRST ROUTE</small>
              <h2>Ask a Question</h2>
              <p>
                Start an ordinary conversation about packing, photos,
                certificates or availability before offering terms.
              </p>
              <b>Open conversation →</b>
            </span>
          </button>
        </div>
        <div className="intent-note">
          <b>Nothing creates an Order.</b>
          <span>
            Both routes begin a negotiation. Every item remains Subject to
            unsold until seller reconfirmation.
          </span>
        </div>
      </div>
    );
  if (stage === "inquiry")
    return (
      <div className="page phase-four">
        <div className="backline">
          <button onClick={() => go("market")}>← Edit selection</button>
          <span>Draft inquiry · Nothing has been sent</span>
        </div>
        <div className="intro">
          <div>
            <small>NEW INQUIRY</small>
            <h1>Request specific materials and terms</h1>
            <p>
              Every selected item is requested in full. Any quantity exception
              can be discussed in the conversation.
            </p>
          </div>
          <span className="phase-chip">STEP 1 OF 2</span>
        </div>
        <section className="panel inquiry-builder">
          <div className="panel-title row">
            <div>
              <small>LINE ITEMS</small>
              <h2>{lines.length} selected materials · Full items</h2>
            </div>
            <button className="outline" onClick={addItem}>
              ＋ Add material
            </button>
          </div>
          {lines.map((line) => {
            const x = itemFor(line.id);
            return (
              <div className="offer-line-editor full-item" key={line.id}>
                <div>
                  <b>
                    {x.id} · {x.product}
                  </b>
                  <small>
                    {x.grade} · {x.thickness || "—"} × {x.width} mm ·{" "}
                    {x.location}
                  </small>
                </div>
                <div className="full-quantity">
                  <small>FULL ITEM QUANTITY</small>
                  <b>{x.weight.toFixed(1)} MT</b>
                  <span>Entire item included</span>
                </div>
                <button
                  className="remove-line"
                  onClick={() => {
                    setLines((v) => v.filter((l) => l.id !== x.id));
                    remove(x.id);
                  }}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <div className="quantity-exception">
            <b>Need a quantity exception?</b>
            <span>
              Request it in the conversation after sending the inquiry. The
              formal inquiry assumes every selected item is sold in full.
            </span>
          </div>
        </section>
        <section className="panel inquiry-terms">
          <div className="panel-title">
            <small>COMMERCIAL & DELIVERY TERMS</small>
            <h2>Inquiry details</h2>
          </div>
          <div className="form-grid">
            <label className="unified-price">
              Proposed price for all selected material / MT{" "}
              <small>Optional</small>
              <div className="price-input">
                <span>€</span>
                <input
                  inputMode="decimal"
                  value={price}
                  placeholder="On request"
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <em>
                One unit price applies to the full{" "}
                {lines.reduce((n, x) => n + x.quantity, 0).toFixed(1)} MT
                selection.
              </em>
            </label>
            <label>
              Incoterm
              <select
                value={incoterm}
                onChange={(e) => setIncoterm(e.target.value)}
              >
                <option>EXW</option>
                <option>FCA</option>
                <option>FOB</option>
                <option>CFR</option>
                <option>CIF</option>
                <option>DAP</option>
              </select>
            </label>
            <label>
              Delivery destination
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </label>
            <label>
              Payment method
              <select
                value={payment}
                onChange={(e) => setPayment(e.target.value)}
              >
                <option>30% advance / 70% before dispatch</option>
                <option>10% advance / 90% before loading</option>
                <option>20% advance / 80% before dispatch</option>
                <option>50% advance / 50% before dispatch</option>
                <option>100% payment before loading</option>
                <option>Irrevocable letter of credit · at sight</option>
                <option>Confirmed letter of credit · at sight</option>
                <option>Cash against documents (CAD)</option>
                <option>Documents against payment (D/P)</option>
                <option>Standby letter of credit (SBLC)</option>
                <option>Open account · 15 days</option>
                <option>Open account · 30 days</option>
                <option>Open account · 60 days</option>
                <option>Other · specify in notes</option>
              </select>
            </label>
            <label>
              Inquiry valid until
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </label>
            <label className="wide">
              Notes
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            <div className="wide request-checks">
              <label>
                <input
                  type="checkbox"
                  checked={requestPhotos}
                  onChange={(e) => setRequestPhotos(e.target.checked)}
                />{" "}
                Request current material and loading photos
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={requestCertificates}
                  onChange={(e) => setRequestCertificates(e.target.checked)}
                />{" "}
                Request mill test certificates
              </label>
            </div>
          </div>
        </section>
        <div className="inquiry-submit">
          <div>
            <b>
              {lines.reduce((n, x) => n + x.quantity, 0).toFixed(1)} MT ·{" "}
              {lines.length} full items
            </b>
            <span>
              {price
                ? `Unified proposed price €${price} / MT`
                : `Price on request`}{" "}
              · Subject to seller confirmation and unsold
            </span>
          </div>
          <button
            className="primary"
            disabled={!lines.length || !destination || !validUntil}
            onClick={submitInquiry}
          >
            Review & send inquiry →
          </button>
        </div>
      </div>
    );
  if (intent === "question" && stage === "workspace")
    return (
      <div className="page negotiation-workspace">
        <div className="backline">
          <button onClick={() => go("negotiations")}>← Negotiations</button>
          <span>
            {record?.ref || "Draft"} · Question thread · No Formal Offer
          </span>
        </div>
        <div className="intro">
          <div>
            <small>ORDINARY QUESTION THREAD</small>
            <h1>Material question</h1>
            <p>
              {lines.length} items are attached for context. This conversation
              does not create or modify a commercial offer.
            </p>
          </div>
          <button
            className="primary"
            onClick={() => {
              setIntent("offer");
              setStage("inquiry");
            }}
          >
            Create a Formal Offer →
          </button>
        </div>
        <section className="panel chat-thread">
          {messages.map((m, i) => (
            <div className="chat-message buyer" key={i}>
              <span>AM</span>
              <div>
                <b>
                  {m.side}
                  <small>{m.time}</small>
                </b>
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </section>
        <div className="chat-compose">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about packing, photos, certificates or availability"
          />
          <div>
            <button onClick={() => flash("Simulated attachment added")}>
              ⌕ Attach file · Simulated
            </button>
            <span>Discussion only</span>
            <button className="primary" onClick={sendMessage}>
              Send question
            </button>
          </div>
        </div>
      </div>
    );
  const activeOffer = offers[offers.length - 1];
  if (confirmationOpen)
    return (
      <OrderConfirmation
        mode={mode}
        negotiationRef={record?.ref || "New negotiation"}
        orderParticipants={{
          buyer: record?.buyer || "Averon Metals GmbH",
          seller: record?.seller || selectedItems[0]?.supplier || "Supplier",
        }}
        offer={activeOffer}
        itemFor={itemFor}
        availabilityConfirmed={availabilityConfirmed}
        toggleAvailability={toggleAvailability}
        sellerConfirmed={sellerConfirmed}
        confirmSeller={() => {
          setSellerConfirmed(true);
          flash("Supplier confirmed availability and final terms");
        }}
        buyerConfirmed={buyerConfirmed}
        confirmBuyer={() => {
          setBuyerConfirmed(true);
          flash("Buyer confirmed the final terms");
        }}
        orderRef={orderRef}
        snapshot={snapshot}
        createOrder={createOrder}
        amendments={amendments}
        amendmentOpen={amendmentOpen}
        setAmendmentOpen={setAmendmentOpen}
        amendmentSummary={amendmentSummary}
        setAmendmentSummary={setAmendmentSummary}
        amendmentReason={amendmentReason}
        setAmendmentReason={setAmendmentReason}
        submitAmendment={submitAmendment}
        back={() => setConfirmationOpen(false)}
      />
    );
  return (
    <div className="page negotiation-workspace">
      <div className="negotiation-top">
        <div>
          <button onClick={() => go("negotiations")}>← Negotiations</button>
          <small>{record?.ref || "NEW NEGOTIATION"} · Started today</small>
          <h1>
            {record
              ? `${record.buyer} ↔ ${record.seller}`
              : "Averon Metals ↔ Supplier"}
          </h1>
          <p>
            {activeOffer.lines.length} full line items ·{" "}
            {activeOffer.lines.reduce((n, x) => n + x.quantity, 0).toFixed(1)}{" "}
            MT · Valid until {activeOffer.validUntil}
          </p>
        </div>
        <div>
          <span
            className={`neg-status ${status.includes("Agreement reached") ? "agreed" : ""}`}
          >
            {status}
          </span>
          <span className={`record-sync ${recordSync}`}>
            {recordSync === "saving"
              ? "Saving…"
              : recordSync === "offline"
                ? "Offline · retry when connected"
                : "✓ Shared record saved"}
          </span>
          <button className="outline" onClick={() => window.print()}>
            ⇩ Export transcript PDF
          </button>
          <button
            className="outline"
            onClick={() => flash("Negotiation actions opened")}
          >
            •••
          </button>
        </div>
      </div>
      <div className="separation-note">
        <b>Commercial terms stay in formal offer blocks.</b>
        <span>
          Messages can discuss quantity exceptions, but never change the active
          offer.
        </span>
      </div>
      <div className="record-lanes">
        <div>
          <b>▤ FORMAL COMMERCIAL RECORD</b>
          <span>
            Versioned offers only · changes price, materials and terms
          </span>
        </div>
        <i>SEPARATE RECORDS</i>
        <div>
          <b>◌ ORDINARY CONVERSATION</b>
          <span>Questions and discussion only · never changes an offer</span>
        </div>
      </div>
      <div className="negotiation-shell">
        <main className="deal-stream">
          <div className="stream-label">
            <span>FORMAL COMMERCIAL RECORD</span>
            <i />
          </div>
          {offers.map((o) => (
            <article
              className={`formal-offer ${o.status.toLowerCase()}`}
              key={o.id}
            >
              <header>
                <div>
                  <span>FORMAL OFFER · V{o.version}</span>
                  <h2>
                    {o.side} {o.version === 1 ? "inquiry" : "counteroffer"}
                  </h2>
                </div>
                <b>{o.status}</b>
              </header>
              <div className="offer-table">
                <div className="offer-table-head">
                  <b>Material</b>
                  <b>Full item quantity</b>
                </div>
                {o.lines.map((l) => {
                  const x = itemFor(l.id);
                  return (
                    <div key={l.id}>
                      <span>
                        <b>{x.id}</b>
                        <small>
                          {x.product} · {x.grade}
                        </small>
                      </span>
                      <strong>{l.quantity.toFixed(1)} MT · Full item</strong>
                    </div>
                  );
                })}
              </div>
              <div className="unified-offer-price">
                <span>
                  <small>UNIFIED PRICE · ALL SELECTED MATERIAL</small>
                  <b>{o.price ? `€${o.price} / MT` : "Price on request"}</b>
                </span>
                <em>
                  {o.price
                    ? `Estimated total €${(Number(o.price) * o.lines.reduce((n, x) => n + x.quantity, 0)).toLocaleString("en-US", { maximumFractionDigits: 0 })}`
                    : "Applies to the complete selected quantity"}
                </em>
              </div>
              <div className="offer-facts">
                <span>
                  <small>INCOTERM</small>
                  <b>{o.incoterm}</b>
                </span>
                <span>
                  <small>DESTINATION</small>
                  <b>{o.destination}</b>
                </span>
                <span>
                  <small>PAYMENT</small>
                  <b>{o.payment}</b>
                </span>
                <span>
                  <small>VALID UNTIL</small>
                  <b>{o.validUntil}</b>
                </span>
              </div>
              <p>{o.note}</p>
              {o.status === "Pending" &&
                !editing &&
                (canRespondToOffer(mode, o.side) ? (
                  <footer>
                    <button className="accept" onClick={() => decide("Accepted")}>
                      ✓ Accept offer
                    </button>
                    <button onClick={counter}>⇄ Counteroffer</button>
                    <button className="reject" onClick={() => decide("Rejected")}>
                      Reject
                    </button>
                  </footer>
                ) : (
                  <footer className="awaiting-party">
                    Your offer is locked while the other party reviews it.
                  </footer>
                ))}
            </article>
          ))}
          {editing && (
            <section className="panel counter-editor">
              <div className="panel-title row">
                <div>
                  <small>NEW FORMAL VERSION</small>
                  <h2>Edit counteroffer</h2>
                </div>
                <button onClick={() => setEditing(false)}>Cancel</button>
              </div>
              {lines.map((l) => {
                const x = itemFor(l.id);
                return (
                  <div className="counter-line full-item" key={l.id}>
                    <span>
                      <b>
                        {x.id} · {x.product}
                      </b>
                      <small>{x.grade} · Entire item included</small>
                    </span>
                    <strong>{x.weight.toFixed(1)} MT</strong>
                    <button
                      onClick={() =>
                        setLines((v) => v.filter((y) => y.id !== l.id))
                      }
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
              <button className="add-counter-line" onClick={addItem}>
                ＋ Add line item
              </button>
              <div className="form-grid">
                <label className="wide unified-price-field">
                  Unified price for all material / MT
                  <div className="price-input">
                    <span>€</span>
                    <input
                      inputMode="decimal"
                      value={price}
                      placeholder="On request"
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                  <em>
                    One price applies to all{" "}
                    {lines.reduce((n, x) => n + x.quantity, 0).toFixed(1)} MT in
                    this formal version.
                  </em>
                </label>
                <label>
                  Incoterm
                  <select
                    value={incoterm}
                    onChange={(e) => setIncoterm(e.target.value)}
                  >
                    <option>EXW</option>
                    <option>FCA</option>
                    <option>FOB</option>
                    <option>CIF</option>
                    <option>DAP</option>
                  </select>
                </label>
                <label>
                  Valid until
                  <input
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                  />
                </label>
                <label className="wide">
                  Commercial note
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
              </div>
              <button className="primary publish-offer" onClick={saveCounter}>
                Send formal counteroffer
              </button>
            </section>
          )}
          <div className="stream-label chat-label">
            <span>ORDINARY CONVERSATION</span>
            <i />
          </div>
          <section className="chat-thread">
            {messages.map((m, i) => (
              <div className={`chat-message ${m.side.toLowerCase()}`} key={i}>
                <span>{m.side === "Buyer" ? "AM" : "VS"}</span>
                <div>
                  <b>
                    {m.side}
                    <small>{m.time}</small>
                  </b>
                  <p>{m.text}</p>
                </div>
              </div>
            ))}
          </section>
          <div className="chat-compose">
            <textarea
              aria-label="Ordinary chat message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Discuss questions or quantity exceptions — this will not modify the formal offer"
            />
            <div>
              <button onClick={() => flash("Attachment added to message")}>
                ⌕ Attach file
              </button>
              <span>Discussion only</span>
              <button className="primary" onClick={sendMessage}>
                Send message
              </button>
            </div>
          </div>
        </main>
        <aside className="deal-sidebar">
          <nav>
            {(["conversation", "history", "files"] as const).map((x) => (
              <button
                className={tab === x ? "active" : ""}
                onClick={() => setTab(x)}
                key={x}
              >
                {x === "conversation"
                  ? "Summary"
                  : x === "history"
                    ? "History"
                    : "Files"}
              </button>
            ))}
          </nav>
          {tab === "conversation" && (
            <>
              <section>
                <small>NEGOTIATION STATUS</small>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option>Awaiting seller response</option>
                  <option>Under review</option>
                  <option>Counteroffer sent</option>
                  <option>Agreement reached</option>
                  <option>Closed — no agreement</option>
                </select>
                <div className="summary-row">
                  <span>Current formal version</span>
                  <b>V{activeOffer.version}</b>
                </div>
                <div className="summary-row">
                  <span>Full selected quantity</span>
                  <b>
                    {activeOffer.lines
                      .reduce((n, x) => n + x.quantity, 0)
                      .toFixed(1)}{" "}
                    MT
                  </b>
                </div>
                <div className="summary-row">
                  <span>Unified price</span>
                  <b>
                    {activeOffer.price
                      ? `€${activeOffer.price} / MT`
                      : "On request"}
                  </b>
                </div>
                <div className="summary-row">
                  <span>Participants</span>
                  <b>4</b>
                </div>
              </section>
              <section>
                <small>REQUESTED EVIDENCE</small>
                <p>✓ Current material photos</p>
                <p>✓ Mill test certificates</p>
              </section>
            </>
          )}
          {tab === "history" && (
            <section className="history-list">
              <small>FULL CHANGE HISTORY</small>
              {offers
                .slice()
                .reverse()
                .map((o, i) => (
                  <div key={o.id}>
                    <i>{i === 0 ? "●" : "○"}</i>
                    <span>
                      <b>
                        Offer V{o.version} · {o.status}
                      </b>
                      <small>
                        {o.side} changed the selected items, unified price or
                        terms · Today
                      </small>
                    </span>
                  </div>
                ))}
              <div>
                <i>○</i>
                <span>
                  <b>Inquiry created</b>
                  <small>
                    {selectedItems.length} full materials selected · Today
                  </small>
                </span>
              </div>
            </section>
          )}
          {tab === "files" && (
            <section className="file-list">
              <small>FILES & ATTACHMENTS</small>
              {[
                "Material_photos_July.zip",
                "MTC_DX51D_Z275.pdf",
                "Packing-list-draft.xlsx",
              ].map((f, i) => (
                <button key={f}>
                  <i>{i === 0 ? "ZIP" : i === 1 ? "PDF" : "XLS"}</i>
                  <span>
                    <b>{f}</b>
                    <small>
                      {i === 0
                        ? "Seller · 18.4 MB"
                        : "Buyer workspace · 240 KB"}
                    </small>
                  </span>
                  <em>⇩</em>
                </button>
              ))}
              <button
                className="upload"
                onClick={() => flash("Attachment picker opened")}
              >
                ＋ Add attachment
              </button>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
const sellerLists = [
  {
    name: "Benelux coated surplus · July",
    items: 28,
    weight: "342.8",
    status: "Published",
    access: "2 custom channels",
    views: 184,
    inquiries: 12,
    expires: "31 Aug 2026",
    updated: "18 min ago",
  },
  {
    name: "CRC & pickled export selection",
    items: 21,
    weight: "286.4",
    status: "Published",
    access: "Public",
    views: 327,
    inquiries: 19,
    expires: "15 Aug 2026",
    updated: "Today",
  },
  {
    name: "Mixed full-bundle opportunities",
    items: 14,
    weight: "198.2",
    status: "Published",
    access: "7 specific companies",
    views: 71,
    inquiries: 6,
    expires: "28 Jul 2026",
    updated: "Today",
  },
  {
    name: "Stainless sheets · North Europe",
    items: 12,
    weight: "94.7",
    status: "Hidden",
    access: "MENA Export Buyers",
    views: 89,
    inquiries: 4,
    expires: "Paused",
    updated: "Yesterday",
  },
  {
    name: "Long products clearance",
    items: 17,
    weight: "231.0",
    status: "Draft",
    access: "Not distributed",
    views: 0,
    inquiries: 0,
    expires: "Not set",
    updated: "Yesterday",
  },
  {
    name: "Non-ferrous trial lots",
    items: 9,
    weight: "63.5",
    status: "Published",
    access: "Private link",
    views: 46,
    inquiries: 3,
    expires: "05 Aug 2026",
    updated: "2 days ago",
  },
];
function stockChannels(item: Stock) {
  const index = stock.findIndex((x) => x.id === item.id);
  const channels: string[] = [];
  if (index % 2 === 0 || index % 7 === 0) channels.push("Public List");
  if (index % 3 === 0) channels.push("MENA export");
  if (index % 5 === 0) channels.push("Automotive processors");
  if (index % 8 === 0) channels.push("Tube & profile buyers");
  return channels.length ? channels : ["Public List"];
}

function SellerLists({
  go,
  flash,
}: {
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const [channel, setChannel] = useState("All channels");
  const [family, setFamily] = useState("All families");
  const [availability, setAvailability] = useState("All availability");
  const [checked, setChecked] = useState<string[]>([]);
  const [identity, setIdentity] = useState<
    Record<string, "Visible" | "Hidden until agreement">
  >({});
  const filtered = stock.filter(
    (item) =>
      (channel === "All channels" || stockChannels(item).includes(channel)) &&
      (family === "All families" || item.family === family) &&
      (availability === "All availability" ||
        item.availability === availability),
  );
  const toggle = (id: string) =>
    setChecked((current) => toggleCommercialSelection(current, id));
  const setPublicIdentity = (
    item: Stock,
    value: "Visible" | "Hidden until agreement",
  ) => {
    setIdentity((current) => ({ ...current, [item.id]: value }));
    flash(
      value === "Visible"
        ? "Seller identity is visible on the Public List"
        : "Seller identity will remain hidden on the Public List until agreement",
    );
  };
  return (
    <div className="page seller-page">
      <div className="intro">
        <div>
          <small>COMPANY INVENTORY</small>
          <h1>My stock</h1>
          <p>
            The same item-table structure used in Discover Stock, with
            seller-only commercial controls.
          </p>
        </div>
        <div>
          <button className="outline" onClick={() => go("channels")}>
            ◉ Manage sales channels
          </button>
          <button className="primary" onClick={() => go("importStock")}>
            ＋ Import stock
          </button>
        </div>
      </div>
      <div className="inventory-filterbar">
        <div>
          <label>
            Sales channel
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              <option>All channels</option>
              <option>Public List</option>
              <option>MENA export</option>
              <option>Automotive processors</option>
              <option>Tube & profile buyers</option>
            </select>
          </label>
          <label>
            Product family
            <select value={family} onChange={(e) => setFamily(e.target.value)}>
              <option>All families</option>
              {Array.from(new Set(stock.map((x) => x.family))).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Availability
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <option>All availability</option>
              <option>Subject to unsold</option>
              <option>Reserved</option>
              <option>Sold</option>
            </select>
          </label>
        </div>
        <div>
          <button
            onClick={() => {
              setChannel("All channels");
              setFamily("All families");
              setAvailability("All availability");
            }}
          >
            Clear filters
          </button>
          <button
            className="excel"
            onClick={() => flash(`${filtered.length} inventory rows exported`)}
          >
            ⇩ Export Excel
          </button>
        </div>
      </div>
      {checked.length > 0 && (
        <div className="inventory-bulk">
          <b>
            {checked.length} items selected · locked lots included completely
          </b>
          <button onClick={() => go("channels")}>
            Assign complete selection to channel
          </button>
          <button
            onClick={() =>
              flash("Availability editor applies to complete lots")
            }
          >
            Availability ▾
          </button>
          <button onClick={() => flash("Price mode applies to complete lots")}>
            Price mode ▾
          </button>
          <button onClick={() => setChecked([])}>Clear</button>
        </div>
      )}
      <div className="stock-table seller-discover-table">
        <table>
          <thead>
            <tr>
              <th className="select">
                <input
                  aria-label="Select all visible stock"
                  type="checkbox"
                  checked={
                    filtered.length > 0 &&
                    filtered.every((x) => checked.includes(x.id))
                  }
                  onChange={(e) =>
                    setChecked(
                      e.target.checked
                        ? Array.from(
                            new Set(
                              filtered.flatMap((x) =>
                                lotItems(x).map((y) => y.id),
                              ),
                            ),
                          )
                        : [],
                    )
                  }
                />
              </th>
              <th>Item</th>
              <th>Bundle / Lot</th>
              <th>Product</th>
              <th>Grade</th>
              <th>Thick. mm</th>
              <th>Width / OD</th>
              <th>Weight MT</th>
              <th>Location</th>
              <th>Sales channel</th>
              <th>Seller identity</th>
              <th>Availability</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const channels = stockChannels(item),
                publicListed = channels.includes("Public List"),
                currentIdentity =
                  identity[item.id] ||
                  (item.sellerHidden ? "Hidden until agreement" : "Visible");
              return (
                <tr
                  key={item.id}
                  className={checked.includes(item.id) ? "selected" : ""}
                >
                  <td className="select">
                    <input
                      type="checkbox"
                      checked={checked.includes(item.id)}
                      onChange={() => toggle(item.id)}
                      aria-label={`Select ${item.id}${item.bundleId ? ` and complete ${item.bundleId}` : ""}`}
                    />
                  </td>
                  <td>
                    <button
                      className="item-id"
                      onClick={() => go("sellerList")}
                    >
                      {item.id}
                    </button>
                  </td>
                  <td>
                    {item.bundleId ? (
                      <span className="bundle-cell">
                        <span className="bundle-chip locked">
                          {item.bundleId}
                        </span>
                        <small>
                          {lotItems(item).length} items ·{" "}
                          {lotWeight(item).toFixed(1)} MT
                        </small>
                      </span>
                    ) : (
                      "Individual"
                    )}
                  </td>
                  <td className="product-cell">{item.product}</td>
                  <td>{item.grade}</td>
                  <td>{item.thickness || "—"}</td>
                  <td>{item.width}</td>
                  <td>{item.weight.toFixed(1)}</td>
                  <td>{item.location}</td>
                  <td>
                    <div className="channel-stack">
                      {channels.map((name) => (
                        <span
                          className={`channel-pill ${name === "Public List" ? "public" : "private"}`}
                          key={name}
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    {publicListed ? (
                      <select
                        value={currentIdentity}
                        onChange={(e) =>
                          setPublicIdentity(
                            item,
                            e.target.value as
                              | "Visible"
                              | "Hidden until agreement",
                          )
                        }
                      >
                        <option>Visible</option>
                        <option>Hidden until agreement</option>
                      </select>
                    ) : (
                      <span className="identity-fixed">
                        Visible to channel members
                      </span>
                    )}
                  </td>
                  <td>
                    <span className="availability-dot">●</span>{" "}
                    {item.availability}
                  </td>
                  <td>{item.price}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <div className="market-empty">
          <b>No stock in this channel</b>
          <span>Choose another channel or clear the filters.</span>
          <button
            className="primary"
            onClick={() => {
              setChannel("All channels");
              setFamily("All families");
              setAvailability("All availability");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <div className="inventory-footer">
        <b>{filtered.length} individual items</b>
        <span>
          {filtered.reduce((sum, item) => sum + item.weight, 0).toFixed(1)} MT
          in current result
        </span>
        <span>Identity hiding is available only for Public List exposure.</span>
      </div>
    </div>
  );
}

function SellerListsLegacy({
  go,
  flash,
}: {
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const rows = stock;
  const [channel, setChannel] = useState("All channels"),
    [family, setFamily] = useState("All families"),
    [checked, setChecked] = useState<string[]>([]);
  const channelFor = (i: number) =>
    i % 5 === 0
      ? "Automotive processors"
      : i % 4 === 0
        ? "MENA export"
        : i % 3 === 0
          ? "Tube & profile buyers"
          : "Public List";
  const filtered = rows.filter(
    (x, i) =>
      (channel === "All channels" || channelFor(i) === channel) &&
      (family === "All families" || x.family === family),
  );
  return (
    <div className="page seller-page">
      <div className="intro">
        <div>
          <small>COMPANY INVENTORY</small>
          <h1>My stock</h1>
          <p>
            All inventory in one professional item table, regardless of which
            sales channel contains it.
          </p>
        </div>
        <div>
          <button className="outline" onClick={() => go("channels")}>
            ◉ Manage sales channels
          </button>
          <button className="primary" onClick={() => go("importStock")}>
            ＋ Import stock
          </button>
        </div>
      </div>
      <div className="metrics seller-metrics">
        <div>
          <small>TOTAL ITEMS</small>
          <b>96</b>
          <p>985.6 MT available</p>
        </div>
        <div>
          <small>PUBLIC LIST</small>
          <b>51</b>
          <p>27 identities hidden</p>
        </div>
        <div>
          <small>PRIVATE CHANNELS</small>
          <b>3</b>
          <p>45 assigned items</p>
        </div>
        <div>
          <small>OPEN INQUIRIES</small>
          <b>44</b>
          <p>9 need a reply</p>
        </div>
      </div>
      <div className="inventory-filterbar">
        <div>
          <label>
            Sales channel
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              <option>All channels</option>
              <option>Public List</option>
              <option>MENA export</option>
              <option>Automotive processors</option>
              <option>Tube & profile buyers</option>
            </select>
          </label>
          <label>
            Product family
            <select value={family} onChange={(e) => setFamily(e.target.value)}>
              <option>All families</option>
              {Array.from(new Set(stock.map((x) => x.family))).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Availability
            <select>
              <option>All availability</option>
              <option>Available</option>
              <option>Needs review</option>
              <option>Reserved</option>
            </select>
          </label>
        </div>
        <div>
          <button onClick={() => flash("Advanced inventory filters opened")}>
            ☷ More filters
          </button>
          <button
            onClick={() => flash(`${filtered.length} inventory rows exported`)}
          >
            ⇩ Export Excel
          </button>
        </div>
      </div>
      {checked.length > 0 && (
        <div className="inventory-bulk">
          <b>{checked.length} items selected</b>
          <button onClick={() => go("channels")}>Add to sales channel</button>
          <button onClick={() => flash("Seller identity setting updated")}>
            Seller identity ▾
          </button>
          <button onClick={() => flash("Availability editor opened")}>
            Availability ▾
          </button>
          <button onClick={() => setChecked([])}>Clear</button>
        </div>
      )}
      <div className="seller-stock-table inventory-table">
        <table>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  onChange={(e) =>
                    setChecked(
                      e.target.checked ? filtered.map((x) => x.id) : [],
                    )
                  }
                />
              </th>
              <th>Item</th>
              <th>Product</th>
              <th>Grade</th>
              <th>Dimensions</th>
              <th>Weight</th>
              <th>Sales channel</th>
              <th>Seller identity</th>
              <th>Availability</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((x, i) => (
              <tr key={x.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={checked.includes(x.id)}
                    onChange={() =>
                      setChecked((v) =>
                        v.includes(x.id)
                          ? v.filter((y) => y !== x.id)
                          : [...v, x.id],
                      )
                    }
                  />
                </td>
                <td>
                  <button className="item-id" onClick={() => go("sellerList")}>
                    {x.id}
                  </button>
                  <small>{x.bundleId || "Individual item"}</small>
                </td>
                <td>
                  <b>{x.product}</b>
                  <small>{x.subFamily}</small>
                </td>
                <td>{x.grade}</td>
                <td>
                  {x.thickness || "—"} × {x.width} mm
                </td>
                <td>{x.weight.toFixed(1)} MT</td>
                <td>
                  <button
                    className={`channel-pill ${channelFor(i) === "Public List" ? "public" : "private"}`}
                    onClick={() => go("channels")}
                  >
                    {channelFor(i)}
                  </button>
                </td>
                <td>
                  <select
                    defaultValue={
                      channelFor(i) === "Public List" && i % 2 === 0
                        ? "Hidden until agreement"
                        : "Visible"
                    }
                  >
                    <option>Visible</option>
                    <option>Hidden until agreement</option>
                  </select>
                </td>
                <td>
                  <span className="availability-dot">●</span> {x.availability}
                </td>
                <td>{x.updated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="inventory-footer">
        <b>{filtered.length} individual items</b>
        <span>
          {filtered.reduce((n, x) => n + x.weight, 0).toFixed(1)} MT in current
          result
        </span>
        <button onClick={() => flash("Column chooser opened")}>
          ☷ Columns
        </button>
      </div>
    </div>
  );
}
function SellerList({
  go,
  flash,
}: {
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const rows = stock.slice(0, 28);
  const [checked, setChecked] = useState<string[]>(
    rows.slice(0, 3).map((x) => x.id),
  );
  const toggle = (id: string) =>
    setChecked((v) =>
      v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
    );
  return (
    <div className="page seller-page">
      <div className="backline">
        <button onClick={() => go("sellerLists")}>← All stock lists</button>
        <span>Last published 18 min ago</span>
      </div>
      <div className="seller-title">
        <div>
          <span className="list-status published">Published</span>
          <h1>Benelux coated surplus · July</h1>
          <p>28 individual items · 342.8 MT · Valid until 31 August 2026</p>
        </div>
        <div>
          <button
            className="outline"
            onClick={() => flash("List hidden; buyer access paused")}
          >
            ◉ Hide temporarily
          </button>
          <button className="primary" onClick={() => go("distribution")}>
            Distribution settings →
          </button>
        </div>
      </div>
      <div className="seller-summary">
        <section className="panel">
          <small>LIST PERFORMANCE</small>
          <div>
            <b>184</b>
            <span>views</span>
            <b>12</b>
            <span>inquiries</span>
            <b>6.5%</b>
            <span>inquiry rate</span>
          </div>
        </section>
        <section className="panel">
          <small>VALIDITY & AVAILABILITY</small>
          <div>
            <b>10 days</b>
            <span>remaining</span>
            <b>24</b>
            <span>available</span>
            <b>4</b>
            <span>need review</span>
          </div>
        </section>
        <section className="panel">
          <small>DISTRIBUTION</small>
          <div>
            <b>2</b>
            <span>custom channels</span>
            <b>31</b>
            <span>companies reached</span>
            <b>2</b>
            <span>blocked</span>
          </div>
        </section>
      </div>
      <div className="manage-toolbar">
        <div>
          <input
            type="checkbox"
            checked={checked.length === rows.length}
            onChange={() =>
              setChecked(
                checked.length === rows.length ? [] : rows.map((x) => x.id),
              )
            }
          />
          <b>
            {checked.length ? `${checked.length} selected` : "Select items"}
          </b>
        </div>
        <button
          disabled={!checked.length}
          onClick={() =>
            flash(
              `${checked.length} items marked sold and removed from buyer view`,
            )
          }
        >
          Mark sold
        </button>
        <button
          disabled={!checked.length}
          onClick={() => flash("Bulk availability editor opened")}
        >
          Update availability
        </button>
        <button
          disabled={!checked.length}
          onClick={() => flash("Bulk price mode editor opened")}
        >
          Price mode ▾
        </button>
        <button
          disabled={!checked.length}
          onClick={() => flash("Images and documents attached")}
        >
          ＋ Files
        </button>
        <button
          disabled={!checked.length}
          onClick={() => flash("Bulk edit panel opened")}
        >
          Bulk edit
        </button>
        <span />
        <button onClick={() => go("importStock")}>＋ Append / Replace</button>
      </div>
      <div className="seller-stock-table">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Item</th>
              <th>Product & dimensions</th>
              <th>Weight</th>
              <th>Availability</th>
              <th>Price visibility</th>
              <th>Files</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x, i) => (
              <tr key={x.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={checked.includes(x.id)}
                    onChange={() => toggle(x.id)}
                  />
                </td>
                <td>
                  <b>{x.id}</b>
                  <small>
                    {x.bundleId || "Individual"}
                    {x.fullBundle ? " · FULL BUNDLE" : ""}
                  </small>
                </td>
                <td>
                  <b>{x.product}</b>
                  <small>
                    {x.grade} · {x.thickness || "—"} × {x.width} mm
                  </small>
                </td>
                <td>
                  <b>{x.weight.toFixed(1)} MT</b>
                </td>
                <td>
                  <select
                    defaultValue={i % 9 === 0 ? "Needs review" : "Available"}
                  >
                    <option>Available</option>
                    <option>Needs review</option>
                    <option>Reserved</option>
                    <option>Sold</option>
                  </select>
                </td>
                <td>
                  <select
                    defaultValue={
                      i % 3 === 0
                        ? "On request"
                        : i % 3 === 1
                          ? "Visible"
                          : "Hidden"
                    }
                  >
                    <option>Visible</option>
                    <option>On request</option>
                    <option>Hidden</option>
                  </select>
                </td>
                <td>
                  <button onClick={() => flash(`Opened files for ${x.id}`)}>
                    {x.images} photos · {x.attachments.length} docs
                  </button>
                </td>
                <td>{x.updated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="list-footer">
        <div>
          <b>List validity</b>
          <input type="date" defaultValue="2026-08-31" />
          <button onClick={() => flash("Validity extended by 14 days")}>
            Extend 14 days
          </button>
        </div>
        <button
          className="primary"
          onClick={() => flash("All changes published to permitted buyers")}
        >
          Publish changes
        </button>
      </footer>
    </div>
  );
}
function ImportStock({
  go,
  flash,
}: {
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const [step, setStep] = useState(1),
    [mode, setMode] = useState<"append" | "replace">("append");
  const mappings = [
    ["Supplier Item", "Item ID", "Matched"],
    ["Product Form", "Form", "Matched"],
    ["Mat. Description", "Product", "Matched"],
    ["Steel Grade", "Commercial grade", "Matched"],
    ["Net Weight", "Weight (MT)", "Matched"],
    ["Gauge", "Thickness (mm)", "Review"],
    ["Width", "Width (mm)", "Matched"],
    ["Lot Ref.", "Bundle / Lot ID", "Matched"],
    ["Sales Price", "Price", "Skipped"],
  ];
  return (
    <div className="page import-page">
      <div className="backline">
        <button onClick={() => go("sellerLists")}>← Cancel import</button>
        <span>Nothing changes until final confirmation</span>
      </div>
      <div className="intro">
        <div>
          <small>CREATE OR UPDATE STOCK LIST</small>
          <h1>Import Excel or CSV</h1>
          <p>A guided five-step flow for realistic supplier files.</p>
        </div>
      </div>
      <div className="wizard-steps">
        {["Upload", "Map columns", "Validate", "Import mode", "Publish"].map(
          (x, i) => (
            <button
              className={step === i + 1 ? "active" : step > i + 1 ? "done" : ""}
              onClick={() => setStep(i + 1)}
              key={x}
            >
              <b>{step > i + 1 ? "✓" : i + 1}</b>
              <span>{x}</span>
            </button>
          ),
        )}
      </div>
      {step === 1 && (
        <section className="panel upload-step">
          <div className="dropzone">
            <b>⇧</b>
            <h2>Drop an Excel or CSV file here</h2>
            <p>.xlsx, .xls or .csv · up to 25 MB</p>
            <button className="primary" onClick={() => setStep(2)}>
              Choose file
            </button>
          </div>
          <div className="recent-template">
            <b>Averon_Coated_Stock_July.xlsx</b>
            <span>1 sheet · 31 rows · 146 KB</span>
            <em>Ready</em>
          </div>
          <div className="template-tip">
            <b>Prefer a template?</b>
            <p>
              Download a standard InterHof workbook, or upload the supplier file
              as it is and map the columns next.
            </p>
            <button onClick={() => flash("Blank import template downloaded")}>
              ⇩ Download template
            </button>
          </div>
        </section>
      )}
      {step === 2 && (
        <section className="panel mapping-step">
          <div className="step-head">
            <div>
              <small>SHEET 1 · SECONDARY STOCK</small>
              <h2>Match source columns</h2>
              <p>InterHof remembers mappings for the same supplier format.</p>
            </div>
            <span>8 of 9 mapped</span>
          </div>
          <div className="mapping-table">
            <div>
              <b>Source column</b>
              <b>InterHof field</b>
              <b>Sample value</b>
              <b>Status</b>
            </div>
            {mappings.map((m, i) => (
              <div key={m[0]}>
                <span>{m[0]}</span>
                <select defaultValue={m[1]}>
                  <option>{m[1]}</option>
                  <option>Do not import</option>
                </select>
                <code>
                  {
                    [
                      "AV-2026-441",
                      "Coil",
                      "Hot-dip galvanized coil",
                      "DX51D+Z",
                      "12.48",
                      "0,70",
                      "1250",
                      "LOT-419",
                      "620",
                    ][i]
                  }
                </code>
                <em className={m[2] === "Review" ? "warn" : ""}>{m[2]}</em>
              </div>
            ))}
          </div>
          <div className="remember">
            <input type="checkbox" defaultChecked />
            <span>
              <b>Remember this mapping</b>
              <small>
                Use it automatically when a similar Averon supplier file is
                uploaded.
              </small>
            </span>
          </div>
        </section>
      )}
      {step === 3 && (
        <section className="panel validate-step">
          <div className="step-head">
            <div>
              <small>PRE-PUBLISH REVIEW</small>
              <h2>31 rows checked</h2>
              <p>Fix blocking errors; warnings can be accepted.</p>
            </div>
            <div className="validation-counts">
              <span className="ok">26 ready</span>
              <span className="warning">4 warnings</span>
              <span className="error">1 error</span>
            </div>
          </div>
          <div className="issue-list">
            <article>
              <b>Row 8 · Thickness uses comma decimal</b>
              <p>“0,70” will be converted to 0.70 mm.</p>
              <span className="warning">Auto-fix</span>
            </article>
            <article>
              <b>Rows 12–14 · Full bundle incomplete</b>
              <p>
                LOT-419 contains three linked items; the “full bundle only” rule
                will apply to all.
              </p>
              <span className="warning">Review</span>
            </article>
            <article>
              <b>Row 19 · Weight is missing</b>
              <p>
                Weight is a required core field. Enter a value or exclude this
                row.
              </p>
              <span className="error">Blocking</span>
            </article>
            <article>
              <b>Rows 27–28 · Unknown product sub-family</b>
              <p>Mapped to “Coated flat” based on the product description.</p>
              <span className="warning">Confirm</span>
            </article>
          </div>
          <div className="preview-mini">
            <b>Data preview</b>
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Item</th>
                  <th>Product</th>
                  <th>Grade</th>
                  <th>Dimensions</th>
                  <th>Weight</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {stock.slice(0, 5).map((x, i) => (
                  <tr key={x.id}>
                    <td>{i + 2}</td>
                    <td>{x.id}</td>
                    <td>{x.product}</td>
                    <td>{x.grade}</td>
                    <td>
                      {x.thickness} × {x.width}
                    </td>
                    <td>{i === 3 ? "—" : `${x.weight} MT`}</td>
                    <td>
                      <span className={i === 3 ? "error" : "ok"}>
                        {i === 3 ? "Fix required" : "Ready"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {step === 4 && (
        <section className="panel mode-step">
          <div className="step-head">
            <div>
              <small>UPDATE BEHAVIOUR</small>
              <h2>Append or replace?</h2>
              <p>Choose what happens to the existing stock list.</p>
            </div>
          </div>
          <div className="mode-cards">
            <button
              className={mode === "append" ? "active" : ""}
              onClick={() => setMode("append")}
            >
              <b>＋ Append to existing list</b>
              <p>
                Add imported items. Existing items and their engagement history
                remain unchanged.
              </p>
              <small>Recommended for regular stock additions</small>
            </button>
            <button
              className={mode === "replace" ? "active" : ""}
              onClick={() => setMode("replace")}
            >
              <b>↻ Replace current list</b>
              <p>
                Archive the current 28 items and publish only the imported rows
                after confirmation.
              </p>
              <small>Best for complete supplier-file refreshes</small>
            </button>
          </div>
          <div className="replace-note">
            <b>
              {mode === "append"
                ? "Duplicate protection is on"
                : "A restorable snapshot will be created"}
            </b>
            <p>
              {mode === "append"
                ? "Existing Item IDs will update instead of creating duplicates."
                : "Open negotiations keep their item snapshot even if stock is replaced."}
            </p>
          </div>
        </section>
      )}
      {step === 5 && (
        <section className="panel publish-step">
          <div className="step-head">
            <div>
              <small>FINAL SETTINGS</small>
              <h2>Review before publishing</h2>
              <p>Set commercial visibility and keep existing distribution.</p>
            </div>
          </div>
          <div className="publish-grid">
            <label>
              Stock list name
              <input defaultValue="Benelux coated surplus · July" />
            </label>
            <label>
              Valid until
              <input type="date" defaultValue="2026-08-31" />
            </label>
            <label>
              Default availability
              <select>
                <option>Subject to unsold</option>
                <option>Available</option>
                <option>Reconfirmation required</option>
              </select>
            </label>
            <label>
              Default price visibility
              <select>
                <option>On request</option>
                <option>Visible</option>
                <option>Hidden</option>
              </select>
            </label>
          </div>
          <div className="publish-summary">
            <div>
              <small>IMPORT</small>
              <b>
                {mode === "append"
                  ? "Append 30 valid rows"
                  : "Replace with 30 valid rows"}
              </b>
            </div>
            <div>
              <small>DISTRIBUTION</small>
              <b>2 existing custom channels</b>
            </div>
            <div>
              <small>FILES</small>
              <b>1 workbook · documents can be added later</b>
            </div>
          </div>
          <button className="outline" onClick={() => go("distribution")}>
            Review distribution
          </button>
        </section>
      )}
      <div className="wizard-actions">
        <button
          disabled={step === 1}
          onClick={() => setStep(Math.max(1, step - 1))}
        >
          ← Back
        </button>
        <span>Step {step} of 5</span>
        {step < 5 ? (
          <button className="primary" onClick={() => setStep(step + 1)}>
            Continue →
          </button>
        ) : (
          <button
            className="primary"
            onClick={() => {
              flash("30 stock items imported and published");
              go("sellerList");
            }}
          >
            Confirm & publish
          </button>
        )}
      </div>
    </div>
  );
}
const channelData = [
  {
    name: "MENA export",
    companies: 13,
    lists: 21,
    color: "green",
    desc: "Export-ready materials for approved MENA importers.",
  },
  {
    name: "Automotive processors",
    companies: 8,
    lists: 12,
    color: "blue",
    desc: "Selected automotive processors and service centers.",
  },
  {
    name: "Tube & profile buyers",
    companies: 9,
    lists: 12,
    color: "amber",
    desc: "Processors receiving suitable coils, strips and long products.",
  },
];
function Channels({
  go,
  flash,
}: {
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const [active, setActive] = useState("Public List"),
    [memberFilter, setMemberFilter] = useState("All companies"),
    [stockFilter, setStockFilter] = useState("All stock");
  const channels = [
    {
      name: "Public List",
      icon: "◎",
      companies: "All platform users",
      items: 51,
      desc: "Unrestricted stock exposure to every registered user.",
      public: true,
    },
    {
      name: "MENA export",
      icon: "↗",
      companies: "13 selected companies",
      items: 21,
      desc: "Export-ready materials for approved MENA importers.",
    },
    {
      name: "Automotive processors",
      icon: "◇",
      companies: "8 selected companies",
      items: 12,
      desc: "Materials shared with automotive processors and service centers.",
    },
    {
      name: "Tube & profile buyers",
      icon: "⌁",
      companies: "9 selected companies",
      items: 12,
      desc: "Coils, strips and long products for tube and profile production.",
    },
  ];
  const current = channels.find((x) => x.name === active)!;
  return (
    <div className="page seller-page">
      <div className="intro">
        <div>
          <small>SALES DISTRIBUTION</small>
          <h1>Sales channels</h1>
          <p>
            Public stock first, followed by any number of purpose-built private
            channels.
          </p>
        </div>
        <button
          className="primary"
          onClick={() =>
            flash(
              "Create channel form opened: name, purpose and company members",
            )
          }
        >
          ＋ Create private channel
        </button>
      </div>
      <div className="seller-rule">
        <b>Every company can buy and sell</b>
        <p>
          Channels control only who can view your stock. They do not define a
          permanent buyer or seller role for the company.
        </p>
      </div>
      <div className="sales-channel-layout">
        <aside className="channel-rail">
          <small>YOUR CHANNELS</small>
          {channels.map((x) => (
            <button
              className={`${active === x.name ? "active" : ""} ${x.public ? "public" : ""}`}
              onClick={() => setActive(x.name)}
              key={x.name}
            >
              <i>{x.icon}</i>
              <span>
                <b>{x.name}</b>
                <small>{x.companies}</small>
              </span>
              <em>{x.items}</em>
            </button>
          ))}
          <button
            className="new-channel"
            onClick={() => flash("New private channel form opened")}
          >
            ＋ New private channel
          </button>
        </aside>
        <section className="channel-workspace">
          <header className={current.public ? "public-head" : ""}>
            <div>
              <small>
                {current.public
                  ? "DEFAULT OPEN CHANNEL"
                  : "PRIVATE SALES CHANNEL"}
              </small>
              <h2>{current.name}</h2>
              <p>{current.desc}</p>
            </div>
            <div>
              <span
                className={`channel-state ${current.public ? "open" : "restricted"}`}
              >
                {current.public ? "Open to all users" : "Restricted access"}
              </span>
              <button
                onClick={() => flash(`Settings opened for ${current.name}`)}
              >
                Settings
              </button>
            </div>
          </header>
          {current.public && (
            <div className="identity-control">
              <div>
                <b>Seller identity in Public List</b>
                <p>
                  You can show your company name, or hide it until a commercial
                  agreement is reached—globally or per item.
                </p>
              </div>
              <label>
                Default identity
                <select defaultValue="Visible">
                  <option>Visible</option>
                  <option>Hidden until agreement</option>
                </select>
              </label>
              <button onClick={() => go("sellerLists")}>
                Manage per item →
              </button>
            </div>
          )}
          {!current.public && (
            <div className="channel-members">
              <div className="section-toolbar">
                <div>
                  <b>Permitted companies</b>
                  <small>
                    Only these users can discover stock assigned to this
                    channel.
                  </small>
                </div>
                <label>
                  Country
                  <select
                    value={memberFilter}
                    onChange={(e) => setMemberFilter(e.target.value)}
                  >
                    <option>All companies</option>
                    <option>Germany</option>
                    <option>Netherlands</option>
                    <option>Türkiye</option>
                    <option>Spain</option>
                  </select>
                </label>
                <button
                  onClick={() =>
                    flash(
                      "Company search opened with country, industry and product filters",
                    )
                  }
                >
                  ＋ Add companies
                </button>
              </div>
              {[
                "Lydon Forming GmbH",
                "Crestfall Trading BV",
                "Meralis Industries SARL",
                "Torven Pipe Works",
                "Elvora Stockholding NV",
              ].map((x, i) => (
                <div className="member-row" key={x}>
                  <span className="company-dot">
                    {x
                      .split(" ")
                      .map((y) => y[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span>
                    <b>{x}</b>
                    <small>
                      {
                        [
                          "Germany · Automotive",
                          "Netherlands · Trading",
                          "Spain · Importer",
                          "Germany · Tube mill",
                          "Belgium · Stockholder",
                        ][i]
                      }
                    </small>
                  </span>
                  <em>Active</em>
                  <button
                    onClick={() => flash(`${x} removed from ${current.name}`)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="channel-stock">
            <div className="section-toolbar">
              <div>
                <b>Stock in this channel</b>
                <small>
                  Add or remove individual items without changing the underlying
                  inventory.
                </small>
              </div>
              <label>
                Filter
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                >
                  <option>All stock</option>
                  <option>Coated flat</option>
                  <option>Carbon steel</option>
                  <option>Recently added</option>
                </select>
              </label>
              <button
                onClick={() =>
                  flash(`Stock selector opened for ${current.name}`)
                }
              >
                ＋ Add stock to channel
              </button>
            </div>
            <div className="channel-stock-table">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Product</th>
                    <th>Grade</th>
                    <th>Dimensions</th>
                    <th>Weight</th>
                    <th>Identity</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {stock
                    .slice(current.public ? 0 : 10, current.public ? 8 : 18)
                    .map((x, i) => (
                      <tr key={x.id}>
                        <td>
                          <b>{x.id}</b>
                        </td>
                        <td>{x.product}</td>
                        <td>{x.grade}</td>
                        <td>
                          {x.thickness || "—"} × {x.width} mm
                        </td>
                        <td>{x.weight.toFixed(1)} MT</td>
                        <td>
                          {current.public ? (
                            <select
                              defaultValue={
                                i % 2 ? "Visible" : "Hidden until agreement"
                              }
                            >
                              <option>Visible</option>
                              <option>Hidden until agreement</option>
                            </select>
                          ) : (
                            <span>Visible to members</span>
                          )}
                        </td>
                        <td>
                          <button
                            onClick={() =>
                              flash(`${x.id} removed from ${current.name}`)
                            }
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <footer>
              <span>
                Showing sample items · {current.items} total in channel
              </span>
              <button onClick={() => go("sellerLists")}>
                Open full company stock →
              </button>
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
}
function Distribution({
  go,
  flash,
}: {
  go: (s: Screen) => void;
  flash: (x: string) => void;
}) {
  const [method, setMethod] = useState("channels"),
    [hidden, setHidden] = useState(false),
    [blocked, setBlocked] = useState([
      "Ficta Metal Import Ltd",
      "Rovena Industrial Trade",
    ]);
  return (
    <div className="page seller-page">
      <div className="backline">
        <button onClick={() => go("sellerList")}>← Back to stock list</button>
        <span>
          Changes affect future visibility immediately after publishing
        </span>
      </div>
      <div className="intro">
        <div>
          <small>BENELUX COATED SURPLUS · JULY</small>
          <h1>Distribution settings</h1>
          <p>
            Decide which companies can discover this list. Buyers never see the
            selected method.
          </p>
        </div>
        <button
          className="primary"
          onClick={() => {
            flash("Distribution changes published");
            go("sellerList");
          }}
        >
          Save distribution
        </button>
      </div>
      <div className="distribution-layout">
        <section className="panel distribution-methods">
          <div className="panel-title">
            <small>WHO CAN SEE THIS LIST?</small>
            <h2>Choose a distribution method</h2>
          </div>
          {[
            [
              "public",
              "Public marketplace",
              "All verified companies can discover the list.",
            ],
            [
              "channels",
              "Custom channels",
              "Share with one or more reusable private buyer groups.",
            ],
            [
              "companies",
              "Specific companies",
              "Choose individual companies without creating a channel.",
            ],
            [
              "link",
              "Private link · optional",
              "Controlled link with expiry and revocation; not indexed in marketplace.",
            ],
          ].map((x) => (
            <button
              className={method === x[0] ? "active" : ""}
              onClick={() => setMethod(x[0])}
              key={x[0]}
            >
              <i>{method === x[0] ? "●" : "○"}</i>
              <span>
                <b>{x[1]}</b>
                <small>{x[2]}</small>
              </span>
              {x[0] === "channels" && <em>CORE</em>}
            </button>
          ))}
        </section>
        <section className="panel distribution-config">
          {method === "channels" && (
            <>
              <div className="panel-title">
                <small>CUSTOM CHANNELS</small>
                <h2>Select private buyer groups</h2>
              </div>
              <div className="channel-select">
                {channelData.map((x, i) => (
                  <label key={x.name}>
                    <input type="checkbox" defaultChecked={i < 2} />
                    <span>
                      <b>{x.name}</b>
                      <small>
                        {x.companies} companies · {x.lists} other active lists
                      </small>
                    </span>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        go("channels");
                      }}
                    >
                      Manage
                    </button>
                  </label>
                ))}
              </div>
              <button className="outline" onClick={() => go("channels")}>
                ＋ Create or manage channels
              </button>
              <div className="seller-rule compact">
                <b>Buyer experience</b>
                <p>
                  Channel members see these items naturally in Discover Stock.
                  The channel itself is never disclosed.
                </p>
              </div>
            </>
          )}
          {method === "public" && (
            <>
              <div className="panel-title">
                <small>PUBLIC ACCESS</small>
                <h2>Verified marketplace companies</h2>
              </div>
              <div className="config-empty">
                <span>◎</span>
                <h3>Broadest exposure</h3>
                <p>
                  The list appears to all verified buyers allowed to trade in
                  its markets. Your blocked-company list still applies.
                </p>
              </div>
            </>
          )}
          {method === "companies" && (
            <>
              <div className="panel-title">
                <small>DIRECT COMPANY ACCESS</small>
                <h2>Choose specific companies</h2>
              </div>
              <div className="company-picker">
                {[
                  "Lydon Forming GmbH",
                  "Crestfall Trading BV",
                  "Elvora Stockholding NV",
                  "Vantor Industrial SA",
                  "Meralis Industries SARL",
                ].map((x, i) => (
                  <label key={x}>
                    <input type="checkbox" defaultChecked={i < 3} />
                    <span>
                      <b>{x}</b>
                      <small>
                        {
                          [
                            "Germany",
                            "Netherlands",
                            "Belgium",
                            "France",
                            "Spain",
                          ][i]
                        }{" "}
                        · Verified fictional company
                      </small>
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}
          {method === "link" && (
            <>
              <div className="panel-title">
                <small>OPTIONAL PRIVATE LINK</small>
                <h2>Controlled external access</h2>
              </div>
              <div className="link-config">
                <label>
                  Link expiry
                  <input type="date" defaultValue="2026-08-31" />
                </label>
                <label>
                  <input type="checkbox" defaultChecked /> Require recipient
                  work email
                </label>
                <label>
                  <input type="checkbox" defaultChecked /> Allow Excel export
                </label>
                <div>
                  <code>interhof.example/l/surplus-7X4K</code>
                  <button onClick={() => flash("Private link copied")}>
                    Copy
                  </button>
                  <button onClick={() => flash("Private link revoked")}>
                    Revoke
                  </button>
                </div>
                <p>
                  This option is retained for controlled sharing, but Custom
                  Channels remain the preferred recurring distribution method.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
      <div className="distribution-bottom">
        <section className="panel">
          <div className="panel-title">
            <small>VISIBILITY CONTROL</small>
            <h2>Pause this list</h2>
          </div>
          <label className="switch-row">
            <span>
              <b>Hide list temporarily</b>
              <small>
                Keep data, inquiries and settings while removing buyer
                visibility.
              </small>
            </span>
            <input
              type="checkbox"
              checked={hidden}
              onChange={() => setHidden(!hidden)}
            />
          </label>
          {hidden && (
            <div className="pause-warning">
              The list will be hidden from every permitted buyer until you
              publish it again.
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-title">
            <small>ACCESS EXCEPTIONS</small>
            <h2>Blocked companies</h2>
          </div>
          {blocked.map((x) => (
            <div className="blocked-row" key={x}>
              <span>
                <b>{x}</b>
                <small>Cannot see this list through any selected method</small>
              </span>
              <button
                onClick={() => setBlocked((v) => v.filter((y) => y !== x))}
              >
                Restore access
              </button>
            </div>
          ))}
          <button
            className="outline"
            onClick={() => flash("Company blocking selector opened")}
          >
            ＋ Block another company
          </button>
        </section>
      </div>
    </div>
  );
}
function Map({ go }: { go: (s: Screen) => void }) {
  const phases = [
    {
      n: "01",
      title: "Foundation & company context",
      status: "Complete",
      tone: "complete",
      desc: "Sign in, workspace selection, mode-aware dashboard, notifications and team permissions.",
      links: [
        ["Overview", "dashboard"],
        ["Notifications", "notifications"],
        ["Team & permissions", "team"],
      ],
    },
    {
      n: "02",
      title: "Stock Marketplace",
      status: "Complete",
      tone: "complete",
      desc: "Quick stock search, structured filters, item details, saved views, supplier stock and explicit Offer / Question routes.",
      links: [
        ["Discover stock", "market"],
        ["Saved views", "saved"],
        ["Start negotiation", "negotiate"],
      ],
    },
    {
      n: "03",
      title: "Seller Stock Management",
      status: "Complete",
      tone: "complete",
      desc: "Import, list management, pricing, availability, Custom Channels and private distribution.",
      links: [
        ["My stock", "sellerLists"],
        ["Import stock", "importStock"],
        ["Sales channels", "channels"],
        ["Distribution", "distribution"],
      ],
    },
    {
      n: "04",
      title: "Inquiry & Negotiation",
      status: "Complete",
      tone: "complete",
      desc: "Versioned formal offers, unified price, ordinary messages, files and commercial history.",
      links: [["Negotiation workspace", "negotiate"]],
    },
    {
      n: "05",
      title: "Order Confirmation",
      status: "Complete",
      tone: "complete",
      desc: "Availability reconfirmation, separate party approvals, immutable Snapshot and Order creation.",
      links: [
        ["Open directly", "orderConfirmation"],
        ["Orders index", "orders"],
      ],
    },
    {
      n: "06",
      title: "Order Workspace",
      status: "Complete",
      tone: "complete",
      desc: "Summary, timeline, tasks, messages, documents, shipments, Amendments and Claims.",
      links: [
        ["Open directly", "orderWorkspace"],
        ["Orders index", "orders"],
      ],
    },
    {
      n: "07",
      title: "Document Center",
      status: "Planned",
      tone: "planned",
      desc: "Cross-record document management is visible as a preview; detailed rules still require approval.",
      links: [["Planned preview", "documents"]],
    },
  ];
  return (
    <div className="page roadmap-page">
      <div className="intro">
        <div>
          <small>INTERHOF · SINGLE SOURCE OF TRUTH</small>
          <h1>Prototype roadmap</h1>
          <p>
            Every agreed phase, its implementation status and direct review
            links in one place.
          </p>
        </div>
        <span className="phase-chip">PHASES 01–06 INTEGRATED</span>
      </div>
      <div className="roadmap-summary">
        <span>
          <b>6</b>
          <small>Completed phases</small>
        </span>
        <span>
          <b>1</b>
          <small>Planned phase</small>
        </span>
        <span>
          <b>28+</b>
          <small>Interactive workflows</small>
        </span>
      </div>
      <div className="phase-roadmap">
        {phases.map((p) => (
          <article key={p.n}>
            <div className="phase-number">{p.n}</div>
            <div className="phase-body">
              <header>
                <div>
                  <small>PHASE {p.n}</small>
                  <h2>{p.title}</h2>
                </div>
                <span className={`phase-status ${p.tone}`}>{p.status}</span>
              </header>
              <p>{p.desc}</p>
              <footer>
                {p.links.map(([label, target]) => (
                  <button key={label} onClick={() => go(target as Screen)}>
                    {label} →
                  </button>
                ))}
              </footer>
            </div>
          </article>
        ))}
      </div>
      <section className="decision roadmap-next">
        <div>
          <small>NEXT CONTROLLED STEP</small>
          <h2>Approve Phase 07 before expanding it</h2>
          <p>
            The current Document Center is deliberately marked as a preview so
            planned functionality is not confused with an approved workflow.
          </p>
        </div>
        <button className="outline" onClick={() => go("documents")}>
          Review planned preview →
        </button>
      </section>
    </div>
  );
}
