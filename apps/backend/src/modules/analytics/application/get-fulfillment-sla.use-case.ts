import { IAnalyticsRepository } from "../domain/analytics.repository";
import { FulfillmentSlaQueryDTO, FulfillmentSlaResponseDTO } from "./analytics.dto";

export class GetFulfillmentSLAUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(query: FulfillmentSlaQueryDTO): Promise<FulfillmentSlaResponseDTO> {
    return this.analyticsRepository.getFulfillmentSLA(query.startDate, query.endDate);
  }
}
