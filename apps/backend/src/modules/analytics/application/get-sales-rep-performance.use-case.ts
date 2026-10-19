import { IAnalyticsRepository } from "../domain/analytics.repository";
import { UserContext } from "../../sales/domain/sales.repository";
import { SalesRepResponseDTO } from "./analytics.dto";

export class GetSalesRepPerformanceUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(user: UserContext): Promise<SalesRepResponseDTO> {
    const representatives = await this.analyticsRepository.getSalesRepPerformance(user);
    return { representatives };
  }
}
