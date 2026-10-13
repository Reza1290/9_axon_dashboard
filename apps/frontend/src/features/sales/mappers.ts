import { DollarSign, LucideIcon, ShoppingCart, TrendingUp, Users } from "lucide-react";
import { formatCurrency, formatNumber } from "../../lib/utils";
import { SalesMetrics } from "../../types/sales";

export interface KpiItem {
  title: string;
  value: string;
  icon: LucideIcon;
}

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
