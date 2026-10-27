import { IAnalyticsRepository } from "../domain/analytics.repository";
import { CanvasOverviewData, CanvasOverviewFilter } from "../domain/analytics.types";
import { UserContext } from "../../sales/domain/sales.repository";

export class GetCanvasOverviewUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(
    user: UserContext,
    filter: CanvasOverviewFilter
  ): Promise<CanvasOverviewData> {
    return this.analyticsRepository.getCanvasOverview(user, filter);
  }
}
