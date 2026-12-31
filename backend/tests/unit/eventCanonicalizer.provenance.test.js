const { canonicalizeEvent } = require("../../src/ledger-prototype/eventCanonicalizer");

function mealEvent(overrides = {}) {
  return {
    eventId: "MEAL-EVT-1",
    organisationRef: "org-1",
    sequenceNumber: 1,
    eventType: "MEAL_DISTRIBUTION_VERIFIED",
    sourceRecordReference: "MEAL-EVT-1",
    occurredAt: "2026-12-31T10:00:00.000Z",
    simulated: true,
    mealCount: 30,
    ...overrides,
  };
}

describe("meal event funding provenance canonicalization", () => {
  test("preserves unlinked meal-event canonicalization", () => {
    expect(JSON.parse(canonicalizeEvent(mealEvent()))).not.toHaveProperty("fundingProvenanceReference");
  });

  test("includes a linked reference and hash in canonical event data", () => {
    const canonical = JSON.parse(canonicalizeEvent(mealEvent({
      fundingProvenanceReference: "00000000-0000-4000-8000-000000000001",
      fundingProvenanceHash: "a".repeat(64),
    })));
    expect(canonical).toMatchObject({
      fundingProvenanceReference: "00000000-0000-4000-8000-000000000001",
      fundingProvenanceHash: "a".repeat(64),
    });
  });

  test.each([
    [{ fundingProvenanceReference: "00000000-0000-4000-8000-000000000001" }],
    [{ fundingProvenanceHash: "a".repeat(64) }],
    [{ fundingProvenanceReference: "not-a-reference", fundingProvenanceHash: "a".repeat(64) }],
    [{ fundingProvenanceReference: "00000000-0000-4000-8000-000000000001", fundingProvenanceHash: "bad" }],
  ])("rejects incomplete or malformed provenance %#", (overrides) => {
    expect(() => canonicalizeEvent(mealEvent(overrides))).toThrow();
  });
});
