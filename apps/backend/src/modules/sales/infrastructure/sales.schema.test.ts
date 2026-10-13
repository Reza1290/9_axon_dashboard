import { describe, it, expect } from "vitest";
import { salesFilterQuerySchema } from "./sales.schema";

describe("salesFilterQuerySchema", () => {
  it("should validate allowed office code and allowed product line", () => {
    const valid = {
      startDate: "2004-01-01",
      endDate: "2004-12-31",
      officeCode: "1",
      productLine: "Classic Cars",
    };

    const result = salesFilterQuerySchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("should reject disallowed office code", () => {
    const invalid = {
      officeCode: "99",
    };

    const result = salesFilterQuerySchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("should reject disallowed product line", () => {
    const invalid = {
      productLine: "Spaceships",
    };

    const result = salesFilterQuerySchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("should reject invalid date format", () => {
    const invalid = {
      startDate: "01/01/2004",
    };

    const result = salesFilterQuerySchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});
