import { UserContext } from "../../sales/domain/sales.repository";
import { CustomerEntity } from "./customer.entity";

export interface CustomerFilter {
  country?: string;
  city?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ICustomerRepository {
  getCustomers(user: UserContext, filter: CustomerFilter): Promise<{ items: CustomerEntity[]; total: number }>;
  getCustomerById(user: UserContext, customerNumber: number): Promise<CustomerEntity | null>;
}
