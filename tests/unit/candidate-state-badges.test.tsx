import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CandidateStateBadge,
  CANDIDATE_STATE_LABELS,
  type CandidateState,
} from "@/components/candidate-state-badge";
import {
  OperationalModeBadge,
  type OperationalMode,
} from "@/components/operational-mode-badge";
import {
  OutcomeTypeBadge,
  type OutcomeType,
} from "@/components/outcome-type-badge";

describe("CandidateStateBadge", () => {
  const states: CandidateState[] = ["S1", "S2", "S3", "S4"];

  for (const state of states) {
    it(`renders ${state} with canonical label and aria-label`, () => {
      const html = renderToStaticMarkup(<CandidateStateBadge state={state} />);
      expect(html).toContain(state);
      expect(html).toContain(CANDIDATE_STATE_LABELS[state]);
      expect(html).toContain(`Candidate State ${state}`);
    });
  }

  it("does not include S5 anywhere", () => {
    for (const state of states) {
      const html = renderToStaticMarkup(<CandidateStateBadge state={state} />);
      expect(html).not.toContain("S5");
    }
  });

  it("S4 (Penuh) uses a distinct visual from Closed", () => {
    const s4Html = renderToStaticMarkup(<CandidateStateBadge state="S4" />);
    const closedHtml = renderToStaticMarkup(
      <OperationalModeBadge mode="CLOSED" />,
    );
    // S4 uses s4 color tokens, Closed uses closed color tokens
    expect(s4Html).toContain("s4");
    expect(closedHtml).toContain("closed");
    // They must not share the same class
    expect(s4Html).not.toContain("closed");
  });
});

describe("OperationalModeBadge", () => {
  const modes: OperationalMode[] = [
    "OPEN",
    "CLOSED",
    "RESTRICTED",
    "MAINTENANCE",
    "UNKNOWN_OPERATIONAL_MODE",
  ];

  for (const mode of modes) {
    it(`renders ${mode} with aria-label`, () => {
      const html = renderToStaticMarkup(<OperationalModeBadge mode={mode} />);
      expect(html).toContain("Operational Mode");
    });
  }

  it("CLOSED is visually distinct from S4", () => {
    const closedHtml = renderToStaticMarkup(
      <OperationalModeBadge mode="CLOSED" />,
    );
    const s4Html = renderToStaticMarkup(<CandidateStateBadge state="S4" />);
    expect(closedHtml).toContain("closed");
    expect(s4Html).toContain("s4");
    expect(closedHtml).not.toContain("s4");
  });
});

describe("OutcomeTypeBadge", () => {
  it("renders NO_OPERATIONAL_RECORD with correct label", () => {
    const html = renderToStaticMarkup(
      <OutcomeTypeBadge type="NO_OPERATIONAL_RECORD" />,
    );
    expect(html).toContain("Belum Ada Catatan Operasional");
  });

  it("SAFE_ABSTENTION is visually distinct from TECHNICAL_FAILURE", () => {
    const abstentionHtml = renderToStaticMarkup(
      <OutcomeTypeBadge type="SAFE_ABSTENTION" />,
    );
    const failureHtml = renderToStaticMarkup(
      <OutcomeTypeBadge type="TECHNICAL_FAILURE" />,
    );
    expect(abstentionHtml).toContain("unavailable");
    expect(failureHtml).toContain("techFailure");
    expect(abstentionHtml).not.toContain("techFailure");
    expect(failureHtml).not.toContain("unavailable");
  });

  it("does not render S5 as an outcome type", () => {
    const types: OutcomeType[] = [
      "ESTIMATE",
      "SAFE_ABSTENTION",
      "TECHNICAL_FAILURE",
      "NO_OPERATIONAL_RECORD",
    ];
    for (const t of types) {
      const html = renderToStaticMarkup(<OutcomeTypeBadge type={t} />);
      expect(html).not.toContain("S5");
    }
  });
});
