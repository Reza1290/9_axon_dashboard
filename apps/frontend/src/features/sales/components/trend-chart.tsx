"use client";

import React, { useEffect, useRef, useState } from "react";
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
const MAX_WIDE_X_LABELS = 8;
const MAX_NARROW_X_LABELS = 4;

function resolveMaxLabels(width: number): number {
  return width < 480 ? MAX_NARROW_X_LABELS : MAX_WIDE_X_LABELS;
}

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_CHART_WIDTH);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width;
      if (nextWidth) {
        setWidth(Math.round(nextWidth));
      }
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const { points, linePath, areaPath, maxValue } = computeTrendGeometry(series, width);
  const baseline = DEFAULT_CHART_HEIGHT - DEFAULT_CHART_PADDING;
  const rightEdge = width - DEFAULT_CHART_PADDING;
  const labelStep = Math.max(1, Math.ceil(series.length / resolveMaxLabels(width)));

  return (
    <div ref={containerRef} className="w-full">
      <svg
        viewBox={`0 0 ${width} ${DEFAULT_CHART_HEIGHT}`}
        className="block w-full"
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
    </div>
  );
}
