import { ISalesRepository, UserContext, SalesQueryFilter } from "../domain/sales.repository";
import { SalesKPIResponseDTO } from "./sales.dto";

export class GetRevenueKPIUseCase {
  constructor(private readonly salesRepository: ISalesRepository) {}

  public async execute(user: UserContext, filter: SalesQueryFilter): Promise<SalesKPIResponseDTO> {
    const metrics = await this.salesRepository.getRevenueKPI(user, filter);

    return {
      metrics,
      filter: {
        startDate: filter.startDate,
        endDate: filter.endDate,
        officeCode: filter.officeCode,
        productLine: filter.productLine,
      },
    };
  }
}
