import { describe, it, expect } from "vitest";
import { cn, formatCurrency, formatDate, formatNumber } from "./utils";

describe("utils", () => {
  describe("cn", () => {
    it("should merge class names correctly", () => {
      const result = cn("text-red-500", "bg-blue-500");
      expect(result).toBe("text-red-500 bg-blue-500");
    });

    it("should resolve conflicting tailwind classes", () => {
      const result = cn("p-4", "p-8");
      expect(result).toBe("p-8");
    });

    it("should ignore falsy values", () => {
      const result = cn("text-sm", false && "hidden", null, undefined);
      expect(result).toBe("text-sm");
    });
  });

  describe("formatCurrency", () => {
    it("should format number to USD currency format", () => {
      const result = formatCurrency(1250.5);
      expect(result).toBe("$1,250.50");
    });

    it("should format zero correctly", () => {
      const result = formatCurrency(0);
      expect(result).toBe("$0.00");
    });
  });

  describe("formatNumber", () => {
    it("should format integers without decimals", () => {
      expect(formatNumber(326)).toBe("326");
    });

    it("should add thousands separators", () => {
      expect(formatNumber(1234567)).toBe("1,234,567");
    });
  });

  describe("formatDate", () => {
    it("should format ISO date strings to a readable format", () => {
      expect(formatDate("2003-10-22")).toBe("Oct 22, 2003");
    });

    it("should return the raw value when parsing fails", () => {
      expect(formatDate("not-a-date")).toBe("not-a-date");
    });
  });
});
