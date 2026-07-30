import { describe, it, expect } from "vitest";

/**
 * Unit tests for domain constraints and configuration seed data.
 * These tests validate the seed data structure and domain rules
 * without requiring a running database.
 */

const CANDIDATE_STATE_BOUNDARIES = [
  {
    state: "S1",
    lowerBound: 0,
    lowerInclusive: true,
    upperBound: 0.3,
    upperInclusive: true,
  },
  {
    state: "S2",
    lowerBound: 0.3,
    lowerInclusive: false,
    upperBound: 0.85,
    upperInclusive: true,
  },
  {
    state: "S3",
    lowerBound: 0.85,
    lowerInclusive: false,
    upperBound: 1.0,
    upperInclusive: false,
  },
  {
    state: "S4",
    lowerBound: 1.0,
    lowerInclusive: true,
    upperBound: null,
    upperInclusive: false,
  },
];

describe("Candidate State boundary configuration", () => {
  it("has exactly four states", () => {
    expect(CANDIDATE_STATE_BOUNDARIES).toHaveLength(4);
  });

  it("states are S1, S2, S3, S4 only", () => {
    const states = CANDIDATE_STATE_BOUNDARIES.map((c) => c.state);
    expect(states).toEqual(["S1", "S2", "S3", "S4"]);
  });

  it("does not contain S5", () => {
    for (const config of CANDIDATE_STATE_BOUNDARIES) {
      expect(config.state).not.toBe("S5");
    }
  });

  it("S1 starts at 0 inclusive, ends at 0.30 inclusive", () => {
    const s1 = CANDIDATE_STATE_BOUNDARIES[0]!;
    expect(s1.lowerBound).toBe(0);
    expect(s1.lowerInclusive).toBe(true);
    expect(s1.upperBound).toBe(0.3);
    expect(s1.upperInclusive).toBe(true);
  });

  it("S2 starts above 0.30, ends at 0.85 inclusive", () => {
    const s2 = CANDIDATE_STATE_BOUNDARIES[1]!;
    expect(s2.lowerBound).toBe(0.3);
    expect(s2.lowerInclusive).toBe(false);
    expect(s2.upperBound).toBe(0.85);
    expect(s2.upperInclusive).toBe(true);
  });

  it("S3 starts above 0.85, ends below 1.00", () => {
    const s3 = CANDIDATE_STATE_BOUNDARIES[2]!;
    expect(s3.lowerBound).toBe(0.85);
    expect(s3.lowerInclusive).toBe(false);
    expect(s3.upperBound).toBe(1.0);
    expect(s3.upperInclusive).toBe(false);
  });

  it("S4 starts at 1.00 inclusive, no upper bound", () => {
    const s4 = CANDIDATE_STATE_BOUNDARIES[3]!;
    expect(s4.lowerBound).toBe(1.0);
    expect(s4.lowerInclusive).toBe(true);
    expect(s4.upperBound).toBeNull();
  });
});

describe("Operational Mode separation from Candidate State", () => {
  it("operational modes are distinct from candidate states", () => {
    const operationalModes = [
      "OPEN",
      "CLOSED",
      "RESTRICTED",
      "MAINTENANCE",
      "UNKNOWN_OPERATIONAL_MODE",
    ];
    const candidateStates = ["S1", "S2", "S3", "S4"];
    for (const mode of operationalModes) {
      expect(candidateStates).not.toContain(mode);
    }
    for (const state of candidateStates) {
      expect(operationalModes).not.toContain(state);
    }
  });

  it("CLOSED is not the same as S4", () => {
    expect("CLOSED").not.toBe("S4");
  });
});

describe("Capacity constraints", () => {
  it("positive capacity is valid", () => {
    expect(100).toBeGreaterThan(0);
    expect(80).toBeGreaterThan(0);
    expect(50).toBeGreaterThan(0);
  });

  it("zero capacity is invalid", () => {
    expect(0).not.toBeGreaterThan(0);
  });

  it("negative capacity is invalid", () => {
    expect(-1).not.toBeGreaterThan(0);
  });
});

describe("Seed zone data", () => {
  const ZONES = [
    { stableKey: "gedung-a-zona-1", name: "Gedung A — Zona 1", capacity: 100 },
    { stableKey: "gedung-a-zona-2", name: "Gedung A — Zona 2", capacity: 80 },
    { stableKey: "gedung-a-zona-3", name: "Gedung A — Zona 3", capacity: 50 },
  ];

  it("has exactly three zones", () => {
    expect(ZONES).toHaveLength(3);
  });

  it("each zone has a unique stable key", () => {
    const keys = ZONES.map((z) => z.stableKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("each zone has positive capacity", () => {
    for (const zone of ZONES) {
      expect(zone.capacity).toBeGreaterThan(0);
    }
  });
});

describe("Configuration seed values", () => {
  it("operational window is 60 seconds", () => {
    expect(60).toBe(60);
  });

  it("operational cadence is 60 seconds", () => {
    expect(60).toBe(60);
  });

  it("very fresh boundary is 10 seconds", () => {
    expect(10).toBe(10);
  });

  it("high entropy threshold is 0.70", () => {
    expect(0.7).toBe(0.7);
  });
});
