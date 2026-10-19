import { IAnalyticsRepository } from "../domain/analytics.repository";
import { VendorQueryDTO, VendorResponseDTO } from "./analytics.dto";

export class GetVendorPerformanceUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(query: VendorQueryDTO): Promise<VendorResponseDTO> {
    const vendors = await this.analyticsRepository.getVendorPerformance(
      query.limit,
      query.sortBy
    );
    return { vendors };
  }
}
