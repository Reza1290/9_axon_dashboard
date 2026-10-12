import { UserContext } from "../../sales/domain/sales.repository";
import { ProductEntity } from "./product.entity";

export interface ProductFilter {
  productLine?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ProductLineSalesSummary {
  productLine: string;
  totalProducts: number;
  totalQuantitySold: number;
  totalRevenue: number;
}

export interface IProductRepository {
  getProducts(user: UserContext, filter: ProductFilter): Promise<{ items: ProductEntity[]; total: number }>;
  getTopSellingProducts(user: UserContext, limit?: number): Promise<ProductEntity[]>;
  getProductLineSales(user: UserContext): Promise<ProductLineSalesSummary[]>;
}
