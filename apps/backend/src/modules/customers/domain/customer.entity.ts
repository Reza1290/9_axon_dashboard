export interface CustomerEntity {
  customerNumber: number;
  customerName: string;
  contactLastName: string;
  contactFirstName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  postalCode: string | null;
  country: string;
  salesRepEmployeeNumber: number | null;
  creditLimit: number | null;
  totalOrders?: number;
  totalSpent?: number;
}
