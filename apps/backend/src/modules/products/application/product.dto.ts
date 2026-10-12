import { ProductEntity } from "../domain/product.entity";
import { UserRole } from "../../auth/domain/user.entity";

export interface ProductRoleDTO {
  productCode: string;
  productName: string;
  productLine: string;
  productScale: string;
  productVendor: string;
  productDescription: string;
  quantityInStock: number;
  buyPrice?: number;
  MSRP: number;
  totalQuantitySold: number;
  totalSalesAmount: number;
}

export const mapProductToRoleDTO = (
  entity: ProductEntity,
  role: UserRole
): ProductRoleDTO => {
  const dto: ProductRoleDTO = {
    productCode: entity.productCode,
    productName: entity.productName,
    productLine: entity.productLine,
    productScale: entity.productScale,
    productVendor: entity.productVendor,
    productDescription: entity.productDescription,
    quantityInStock: entity.quantityInStock,
    MSRP: entity.MSRP,
    totalQuantitySold: entity.totalQuantitySold ?? 0,
    totalSalesAmount: Number((entity.totalSalesAmount ?? 0).toFixed(2)),
  };

  if (role === "EXECUTIVE" || role === "MANAGER" || role === "ADMINISTRATOR") {
    dto.buyPrice = entity.buyPrice;
  }

  return dto;
};

export interface ProductListResponseDTO {
  items: ProductRoleDTO[];
  total: number;
  page: number;
  limit: number;
}
