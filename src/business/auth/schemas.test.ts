import { describe, expect, it } from "vitest";
import { codeSchema, companyNameSchema, taxNumberSchema, loginPasswordSchema, newPasswordSchema, phoneSchema, problem, termsSchema } from "./schemas";

describe("auth schemas", () => {
  it("checks the 9-digit phone number", () => {
    expect(problem(phoneSchema, "705495589")).toBeNull();
    expect(problem(phoneSchema, "70549558")).toBe("Enter your 9-digit mobile number.");
  });

  it("checks passwords, codes and the terms box", () => {
    expect(problem(loginPasswordSchema, "")).toBe("Enter your password.");
    expect(problem(newPasswordSchema, "short")).toBe("Use at least 8 characters.");
    expect(problem(newPasswordSchema, "long enough")).toBeNull();
    expect(problem(codeSchema, "12345")).toBe("Enter the 6-digit code.");
    expect(problem(codeSchema, "123456")).toBeNull();
    expect(problem(termsSchema, false)).toBe("Please agree to the Terms of Service and Privacy Policy.");
    expect(problem(termsSchema, true)).toBeNull();
  });

  it("checks the optional TIN and company name", () => {
    expect(problem(taxNumberSchema, "")).toBeNull();
    expect(problem(taxNumberSchema, "4501786902")).toBeNull();
    expect(problem(taxNumberSchema, "450178690")).toBe("The TIN has 10 digits.");
    expect(problem(taxNumberSchema, "4501786903")).toBe("The TIN must end with 1 or 2.");
    expect(problem(companyNameSchema, "x".repeat(201))).toBe("Use at most 200 characters.");
  });
});
