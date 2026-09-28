export interface Customer {
  customerNumber: number;
  customerName: string;
  contactFirstName: string;
  contactLastName: string;
  phone: string;
  city: string;
  country: string;
  creditLimit: number | null;
}
