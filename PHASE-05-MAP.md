# Phase 05 · Order Confirmation

## State transition

Negotiation acceptance never creates an Order automatically.

`Offer accepted → Agreement reached → Order Confirmation pending → Supplier availability reconfirmed → Supplier terms confirmed → Buyer terms confirmed → Order created`

The supplier must reconfirm every physical line item immediately before confirmation because all material remains Subject to unsold.

## Final commercial record

- The accepted formal offer is presented as a read-only final version with line items, full quantities, unified price, delivery terms, payment terms, total quantity and estimated total.
- Supplier and buyer confirmations are separate, named actions. Buyer confirmation stays blocked until the supplier has reconfirmed stock and terms.
- The Order reference and immutable Snapshot are created together only after both confirmations.
- The original Snapshot is never edited or replaced.

## Change control

Any post-Order change is submitted as a formal Amendment with its own reference, requesting party, business reason, timestamp and status. An Amendment does not silently mutate the original Snapshot.

Ordinary conversation cannot change a formal offer, Order, Snapshot or Amendment. It remains available in the negotiation workspace as a separate discussion record.
