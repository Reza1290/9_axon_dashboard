"use client";

import { ApiQueryState, useApiQuery } from "../../lib/use-api-query";
import { Order } from "../../types/orders";

export function useOrders(): ApiQueryState<Order[]> {
  return useApiQuery<Order[]>("/orders");
}
