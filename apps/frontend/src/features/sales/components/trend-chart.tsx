import React from "react";
import {
  ChartPoint,
  DEFAULT_CHART_HEIGHT,
  DEFAULT_CHART_PADDING,
  DEFAULT_CHART_WIDTH,
  TrendMetric,
  TrendPoint,
  computeTrendGeometry,
  formatTrendValue,
} from "../mappers";

const GRID_FRACTIONS = [0, 0.25, 0.5, 0.75, 1];
const MAX_X_LABELS = 8;

function xLabelAnchor(index: number, total: number): "start" | "middle" | "end" {
  if (index === 0) {
    return "start";
  }
  if (index === total - 1) {
    return "end";
  }
  return "middle";
}

function DataPoint({ point, metric }: { point: ChartPoint; metric: TrendMetric }) {
  return (
    <circle cx={point.x} cy={point.y} r={3.5} fill="#ffffff" stroke="#0284c7" strokeWidth={2}>
      <title>{`${point.period}: ${formatTrendValue(point.value, metric)}`}</title>
    </circle>
  );
}

export function TrendChart({
  series,
  metric,
}: {
  series: TrendPoint[];
  metric: TrendMetric;
}) {
  const { points, linePath, areaPath, maxValue } = computeTrendGeometry(series);
  const baseline = DEFAULT_CHART_HEIGHT - DEFAULT_CHART_PADDING;
  const rightEdge = DEFAULT_CHART_WIDTH - DEFAULT_CHART_PADDING;
  const labelStep = Math.max(1, Math.ceil(series.length / MAX_X_LABELS));

  return (
    <svg
      viewBox={`0 0 ${DEFAULT_CHART_WIDTH} ${DEFAULT_CHART_HEIGHT}`}
      className="h-60 w-full sm:h-64"
      role="img"
      aria-label={`Sales ${metric} trend across ${series.length} periods`}
    >
      <defs>
        <linearGradient id="trend-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
        </linearGradient>
      </defs>

      {GRID_FRACTIONS.map((fraction) => {
        const y = DEFAULT_CHART_PADDING + (baseline - DEFAULT_CHART_PADDING) * fraction;
        return (
          <line
            key={fraction}
            x1={DEFAULT_CHART_PADDING}
            x2={rightEdge}
            y1={y}
            y2={y}
            stroke="#e2e8f0"
            strokeWidth={1}
          />
        );
      })}

      <text
        x={DEFAULT_CHART_PADDING}
        y={DEFAULT_CHART_PADDING - 10}
        textAnchor="start"
        fontSize={11}
        fill="#94a3b8"
      >
        {formatTrendValue(maxValue, metric)}
      </text>
      <text
        x={DEFAULT_CHART_PADDING - 6}
        y={baseline}
        textAnchor="end"
        fontSize={11}
        fill="#94a3b8"
      >
        0
      </text>

      {areaPath ? <path d={areaPath} fill="url(#trend-area)" /> : null}
      {linePath ? (
        <path
          d={linePath}
          fill="none"
          stroke="#0284c7"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {points.map((point, index) => (
        <g key={`${point.period}-${index}`}>
          <DataPoint point={point} metric={metric} />
          {index % labelStep === 0 || index === points.length - 1 ? (
            <text
              x={point.x}
              y={baseline + 18}
              textAnchor={xLabelAnchor(index, points.length)}
              fontSize={11}
              fill="#64748b"
            >
              {point.period}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
