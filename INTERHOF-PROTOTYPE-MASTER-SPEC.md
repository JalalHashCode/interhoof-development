# InterHof Prototype · Master Specification

This document is the single index for the currently agreed prototype. Detailed decisions remain in each phase map.

## Status legend

- **Complete**: represented by an interactive front-end workflow.
- **Partial**: some agreed screens or states remain incomplete.
- **Planned**: visible for continuity but not yet approved as a detailed workflow.

## Phase register

| Phase | Scope | Status | Detailed reference |
|---|---|---|---|
| 01 | Foundation, company context, modes, dashboard, notifications, team and permissions | Complete | `PHASE-01-MAP.md` |
| 02 | Buyer Stock Marketplace, integrated stock search, filters, item details, saved views, selection and Offer/Question entry | Complete | `PHASE-02-MAP.md` |
| 03 | Seller stock import, list management, Custom Channels and distribution | Complete | `PHASE-03-MAP.md` |
| 04 | Inquiry, negotiation, formal offer versions, messages, files and history | Complete | `PHASE-04-MAP.md` |
| 05 | Availability reconfirmation, party confirmations, Order creation and immutable Snapshot | Complete | `PHASE-05-MAP.md` |
| 06 | Unified Order Workspace, tasks, messages, documents, shipments, Amendments and Claims | Complete | `PHASE-06-MAP.md` |
| 07 | Cross-record Document Center | Planned | Not yet approved |

## Core end-to-end flow

`Sign in → Choose company workspace → Choose Buyer/Seller mode → Discover or publish stock → Start with Send Offer or Ask a Question → Negotiate → Accept formal offer → Reconfirm availability → Confirm both parties → Create Order and Snapshot → Execute in Order Workspace`

## Permanent product rules

1. A workspace represents one company context; one person may belong to several workspaces.
2. Buyer and Seller are working modes. Company roles such as Admin, Member and Viewer control permissions.
3. Every physical material unit remains an individual item and is never silently collapsed into a material total.
4. A shared Bundle/Lot ID creates one atomic commercial selection: any linked item selects the full lot, and individual linked items cannot be removed later.
5. Buyer-visible stock is permission-filtered automatically; seller channel logic is never exposed.
6. Selected stock begins a negotiation and never creates an Order directly.
7. Formal commercial terms live in immutable versioned offer blocks; ordinary messages cannot change them.
8. Material remains Subject to unsold until the seller reconfirms availability immediately before Order Confirmation.
9. An accepted offer still does not create an Order. Supplier and buyer confirmations are separate required actions.
10. Order creation produces an immutable agreement Snapshot.
11. Post-Order changes use formal Amendments; Claims preserve the original commercial record and evidence.

## Next controlled decision

Phase 07 requires a dedicated specification before its preview becomes a completed module. Required decisions include document ownership, visibility, versioning, approval states, retention, negotiation-versus-order linking and external sharing.
