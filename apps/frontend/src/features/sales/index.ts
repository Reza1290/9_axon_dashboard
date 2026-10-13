export { SalesAnalytics } from "./components/sales-analytics";
export { KpiGrid } from "./components/kpi-grid";
export { SalesTrendPanel } from "./components/sales-trend-panel";
export { TrendChart } from "./components/trend-chart";
export { useSalesOverview } from "./use-sales-overview";
export { useSalesTrend } from "./use-sales-trend";
export {
  fetchSalesOverview,
  fetchSalesTrend,
  buildSalesOverviewEndpoint,
  buildSalesTrendEndpoint,
} from "./api";
export {
  buildKpiItems,
  toTrendSeries,
  formatTrendValue,
  computeTrendGeometry,
} from "./mappers";
export type { TrendMetric, TrendPoint, ChartPoint, TrendGeometry } from "./mappers";
