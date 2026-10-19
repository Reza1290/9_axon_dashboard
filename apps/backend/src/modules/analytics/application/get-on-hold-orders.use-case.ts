import { IAnalyticsRepository } from "../domain/analytics.repository";
import { UserContext } from "../../sales/domain/sales.repository";
import { OnHoldResponseDTO } from "./analytics.dto";

export class GetOnHoldOrdersUseCase {
  constructor(private readonly analyticsRepository: IAnalyticsRepository) {}

  public async execute(user: UserContext): Promise<OnHoldResponseDTO> {
    return this.analyticsRepository.getOnHoldOrders(user);
  }
}
