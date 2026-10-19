import { z } from "zod";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const deadStockQuerySchema = z.object({
  productLine: z.string().min(1).max(50).optional(),
});

export const vendorQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10))
    .pipe(z.number().int().min(1).max(100)),
  sortBy: z.enum(["revenue", "quantity", "products"]).optional().default("revenue"),
});

export const fulfillmentSlaQuerySchema = z.object({
  startDate: z
    .string()
    .regex(dateRegex, "Start date must be in YYYY-MM-DD format")
    .optional(),
  endDate: z
    .string()
    .regex(dateRegex, "End date must be in YYYY-MM-DD format")
    .optional(),
});

export type DeadStockQueryInput = z.infer<typeof deadStockQuerySchema>;
export type VendorQueryInput = z.infer<typeof vendorQuerySchema>;
export type FulfillmentSlaQueryInput = z.infer<typeof fulfillmentSlaQuerySchema>;
