import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
} from "@/modules/identity/application/password";

describe("Password hashing", () => {
  it("hashes a password to a non-plaintext string", async () => {
    const hash = await hashPassword("MyPassword123!");
    expect(hash).not.toBe("MyPassword123!");
    expect(hash.length).toBeGreaterThan(20);
  });

  it("verifies correct password", async () => {
    const hash = await hashPassword("TestPass456!");
    const valid = await verifyPassword("TestPass456!", hash);
    expect(valid).toBe(true);
  });

  it("rejects incorrect password", async () => {
    const hash = await hashPassword("CorrectPass789!");
    const valid = await verifyPassword("WrongPassword", hash);
    expect(valid).toBe(false);
  });

  it("produces different hashes for same password (salt)", async () => {
    const hash1 = await hashPassword("SamePassword");
    const hash2 = await hashPassword("SamePassword");
    expect(hash1).not.toBe(hash2);
  });

  it("rejects empty hash", async () => {
    const valid = await verifyPassword("anything", "");
    expect(valid).toBe(false);
  });
});
