import { z } from "zod";

export const customerFilterQuerySchema = z.object({
  search: z.string().max(100).optional(),
  country: z.string().max(50).optional(),
  city: z.string().max(50).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CustomerFilterQuery = z.infer<typeof customerFilterQuerySchema>;
