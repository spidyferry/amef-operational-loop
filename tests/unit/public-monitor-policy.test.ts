import { describe, expect, it } from "vitest";
import {
  PUBLIC_STATUS_MESSAGE,
  TECHNICAL_STATUS_MESSAGE,
} from "@/modules/publication/application/public-monitor-service";
describe("public monitor canonical display", () => {
  it("keeps no record distinct", () =>
    expect(PUBLIC_STATUS_MESSAGE).toContain(
      "Belum ada hasil operasional AMEF",
    ));
  it("keeps technical failure distinct from Unavailable", () =>
    expect(TECHNICAL_STATUS_MESSAGE).not.toContain("Unavailable"));
  it("never introduces S5 in presentation constants", () =>
    expect(`${PUBLIC_STATUS_MESSAGE}${TECHNICAL_STATUS_MESSAGE}`).not.toContain(
      "S5",
    ));
});
