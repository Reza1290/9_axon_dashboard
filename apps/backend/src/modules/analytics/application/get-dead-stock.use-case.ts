import { IAnalyticsRepository } from "../domain/analytics.repository";
import { DeadStockQueryDTO, DeadStockResponseDTO } from "./analytics.dto";

export class GetDeadStockUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(query: DeadStockQueryDTO): Promise<DeadStockResponseDTO> {
    return this.analyticsRepository.getDeadStock(query.productLine);
  }
}
