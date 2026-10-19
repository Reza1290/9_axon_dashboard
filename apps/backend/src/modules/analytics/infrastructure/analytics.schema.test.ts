import { describe, it, expect } from "vitest";
import {
  deadStockQuerySchema,
  vendorQuerySchema,
  fulfillmentSlaQuerySchema,
} from "./analytics.schema";

describe("Analytics Validation Schemas", () => {
  describe("deadStockQuerySchema", () => {
    it("should accept valid productLine", () => {
      const result = deadStockQuerySchema.safeParse({ productLine: "Classic Cars" });
      expect(result.success).toBe(true);
    });

    it("should accept empty query", () => {
      const result = deadStockQuerySchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it("should reject excessively long productLine", () => {
      const result = deadStockQuerySchema.safeParse({ productLine: "a".repeat(60) });
      expect(result.success).toBe(false);
    });
  });

  describe("vendorQuerySchema", () => {
    it("should apply defaults for limit and sortBy", () => {
      const result = vendorQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.limit).toBe(10);
        expect(result.data.sortBy).toBe("revenue");
      }
    });

    it("should transform string limit to number", () => {
      const result = vendorQuerySchema.safeParse({ limit: "25", sortBy: "quantity" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.limit).toBe(25);
        expect(result.data.sortBy).toBe("quantity");
      }
    });

    it("should reject invalid sortBy enum", () => {
      const result = vendorQuerySchema.safeParse({ sortBy: "unknown_field" });
      expect(result.success).toBe(false);
    });
  });

  describe("fulfillmentSlaQuerySchema", () => {
    it("should accept valid date formats", () => {
      const result = fulfillmentSlaQuerySchema.safeParse({
        startDate: "2003-01-01",
        endDate: "2004-12-31",
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid date string", () => {
      const result = fulfillmentSlaQuerySchema.safeParse({
        startDate: "invalid-date",
      });
      expect(result.success).toBe(false);
    });
  });
});
