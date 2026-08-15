export type TradeMode = "buyer" | "seller";

export type WorkflowStock = {
  id: string;
  supplier: string;
};

export type WorkflowNegotiation = {
  ref: string;
  buyer: string;
  seller: string;
  ids: string[];
  status: string;
  awaiting: "Buyer" | "Seller" | "Both parties" | "Nobody";
  activity: string;
  version: number;
  orderRef?: string;
  orderStage?: "Confirmation" | "Order";
};

export function roleForCompany(
  record: Pick<WorkflowNegotiation, "buyer" | "seller">,
  companyName: string,
): TradeMode | null {
  if (record.buyer === companyName) return "buyer";
  if (record.seller === companyName) return "seller";
  return null;
}

export function createNegotiationsBySeller(
  ids: string[],
  stock: WorkflowStock[],
  buyer: string,
  firstSequence: number,
): WorkflowNegotiation[] {
  const selected = stock.filter((item) => ids.includes(item.id));
  const sellers = Array.from(new Set(selected.map((item) => item.supplier)));
  return sellers.map((seller, index) => ({
    ref: `IH-NG-${firstSequence + index}`,
    buyer,
    seller,
    ids: selected
      .filter((item) => item.supplier === seller)
      .map((item) => item.id),
    status: "Draft inquiry",
    awaiting: "Buyer",
    activity: "Just now",
    version: 0,
  }));
}

export function canRespondToOffer(
  mode: TradeMode,
  offerSide: "Buyer" | "Seller",
) {
  const currentSide = mode === "buyer" ? "Buyer" : "Seller";
  return currentSide !== offerSide;
}

export function canConfirmParty(mode: TradeMode, party: "Buyer" | "Seller") {
  return (mode === "buyer" ? "Buyer" : "Seller") === party;
}

export function nextConfirmationState(input: {
  mode: TradeMode;
  allAvailable: boolean;
  sellerConfirmed: boolean;
  buyerConfirmed: boolean;
}) {
  return {
    supplierEnabled:
      input.mode === "seller" && input.allAvailable && !input.sellerConfirmed,
    buyerEnabled:
      input.mode === "buyer" && input.sellerConfirmed && !input.buyerConfirmed,
    createOrderEnabled: input.sellerConfirmed && input.buyerConfirmed,
  };
}
