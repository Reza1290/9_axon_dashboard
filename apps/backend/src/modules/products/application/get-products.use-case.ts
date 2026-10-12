import { IProductRepository, ProductFilter, ProductLineSalesSummary } from "../domain/product.repository";
import { UserContext } from "../../sales/domain/sales.repository";
import { ProductListResponseDTO, ProductRoleDTO, mapProductToRoleDTO } from "./product.dto";

export class GetProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  public async getList(user: UserContext, filter: ProductFilter): Promise<ProductListResponseDTO> {
    const page = filter.page && filter.page > 0 ? filter.page : 1;
    const limit = filter.limit && filter.limit > 0 && filter.limit <= 100 ? filter.limit : 20;

    const { items, total } = await this.productRepository.getProducts(user, {
      ...filter,
      page,
      limit,
    });

    const mapped = items.map((p) => mapProductToRoleDTO(p, user.role));

    return {
      items: mapped,
      total,
      page,
      limit,
    };
  }

  public async getTopSelling(user: UserContext, limit = 10): Promise<ProductRoleDTO[]> {
    const items = await this.productRepository.getTopSellingProducts(user, limit);
    return items.map((p) => mapProductToRoleDTO(p, user.role));
  }

  public async getProductLineBreakdown(user: UserContext): Promise<ProductLineSalesSummary[]> {
    return this.productRepository.getProductLineSales(user);
  }
}
