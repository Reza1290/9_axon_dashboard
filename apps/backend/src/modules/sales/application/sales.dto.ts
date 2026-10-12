import { RevenueKPI, SalesTrendPoint } from "../domain/sales.repository";

export interface SalesKPIResponseDTO {
  metrics: RevenueKPI;
  filter: {
    startDate?: string;
    endDate?: string;
    officeCode?: string;
    productLine?: string;
  };
}

export interface SalesTrendResponseDTO {
  trends: SalesTrendPoint[];
}
