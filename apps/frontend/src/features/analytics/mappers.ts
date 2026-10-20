import { formatCurrency, formatNumber } from "../../lib/utils";
import {
  DeadStockSummary,
  MarketDistribution,
  OnHoldSummary,
  SalesRepPerformance,
  SlowestFulfillment,
  TopMarket,
  VendorSortBy,
} from "../../types/analytics";

export const DEFAULT_SLA_THRESHOLD_DAYS = 7;

export interface SummaryCardItem {
  label: string;
  value: string;
  caption?: string;
}

export function buildDeadStockCards(
  summary: DeadStockSummary
): SummaryCardItem[] {
  return [
    {
      label: "Total Dead Stock Items",
      value: formatNumber(summary.totalDeadStockItems),
      caption: "Products with warehouse stock but no recorded sales",
    },
    {
      label: "Total Tied Capital",
      value: formatCurrency(summary.totalTiedCapital),
      caption: "Idle capital locked in unsold inventory",
    },
  ];
}

export function buildOnHoldCards(summary: OnHoldSummary): SummaryCardItem[] {
  return [
    {
      label: "Revenue at Risk",
      value: formatCurrency(summary.totalRevenueAtRisk),
      caption: `${formatNumber(summary.blockedOrderCount)} on hold order(s) awaiting clearance`,
    },
    {
      label: "Blocked Orders",
      value: formatNumber(summary.blockedOrderCount),
      caption: "Orders currently flagged as On Hold",
    },
  ];
}

export const SLA_BUCKETS: readonly {
  label: string;
  minDays: number;
  maxDays: number;
}[] = [
  { label: "1-3 days", minDays: 1, maxDays: 3 },
  { label: "4-7 days", minDays: 4, maxDays: 7 },
  { label: "8-14 days", minDays: 8, maxDays: 14 },
  { label: "15+ days", minDays: 15, maxDays: Number.POSITIVE_INFINITY },
];

export interface LeadTimeBucket {
  label: string;
  count: number;
}

export function bucketFulfillmentsByLeadTime(
  fulfillments: SlowestFulfillment[]
): LeadTimeBucket[] {
  return SLA_BUCKETS.map((bucket) => ({
    label: bucket.label,
    count: fulfillments.filter(
      (fulfillment) =>
        fulfillment.leadTimeDays >= bucket.minDays &&
        fulfillment.leadTimeDays <= bucket.maxDays
    ).length,
  }));
}

export function isOverSlaThreshold(
  leadTimeDays: number,
  thresholdDays: number = DEFAULT_SLA_THRESHOLD_DAYS
): boolean {
  return leadTimeDays > thresholdDays;
}

export function formatLeadTimeDays(days: number): string {
  return `${days} day${days === 1 ? "" : "s"}`;
}

export function formatAverageDays(days: number): string {
  const rounded = Math.round(days * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

export interface RankedSalesRep {
  rep: SalesRepPerformance;
  rank: number;
  barWidthPercentage: number;
}

export function rankSalesRepsByRevenue(
  representatives: SalesRepPerformance[]
): RankedSalesRep[] {
  const maxRevenue = representatives.reduce(
    (max, rep) => Math.max(max, rep.totalRevenueGenerated),
    0
  );

  return [...representatives]
    .sort((a, b) => b.totalRevenueGenerated - a.totalRevenueGenerated)
    .map((rep, index) => ({
      rep,
      rank: index + 1,
      barWidthPercentage: maxRevenue > 0 ? (rep.totalRevenueGenerated / maxRevenue) * 100 : 0,
    }));
}

export interface SalesRepLoadMetric {
  rep: SalesRepPerformance;
  barWidthPercentage: number;
}

export function buildSalesRepLoadMetrics(
  representatives: SalesRepPerformance[]
): SalesRepLoadMetric[] {
  const maxCustomers = representatives.reduce(
    (max, rep) => Math.max(max, rep.totalAssignedCustomers),
    0
  );

  return [...representatives]
    .sort((a, b) => b.totalAssignedCustomers - a.totalAssignedCustomers)
    .map((rep) => ({
      rep,
      barWidthPercentage:
        maxCustomers > 0 ? (rep.totalAssignedCustomers / maxCustomers) * 100 : 0,
    }));
}

export interface MarketBar {
  country: string;
  revenue: number;
  customerCount: number;
  orderCount: number;
  revenueSharePercentage: number;
  barWidthPercentage: number;
}

export function buildMarketBars(topMarkets: TopMarket[]): MarketBar[] {
  const maxShare = topMarkets.reduce(
    (max, market) => Math.max(max, market.revenueSharePercentage),
    0
  );

  return [...topMarkets]
    .sort((a, b) => b.revenueSharePercentage - a.revenueSharePercentage)
    .map((market) => ({
      country: market.country,
      revenue: market.totalRevenue,
      customerCount: market.customerCount,
      orderCount: market.orderCount,
      revenueSharePercentage: market.revenueSharePercentage,
      barWidthPercentage:
        maxShare > 0 ? (market.revenueSharePercentage / maxShare) * 100 : 0,
    }));
}

export function buildMarketSummary(
  distribution: MarketDistribution
): SummaryCardItem[] {
  const worldwideShare = distribution.topMarkets
    .map((market) => market.revenueSharePercentage)
    .reduce((total, share) => total + share, 0);

  return [
    {
      label: "Countries Served",
      value: formatNumber(distribution.totalCountries),
      caption: "Countries with recorded sales activity",
    },
    {
      label: "Top Market Contribution",
      value: `${Number.isInteger(worldwideShare) ? worldwideShare : worldwideShare.toFixed(1)}%`,
      caption: "Combined omzet share of tracked markets",
    },
  ];
}

export const VENDOR_SORT_OPTIONS: readonly {
  key: VendorSortBy;
  label: string;
}[] = [
  { key: "revenue", label: "Omzet" },
  { key: "quantity", label: "Units Sold" },
  { key: "products", label: "Products" },
];

export function buildVendorRankLabel(index: number): string {
  return `#${index + 1}`;
}
