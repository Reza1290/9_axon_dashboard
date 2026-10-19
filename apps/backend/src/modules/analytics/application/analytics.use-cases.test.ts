import { describe, it, expect, vi } from "vitest";
import { IAnalyticsRepository } from "../domain/analytics.repository";
import { GetDeadStockUseCase } from "./get-dead-stock.use-case";
import { GetVendorPerformanceUseCase } from "./get-vendor-performance.use-case";
import { GetOnHoldOrdersUseCase } from "./get-on-hold-orders.use-case";
import { GetFulfillmentSLAUseCase } from "./get-fulfillment-sla.use-case";
import { GetSalesRepPerformanceUseCase } from "./get-sales-rep-performance.use-case";
import { GetGeographicDistributionUseCase } from "./get-geographic-distribution.use-case";
import { UserContext } from "../../sales/domain/sales.repository";

describe("Analytics Use Cases Suite", () => {
  const mockRepo: IAnalyticsRepository = {
    getDeadStock: vi.fn(),
    getVendorPerformance: vi.fn(),
    getOnHoldOrders: vi.fn(),
    getFulfillmentSLA: vi.fn(),
    getSalesRepPerformance: vi.fn(),
    getGeographicDistribution: vi.fn(),
  };

  const adminUser: UserContext = {
    userId: "usr-admin",
    role: "ADMINISTRATOR",
    employeeNumber: null,
    officeCode: null,
  };

  it("GetDeadStockUseCase should delegate to repository with productLine filter", async () => {
    const mockData = { totalDeadStockItems: 1, totalTiedCapital: 5000, items: [] };
    vi.mocked(mockRepo.getDeadStock).mockResolvedValue(mockData);

    const useCase = new GetDeadStockUseCase(mockRepo);
    const result = await useCase.execute({ productLine: "Classic Cars" });

    expect(mockRepo.getDeadStock).toHaveBeenCalledWith("Classic Cars");
    expect(result).toEqual(mockData);
  });

  it("GetVendorPerformanceUseCase should delegate to repository and wrap in object", async () => {
    const mockVendors = [
      { vendorName: "Min Lin", totalProducts: 5, totalQuantitySold: 100, totalRevenue: 50000 },
    ];
    vi.mocked(mockRepo.getVendorPerformance).mockResolvedValue(mockVendors);

    const useCase = new GetVendorPerformanceUseCase(mockRepo);
    const result = await useCase.execute({ limit: 5, sortBy: "revenue" });

    expect(mockRepo.getVendorPerformance).toHaveBeenCalledWith(5, "revenue");
    expect(result).toEqual({ vendors: mockVendors });
  });

  it("GetOnHoldOrdersUseCase should delegate to repository with user context", async () => {
    const mockOnHold = { blockedOrderCount: 2, totalRevenueAtRisk: 12000, orders: [] };
    vi.mocked(mockRepo.getOnHoldOrders).mockResolvedValue(mockOnHold);

    const useCase = new GetOnHoldOrdersUseCase(mockRepo);
    const result = await useCase.execute(adminUser);

    expect(mockRepo.getOnHoldOrders).toHaveBeenCalledWith(adminUser);
    expect(result).toEqual(mockOnHold);
  });

  it("GetFulfillmentSLAUseCase should delegate date parameters to repository", async () => {
    const mockSla = { averageFulfillmentDays: 3.5, medianFulfillmentDays: 3, slowestFulfillments: [] };
    vi.mocked(mockRepo.getFulfillmentSLA).mockResolvedValue(mockSla);

    const useCase = new GetFulfillmentSLAUseCase(mockRepo);
    const result = await useCase.execute({ startDate: "2003-01-01", endDate: "2003-12-31" });

    expect(mockRepo.getFulfillmentSLA).toHaveBeenCalledWith("2003-01-01", "2003-12-31");
    expect(result).toEqual(mockSla);
  });

  it("GetSalesRepPerformanceUseCase should delegate to repository and wrap representatives", async () => {
    const mockReps = [
      {
        employeeNumber: 1370,
        fullName: "Gerard Hernandez",
        officeCode: "4",
        city: "Paris",
        totalAssignedCustomers: 10,
        totalOrdersGenerated: 30,
        totalRevenueGenerated: 250000,
      },
    ];
    vi.mocked(mockRepo.getSalesRepPerformance).mockResolvedValue(mockReps);

    const useCase = new GetSalesRepPerformanceUseCase(mockRepo);
    const result = await useCase.execute(adminUser);

    expect(mockRepo.getSalesRepPerformance).toHaveBeenCalledWith(adminUser);
    expect(result).toEqual({ representatives: mockReps });
  });

  it("GetGeographicDistributionUseCase should delegate to repository without arguments", async () => {
    const mockGeo = { totalCountries: 2, topMarkets: [] };
    vi.mocked(mockRepo.getGeographicDistribution).mockResolvedValue(mockGeo);

    const useCase = new GetGeographicDistributionUseCase(mockRepo);
    const result = await useCase.execute();

    expect(mockRepo.getGeographicDistribution).toHaveBeenCalled();
    expect(result).toEqual(mockGeo);
  });
});
