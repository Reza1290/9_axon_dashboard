import { CustomerEntity } from "../domain/customer.entity";
import { UserRole } from "../../auth/domain/user.entity";

export interface CustomerRoleDTO {
  customerNumber: number;
  customerName: string;
  contactName: string;
  phone: string;
  city: string;
  country: string;
  salesRepEmployeeNumber: number | null;
  creditLimit?: number;
  totalOrders: number;
  totalSpent: number;
}

export const mapCustomerToRoleDTO = (
  entity: CustomerEntity,
  role: UserRole
): CustomerRoleDTO => {
  const contactName = `${entity.contactFirstName} ${entity.contactLastName}`.trim();
  const totalOrders = entity.totalOrders ?? 0;
  const totalSpent = Number((entity.totalSpent ?? 0).toFixed(2));

  const dto: CustomerRoleDTO = {
    customerNumber: entity.customerNumber,
    customerName: entity.customerName,
    contactName,
    phone: entity.phone,
    city: entity.city,
    country: entity.country,
    salesRepEmployeeNumber: entity.salesRepEmployeeNumber,
    totalOrders,
    totalSpent,
  };

  if (role === "EXECUTIVE" || role === "MANAGER" || role === "ADMINISTRATOR") {
    if (entity.creditLimit !== null && entity.creditLimit !== undefined) {
      dto.creditLimit = Number(entity.creditLimit);
    }
  }

  return dto;
};

export interface CustomerListResponseDTO {
  items: CustomerRoleDTO[];
  total: number;
  page: number;
  limit: number;
}
