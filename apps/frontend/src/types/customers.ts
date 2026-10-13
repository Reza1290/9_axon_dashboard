export interface Customer {
  customerNumber: number;
  customerName: string;
  contactName: string;
  phone: string;
  city: string;
  country: string;
  salesRepEmployeeNumber: number | null;
  creditLimit?: number | null;
  totalOrders: number;
  totalSpent: number;
}

export interface CustomerListResponse {
  items: Customer[];
  total: number;
  page: number;
  limit: number;
}
