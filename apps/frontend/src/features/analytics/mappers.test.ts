import { describe, expect, it } from "vitest";
import {
  DeadStockSummary,
  SlowestFulfillment,
  TopMarket,
} from "../../types/analytics";
import {
  DEFAULT_SLA_THRESHOLD_DAYS,
  SLA_BUCKETS,
  bucketFulfillmentsByLeadTime,
  buildDeadStockCards,
  buildMarketBars,
  buildMarketSummary,
  buildOnHoldCards,
  buildSalesRepLoadMetrics,
  buildVendorRankLabel,
  formatAverageDays,
  formatLeadTimeDays,
  isOverSlaThreshold,
  rankSalesRepsByRevenue,
} from "./mappers";

describe("buildDeadStockCards", () => {
  it("formats dead stock totals for summary cards", () => {
    const summary: DeadStockSummary = {
      totalDeadStockItems: 120,
      totalTiedCapital: 98765.43,
      items: [],
    };

    const cards = buildDeadStockCards(summary);

    expect(cards).toHaveLength(2);
    expect(cards[0].label).toBe("Total Dead Stock Items");
    expect(cards[0].value).toBe("120");
    expect(cards[1].label).toBe("Total Tied Capital");
    expect(cards[1].value).toBe("$98,765.43");
  });
});

describe("buildOnHoldCards", () => {
  it("formats revenue at risk and blocked order count", () => {
    const cards = buildOnHoldCards({
      blockedOrderCount: 3,
      totalRevenueAtRisk: 1583.2,
      orders: [],
    });

    expect(cards[0].label).toBe("Revenue at Risk");
    expect(cards[0].value).toBe("$1,583.20");
    expect(cards[0].caption).toBe("3 on hold order(s) awaiting clearance");
    expect(cards[1].value).toBe("3");
  });
});

describe("bucketFulfillmentsByLeadTime", () => {
  const fulfillments: SlowestFulfillment[] = [
    buildFulfillment(101, 2),
    buildFulfillment(102, 3),
    buildFulfillment(103, 6),
    buildFulfillment(104, 12),
    buildFulfillment(105, 25),
    buildFulfillment(106, 9),
  ];

  function buildFulfillment(
    orderNumber: number,
    leadTimeDays: number
  ): SlowestFulfillment {
    return {
      orderNumber,
      customerName: "Customer",
      orderDate: "2004-01-01",
      shippedDate: "2004-01-10",
      leadTimeDays,
      status: "Shipped",
    };
  }

  it("groups lead times into fixed day buckets", () => {
    const buckets = bucketFulfillmentsByLeadTime(fulfillments);

    expect(buckets.map((bucket) => bucket.label)).toEqual(
      SLA_BUCKETS.map((bucket) => bucket.label)
    );
    expect(buckets.map((bucket) => bucket.count)).toEqual([2, 1, 2, 1]);
  });

  it("returns zero counts when no fulfillments are provided", () => {
    const buckets = bucketFulfillmentsByLeadTime([]);

    expect(buckets.every((bucket) => bucket.count === 0)).toBe(true);
  });
});

describe("isOverSlaThreshold", () => {
  it("flags lead times above the default threshold", () => {
    expect(isOverSlaThreshold(DEFAULT_SLA_THRESHOLD_DAYS)).toBe(false);
    expect(isOverSlaThreshold(DEFAULT_SLA_THRESHOLD_DAYS + 1)).toBe(true);
  });

  it("supports a custom threshold", () => {
    expect(isOverSlaThreshold(3, 2)).toBe(true);
    expect(isOverSlaThreshold(2, 2)).toBe(false);
  });
});

describe("day formatters", () => {
  it("formats whole and fractional day values", () => {
    expect(formatAverageDays(3.74)).toBe("3.7");
    expect(formatAverageDays(4)).toBe("4");
    expect(formatLeadTimeDays(1)).toBe("1 day");
    expect(formatLeadTimeDays(20)).toBe("20 days");
  });
});

describe("rankSalesRepsByRevenue", () => {
  const representatives = [
    {
      employeeNumber: 1,
      fullName: "Rep A",
      officeCode: "1",
      city: "SF",
      totalAssignedCustomers: 5,
      totalOrdersGenerated: 10,
      totalRevenueGenerated: 1000,
    },
    {
      employeeNumber: 2,
      fullName: "Rep B",
      officeCode: "2",
      city: "Paris",
      totalAssignedCustomers: 10,
      totalOrdersGenerated: 20,
      totalRevenueGenerated: 4000,
    },
    {
      employeeNumber: 3,
      fullName: "Rep C",
      officeCode: "3",
      city: "Tokyo",
      totalAssignedCustomers: 8,
      totalOrdersGenerated: 15,
      totalRevenueGenerated: 1000,
    },
  ];

  it("sorts representatives by revenue descending with ranks", () => {
    const ranked = rankSalesRepsByRevenue(representatives);

    expect(ranked.map((entry) => entry.rep.fullName)).toEqual([
      "Rep B",
      "Rep A",
      "Rep C",
    ]);
    expect(ranked.map((entry) => entry.rank)).toEqual([1, 2, 3]);
  });

  it("scales bar widths relative to the highest revenue", () => {
    const ranked = rankSalesRepsByRevenue(representatives);

    expect(ranked[0].barWidthPercentage).toBe(100);
    expect(ranked[1].barWidthPercentage).toBe(25);
  });

  it("returns zero width percentages for empty input", () => {
    expect(rankSalesRepsByRevenue([])).toEqual([]);
  });
});

describe("buildSalesRepLoadMetrics", () => {
  const representatives = [
    {
      employeeNumber: 1,
      fullName: "Rep A",
      officeCode: "1",
      city: "SF",
      totalAssignedCustomers: 4,
      totalOrdersGenerated: 10,
      totalRevenueGenerated: 1000,
    },
    {
      employeeNumber: 2,
      fullName: "Rep B",
      officeCode: "2",
      city: "Paris",
      totalAssignedCustomers: 12,
      totalOrdersGenerated: 20,
      totalRevenueGenerated: 4000,
    },
  ];

  it("sorts by assigned customers and scales bars to the heaviest load", () => {
    const metrics = buildSalesRepLoadMetrics(representatives);

    expect(metrics.map((entry) => entry.rep.fullName)).toEqual(["Rep B", "Rep A"]);
    expect(metrics[0].barWidthPercentage).toBe(100);
    expect(metrics[1].barWidthPercentage).toBeCloseTo(33.33, 2);
  });
});

describe("buildMarketBars", () => {
  const topMarkets: TopMarket[] = [
    {
      country: "USA",
      customerCount: 36,
      orderCount: 112,
      totalRevenue: 3410500,
      revenueSharePercentage: 40,
    },
    {
      country: "Germany",
      customerCount: 13,
      orderCount: 40,
      totalRevenue: 1120400,
      revenueSharePercentage: 20,
    },
  ];

  it("sorts markets by share and scales bars to the leading market", () => {
    const bars = buildMarketBars([...topMarkets].reverse());

    expect(bars[0].country).toBe("USA");
    expect(bars[0].barWidthPercentage).toBe(100);
    expect(bars[1].barWidthPercentage).toBe(50);
  });

  it("keeps every market metric on the bar entry", () => {
    const bars = buildMarketBars(topMarkets);
    const usa = bars.find((bar) => bar.country === "USA");

    expect(usa).toMatchObject({
      revenue: 3410500,
      customerCount: 36,
      orderCount: 112,
      revenueSharePercentage: 40,
    });
  });
});

describe("buildMarketSummary", () => {
  it("sums the tracked market contribution", () => {
    const summary = buildMarketSummary({
      totalCountries: 26,
      topMarkets: [
        {
          country: "USA",
          customerCount: 36,
          orderCount: 112,
          totalRevenue: 3410500,
          revenueSharePercentage: 40,
        },
        {
          country: "Germany",
          customerCount: 13,
          orderCount: 40,
          totalRevenue: 1120400,
          revenueSharePercentage: 20,
        },
      ],
    });

    expect(summary[0].value).toBe("26");
    expect(summary[1].value).toBe("60%");
  });

  it("rounds fractional contribution to one decimal", () => {
    const summary = buildMarketSummary({
      totalCountries: 10,
      topMarkets: [
        {
          country: "USA",
          customerCount: 36,
          orderCount: 112,
          totalRevenue: 3410500,
          revenueSharePercentage: 33.34,
        },
        {
          country: "Germany",
          customerCount: 13,
          orderCount: 40,
          totalRevenue: 1120400,
          revenueSharePercentage: 16.67,
        },
      ],
    });

    expect(summary[1].value).toBe("50.0%");
  });
});

describe("buildVendorRankLabel", () => {
  it("renders a one based ranking label", () => {
    expect(buildVendorRankLabel(0)).toBe("#1");
    expect(buildVendorRankLabel(9)).toBe("#10");
  });
});
