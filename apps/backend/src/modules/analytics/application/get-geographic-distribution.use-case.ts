import { IAnalyticsRepository } from "../domain/analytics.repository";
import { GeographicDistributionResponseDTO } from "./analytics.dto";

export class GetGeographicDistributionUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(): Promise<GeographicDistributionResponseDTO> {
    return this.analyticsRepository.getGeographicDistribution();
  }
}
