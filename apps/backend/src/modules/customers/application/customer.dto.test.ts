import { describe, it, expect } from "vitest";
import { mapCustomerToRoleDTO } from "./customer.dto";
import { CustomerEntity } from "../domain/customer.entity";

describe("CustomerRoleDTO Masking per DK-23", () => {
  const customer: CustomerEntity = {
    customerNumber: 103,
    customerName: "Atelier graphique",
    contactLastName: "Schmitt",
    contactFirstName: "Carine",
    phone: "40.32.2555",
    addressLine1: "54, rue Royale",
    addressLine2: null,
    city: "Nantes",
    state: null,
    postalCode: "44000",
    country: "France",
    salesRepEmployeeNumber: 1370,
    creditLimit: 21000.0,
    totalOrders: 3,
    totalSpent: 24179.96,
  };

  it("must omit creditLimit when mapped for STAFF role", () => {
    const dto = mapCustomerToRoleDTO(customer, "STAFF");

    expect(dto.customerNumber).toBe(103);
    expect(dto.customerName).toBe("Atelier graphique");
    expect(dto.contactName).toBe("Carine Schmitt");
    expect(dto.creditLimit).toBeUndefined();
    expect("creditLimit" in dto).toBe(false);
  });

  it("must include creditLimit when mapped for MANAGER role", () => {
    const dto = mapCustomerToRoleDTO(customer, "MANAGER");

    expect(dto.creditLimit).toBe(21000.0);
  });

  it("must include creditLimit when mapped for EXECUTIVE role", () => {
    const dto = mapCustomerToRoleDTO(customer, "EXECUTIVE");

    expect(dto.creditLimit).toBe(21000.0);
  });

  it("must include creditLimit when mapped for ADMINISTRATOR role", () => {
    const dto = mapCustomerToRoleDTO(customer, "ADMINISTRATOR");

    expect(dto.creditLimit).toBe(21000.0);
  });
});
