import { ISalesRepository, UserContext, SalesQueryFilter } from "../domain/sales.repository";
import { SalesTrendResponseDTO } from "./sales.dto";

export class GetRevenueTrendUseCase {
  constructor(private readonly salesRepository: ISalesRepository) {}

  public async execute(user: UserContext, filter: SalesQueryFilter): Promise<SalesTrendResponseDTO> {
    const trends = await this.salesRepository.getRevenueTrend(user, filter);

    return {
      trends,
    };
  }
}
