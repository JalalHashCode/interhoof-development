# InterHof Prototype — Phase 02: Stock Marketplace (Revised)

## Primary buyer flow

`Discover accessible stock → Search or apply structured filters → Review individual items → Select one or more items → Send Offer or Ask a Question → Begin negotiation`

## Confirmed product decisions

- Discover Stock includes one quick search field for Item ID, product, grade, supplier and location, combined with precise structured filters.
- Every physical coil, bundle, sheet lot, tube bundle or long-product bundle is displayed as an individual item and a separate table row.
- Every shared Bundle/Lot ID is atomic: selecting any linked row selects the complete lot, and no linked item can be removed individually in inquiry, negotiation, confirmation or order stages.
- Similar items are never collapsed into a material-level total.
- Excel export is available for the current filtered result, a selected item set, one item and a supplier’s accessible stock.
- Buyer-side access is automatic. A buyer never sees Custom Channels, channel names or why a seller granted access.
- Custom Channels are strictly seller-side distribution controls and will be detailed in Phase 03.
- Selecting stock never creates an order. It begins a negotiation.
- The buyer starts the negotiation with one explicit action: **Send Offer** or **Ask a Question**.
- Selected item IDs, quantities, sellers and specifications remain attached to the negotiation context.
- Every item remains **Subject to unsold** until the seller confirms availability.

## Prototype data coverage

The marketplace now contains a realistic set of individual items across:

- Flat carbon steel: HR, HRP, CR, HDG and PPGI coils.
- Stainless steel: coils, sheets and pipes.
- Long products: beams and rebar bundles.
- Pipes and tubes: welded, seamless and hollow-section bundles.
- Non-ferrous metals: aluminium, copper and brass.
- Multiple suppliers, countries, statuses, dimensions, grades, prices and information levels.

## Detailed item page

The Stock Details screen represents one individual physical item and includes:

- Item, coil or bundle identifiers.
- Material family, form, product, grade and surface.
- Thickness, width/OD, length, coating and available item weight.
- Origin, mill, heat number and packing.
- Supplier notes and disclosed information level.
- Images and attachments.
- Price, location, Incoterm and payment terms.
- Seller profile and accessible supplier stock.
- Sale conditions and a clear Subject-to-unsold warning.

## Deferred

- Seller upload, list creation and Custom Channel management: Phase 03.
- Negotiation inbox, counteroffers and full message history: Phase 04.
- Order creation occurs only after successful negotiation and seller confirmation.
