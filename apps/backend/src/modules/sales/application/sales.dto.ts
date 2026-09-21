import { SalesMetrics } from "../domain/sales.repository";

export interface SalesSummaryResponseDTO {
  metrics: SalesMetrics;
  period: {
    startDate?: string;
    endDate?: string;
  };
}
