import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { Order } from "../../types/orders";

export function fetchOrders(): Promise<ApiResponse<Order[]>> {
  return apiClient<Order[]>("/orders");
}
