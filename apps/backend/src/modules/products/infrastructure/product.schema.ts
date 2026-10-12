import { z } from "zod";
import { ALLOWED_PRODUCT_LINES } from "../../sales/infrastructure/sales.schema";

export const productFilterQuerySchema = z.object({
  search: z.string().max(100).optional(),
  productLine: z.enum(ALLOWED_PRODUCT_LINES, {
    errorMap: () => ({ message: "Invalid productLine filter" }),
  }).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type ProductFilterQuery = z.infer<typeof productFilterQuerySchema>;
