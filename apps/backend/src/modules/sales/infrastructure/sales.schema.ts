import { z } from "zod";

export const salesFilterQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  productLine: z.string().optional(),
});

export type SalesFilterQuery = z.infer<typeof salesFilterQuerySchema>;
