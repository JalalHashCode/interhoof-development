# Phase 03 · Seller Stock Management & Distribution

## Primary seller flow

`Create or import stock list → Map columns → Validate items → Append or replace → Review item data → Set price and availability → Select distribution → Publish to permitted buyers`

## Implemented modules

- Stock-list dashboard with validity, visibility and lightweight engagement.
- Excel/CSV import with mapping, validation, append/replace behaviour and publish settings.
- Item-level list management, bulk edits, availability, pricing, files and sold-item handling.
- Public List plus reusable Custom Channels.
- Distribution to the public marketplace, selected channels, specific companies or an optional controlled link.
- Company blocking and temporary list hiding.

## Confirmed product decisions

- Buyer and Seller are working modes, not permanent company roles.
- Every company may buy and sell when its member permissions allow it.
- Custom Channels are seller-side distribution controls and are never disclosed to buyers.
- Buyers see one natural list of permitted stock without seeing the access source.
- Append preserves existing items; Replace creates a restorable snapshot.
- Price visibility may be visible, on request or hidden at item and bulk level.
- Private links are optional, expiring and revocable; channels remain the preferred recurring mechanism.
- Views and inquiries remain lightweight rather than becoming a separate analytics product.

## Prototype boundary

File parsing, persistent storage, permissions enforcement and actual link delivery are simulated front-end behaviours.
