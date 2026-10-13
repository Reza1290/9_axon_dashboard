import { describe, it, expect } from "vitest";
import { mapProductToRoleDTO } from "./product.dto";
import { ProductEntity } from "../domain/product.entity";

describe("ProductRoleDTO Masking per DK-23 & DK-30", () => {
  const product: ProductEntity = {
    productCode: "S10_1678",
    productName: "1969 Harley Davidson Ultimate Chopper",
    productLine: "Motorcycles",
    productScale: "1:10",
    productVendor: "Min Lin Diecast",
    productDescription: "This replica features working kickstand, front suspension, gear-shift lever.",
    quantityInStock: 7933,
    buyPrice: 48.81,
    MSRP: 95.7,
    totalQuantitySold: 1057,
    totalSalesAmount: 93450.25,
  };

  it("must omit buyPrice when mapped for STAFF role", () => {
    const dto = mapProductToRoleDTO(product, "STAFF");

    expect(dto.productCode).toBe("S10_1678");
    expect(dto.productName).toBe("1969 Harley Davidson Ultimate Chopper");
    expect(dto.MSRP).toBe(95.7);
    expect(dto.buyPrice).toBeUndefined();
    expect("buyPrice" in dto).toBe(false);
  });

  it("must include buyPrice when mapped for MANAGER role", () => {
    const dto = mapProductToRoleDTO(product, "MANAGER");

    expect(dto.buyPrice).toBe(48.81);
  });

  it("must include buyPrice when mapped for EXECUTIVE role", () => {
    const dto = mapProductToRoleDTO(product, "EXECUTIVE");

    expect(dto.buyPrice).toBe(48.81);
  });

  it("must include buyPrice when mapped for ADMINISTRATOR role", () => {
    const dto = mapProductToRoleDTO(product, "ADMINISTRATOR");

    expect(dto.buyPrice).toBe(48.81);
  });
});
