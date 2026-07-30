import { describe, it, expect } from "vitest";
import {
  ValidationError,
  AuthorizationError,
  ConflictError,
  NotFoundError,
  TechnicalError,
  SemanticOutcomeError,
} from "@/shared/errors";
import {
  mapErrorToHttp,
  isClientError,
  shouldExposeDetails,
} from "@/shared/error-mapper";

describe("Error mapping", () => {
  it("maps ValidationError to 400", () => {
    const e = new ValidationError("VAL_001", "Invalid input");
    const m = mapErrorToHttp(e);
    expect(m.httpStatus).toBe(400);
    expect(m.publicCode).toBe("VAL_001");
  });

  it("maps AuthorizationError to 403", () => {
    const e = new AuthorizationError("AUTH_001", "Forbidden");
    expect(mapErrorToHttp(e).httpStatus).toBe(403);
  });

  it("maps ConflictError to 409", () => {
    const e = new ConflictError("CONF_001", "Conflict");
    expect(mapErrorToHttp(e).httpStatus).toBe(409);
  });

  it("maps NotFoundError to 404", () => {
    const e = new NotFoundError("NF_001", "Not found");
    expect(mapErrorToHttp(e).httpStatus).toBe(404);
  });

  it("maps TechnicalError to 500", () => {
    const e = new TechnicalError("TECH_001", "Database down");
    expect(mapErrorToHttp(e).httpStatus).toBe(500);
  });

  it("maps SemanticOutcomeError to 422", () => {
    const e = new SemanticOutcomeError("SEM_001", "Not Qualified");
    expect(mapErrorToHttp(e).httpStatus).toBe(422);
  });

  it("isClientError returns false for technical errors", () => {
    expect(isClientError(new TechnicalError("T", "x"))).toBe(false);
    expect(isClientError(new ValidationError("V", "x"))).toBe(true);
  });

  it("shouldExposeDetails returns false for technical errors", () => {
    expect(shouldExposeDetails(new TechnicalError("T", "x"))).toBe(false);
    expect(shouldExposeDetails(new ValidationError("V", "x"))).toBe(true);
  });

  it("toJSON includes context when provided", () => {
    const e = new ValidationError("V", "bad", { field: "email" });
    const json = e.toJSON();
    expect(json.context).toEqual({ field: "email" });
    expect(json.category).toBe("validation");
  });
});
