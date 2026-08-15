import assert from "node:assert/strict";
import test from "node:test";
import {
  canRespondToOffer,
  createNegotiationsBySeller,
  nextConfirmationState,
  roleForCompany,
} from "../app/commercial-workflow.ts";

test("multi-seller selection creates one durable negotiation per seller", () => {
  const records = createNegotiationsBySeller(
    ["A-1", "B-1", "A-2"],
    [
      { id: "A-1", supplier: "Seller A" },
      { id: "B-1", supplier: "Seller B" },
      { id: "A-2", supplier: "Seller A" },
    ],
    "Buyer Co",
    1060,
  );
  assert.deepEqual(
    records.map((record) => [record.ref, record.seller, record.ids]),
    [
      ["IH-NG-1060", "Seller A", ["A-1", "A-2"]],
      ["IH-NG-1061", "Seller B", ["B-1"]],
    ],
  );
});

test("one shared record derives buyer and seller perspectives from its parties", () => {
  const record = { buyer: "Buyer Co", seller: "Seller Co" };
  assert.equal(roleForCompany(record, "Buyer Co"), "buyer");
  assert.equal(roleForCompany(record, "Seller Co"), "seller");
  assert.equal(roleForCompany(record, "Unrelated Co"), null);
});

test("the sender cannot accept or counter their own formal offer", () => {
  assert.equal(canRespondToOffer("buyer", "Buyer"), false);
  assert.equal(canRespondToOffer("seller", "Buyer"), true);
  assert.equal(canRespondToOffer("seller", "Seller"), false);
  assert.equal(canRespondToOffer("buyer", "Seller"), true);
});

test("confirmation enforces seller then buyer then order", () => {
  assert.deepEqual(
    nextConfirmationState({
      mode: "buyer",
      allAvailable: true,
      sellerConfirmed: false,
      buyerConfirmed: false,
    }),
    {
      supplierEnabled: false,
      buyerEnabled: false,
      createOrderEnabled: false,
    },
  );
  assert.equal(
    nextConfirmationState({
      mode: "seller",
      allAvailable: true,
      sellerConfirmed: false,
      buyerConfirmed: false,
    }).supplierEnabled,
    true,
  );
  assert.equal(
    nextConfirmationState({
      mode: "buyer",
      allAvailable: true,
      sellerConfirmed: true,
      buyerConfirmed: false,
    }).buyerEnabled,
    true,
  );
  assert.equal(
    nextConfirmationState({
      mode: "buyer",
      allAvailable: true,
      sellerConfirmed: true,
      buyerConfirmed: true,
    }).createOrderEnabled,
    true,
  );
});
