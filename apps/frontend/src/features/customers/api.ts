import { apiClient } from "../../lib/api-client";
import { ApiResponse } from "../../types/api";
import { CustomerListResponse } from "../../types/customers";

export function fetchCustomers(): Promise<ApiResponse<CustomerListResponse>> {
  return apiClient<CustomerListResponse>("/customers");
}
