import { DollarSign, LucideIcon, ShoppingCart, TrendingUp, Users } from "lucide-react";
import { formatCurrency, formatNumber } from "../../lib/utils";
import { SalesMetrics, SalesTrendPoint } from "../../types/sales";

export interface KpiItem {
  title: string;
  value: string;
  icon: LucideIcon;
}

export type TrendMetric = "revenue" | "orderCount";

export interface TrendPoint {
  period: string;
  value: number;
}

export interface ChartPoint extends TrendPoint {
  x: number;
  y: number;
}

export interface TrendGeometry {
  points: ChartPoint[];
  linePath: string;
  areaPath: string;
  maxValue: number;
}

export const DEFAULT_CHART_WIDTH = 640;
export const DEFAULT_CHART_HEIGHT = 260;
export const DEFAULT_CHART_PADDING = 32;

export function buildKpiItems(metrics: SalesMetrics): KpiItem[] {
  return [
    {
      title: "Total Revenue",
      value: formatCurrency(metrics.totalRevenue),
      icon: DollarSign,
    },
    {
      title: "Active Customers",
      value: formatNumber(metrics.totalCustomers),
      icon: Users,
    },
    {
      title: "Total Orders",
      value: formatNumber(metrics.totalOrders),
      icon: ShoppingCart,
    },
    {
      title: "Avg Order Value",
      value: formatCurrency(metrics.averageOrderValue),
      icon: TrendingUp,
    },
  ];
}

export function toTrendSeries(
  points: SalesTrendPoint[],
  metric: TrendMetric
): TrendPoint[] {
  return points.map((point) => ({
    period: point.period,
    value: metric === "revenue" ? point.revenue : point.orderCount,
  }));
}

export function formatTrendValue(value: number, metric: TrendMetric): string {
  return metric === "revenue" ? formatCurrency(value) : formatNumber(value);
}

export function computeTrendGeometry(
  series: TrendPoint[],
  width: number = DEFAULT_CHART_WIDTH,
  height: number = DEFAULT_CHART_HEIGHT,
  padding: number = DEFAULT_CHART_PADDING
): TrendGeometry {
  const innerWidth = Math.max(width - padding * 2, 0);
  const innerHeight = Math.max(height - padding * 2, 0);
  const maxValue = series.reduce((max, point) => Math.max(max, point.value), 0);
  const scaleMax = maxValue > 0 ? maxValue : 1;
  const stepX = series.length > 1 ? innerWidth / (series.length - 1) : 0;

  const points: ChartPoint[] = series.map((point, index) => ({
    period: point.period,
    value: point.value,
    x: padding + stepX * index,
    y: padding + innerHeight - (point.value / scaleMax) * innerHeight,
  }));

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`)
    .join(" ");

  const baseline = padding + innerHeight;
  const areaPath =
    points.length > 0
      ? `${linePath} L${points[points.length - 1].x} ${baseline} L${points[0].x} ${baseline} Z`
      : "";

  return { points, linePath, areaPath, maxValue };
}
