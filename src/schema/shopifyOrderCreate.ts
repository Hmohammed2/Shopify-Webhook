import { z } from "zod";

export const ShopifyOrderCreateSchema = z.object({
  id: z.number(),
  total_price: z.string(),
  customer: z
    .object({
      first_name: z.string().nullable(),
      last_name: z.string().nullable(),
      email: z.string().email().nullable(),
    })
    .nullable(),
  billing_address: z
    .object({
      first_name: z.string().nullable(),
      address1: z.string().nullable(),
    })
    .nullable(),
});

export type ShopifyOrderCreate = z.infer<typeof ShopifyOrderCreateSchema>;
