import { z } from "zod";

export const ALLOWED_OFFICE_CODES = ["1", "2", "3", "4", "5", "6", "7"] as const;

export const ALLOWED_PRODUCT_LINES = [
  "Classic Cars",
  "Motorcycles",
  "Planes",
  "Ships",
  "Trains",
  "Trucks and Buses",
  "Vintage Cars",
] as const;

export const salesFilterQuerySchema = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid startDate format, expected YYYY-MM-DD")
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid endDate format, expected YYYY-MM-DD")
    .optional(),
  officeCode: z.enum(ALLOWED_OFFICE_CODES, {
    errorMap: () => ({ message: "Invalid officeCode filter" }),
  }).optional(),
  productLine: z.enum(ALLOWED_PRODUCT_LINES, {
    errorMap: () => ({ message: "Invalid productLine filter" }),
  }).optional(),
});

export type SalesFilterQuery = z.infer<typeof salesFilterQuerySchema>;
