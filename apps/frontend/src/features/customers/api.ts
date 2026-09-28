import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { Customer } from "../../types/customers";

export function fetchCustomers(): Promise<ApiResponse<Customer[]>> {
  return apiClient<Customer[]>("/customers");
}
