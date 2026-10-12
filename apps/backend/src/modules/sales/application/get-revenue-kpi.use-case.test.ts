import { describe, it, expect, vi } from "vitest";
import { GetRevenueKPIUseCase } from "./get-revenue-kpi.use-case";
import { ISalesRepository, UserContext, RevenueKPI } from "../domain/sales.repository";

describe("GetRevenueKPIUseCase", () => {
  const mockMetrics: RevenueKPI = {
    totalRevenue: 345000.5,
    totalOrders: 120,
    averageOrderValue: 2875.0,
    totalCustomers: 45,
  };

  const user: UserContext = {
    userId: "usr-staff-01",
    role: "STAFF",
    employeeNumber: 1165,
    officeCode: "1",
  };

  it("should delegate to repository with user context and query filters", async () => {
    const repository: ISalesRepository = {
      getRevenueKPI: vi.fn().mockResolvedValue(mockMetrics),
      getRevenueTrend: vi.fn(),
    };

    const useCase = new GetRevenueKPIUseCase(repository);
    const filter = { startDate: "2004-01-01", endDate: "2004-06-30" };

    const result = await useCase.execute(user, filter);

    expect(result.metrics).toEqual(mockMetrics);
    expect(result.filter.startDate).toBe("2004-01-01");
    expect(repository.getRevenueKPI).toHaveBeenCalledWith(user, filter);
  });
});
