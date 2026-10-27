"use client";

import * as React from "react";
import { CanvasOverviewQuery } from "../../../types/analytics";
import { DatePreset } from "../use-canvas-overview";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Calendar, RotateCcw, Search, X } from "lucide-react";

export interface CanvasSlicerBarProps {
  filters: CanvasOverviewQuery;
  activePreset: DatePreset | null;
  availableProductLines: readonly string[];
  availableCountries: string[];
  onSetPreset: (preset: DatePreset) => void;
  onSetFilter: (key: keyof CanvasOverviewQuery, value?: string) => void;
  onClearFilters: () => void;
  onOpenCommandPalette: () => void;
}

export function CanvasSlicerBar({
  filters,
  activePreset,
  availableProductLines,
  availableCountries,
  onSetPreset,
  onSetFilter,
  onClearFilters,
  onOpenCommandPalette,
}: CanvasSlicerBarProps) {
  const hasActiveFilters = Boolean(
    filters.startDate ||
      filters.endDate ||
      filters.productLine ||
      filters.country ||
      filters.officeCode
  );

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
      {/* Top Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Date Presets */}
        <div className="flex items-center gap-1.5">
          <Calendar className="mr-1 h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground mr-1">Period:</span>
          {(["all", "2003", "2004", "2005"] as const).map((preset) => (
            <Button
              key={preset}
              size="sm"
              variant={activePreset === preset ? "default" : "outline"}
              className="h-8 text-xs px-2.5"
              onClick={() => onSetPreset(preset)}
            >
              {preset === "all" ? "All Time" : `FY ${preset}`}
            </Button>
          ))}
        </div>

        {/* Global Slicer Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Product Line Slicer */}
          <div className="w-[180px]">
            <Select
              value={filters.productLine ?? "all"}
              onValueChange={(val) => onSetFilter("productLine", val === "all" ? undefined : val)}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Product Lines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Product Lines</SelectItem>
                {availableProductLines.map((line) => (
                  <SelectItem key={line} value={line}>
                    {line}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Country / Market Slicer */}
          <div className="w-[160px]">
            <Select
              value={filters.country ?? "all"}
              onValueChange={(val) => onSetFilter("country", val === "all" ? undefined : val)}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Countries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {availableCountries.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Office Code Slicer */}
          <div className="w-[130px]">
            <Select
              value={filters.officeCode ?? "all"}
              onValueChange={(val) => onSetFilter("officeCode", val === "all" ? undefined : val)}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Offices" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Offices</SelectItem>
                {["1", "2", "3", "4", "5", "6", "7"].map((code) => (
                  <SelectItem key={code} value={code}>
                    Office #{code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quick Search Ctrl+K Button */}
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
            onClick={onOpenCommandPalette}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:inline-flex">
              Ctrl K
            </kbd>
          </Button>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 text-xs text-destructive hover:bg-destructive/10"
              onClick={onClearFilters}
            >
              <RotateCcw className="mr-1 h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Active Filter Pills Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 border-t pt-2">
          <span className="text-xs font-medium text-muted-foreground">Active Slicers:</span>

          {filters.startDate && filters.endDate && (
            <Badge variant="secondary" className="gap-1 py-0.5 text-xs font-normal">
              Period: {filters.startDate} to {filters.endDate}
              <button
                type="button"
                className="ml-1 hover:text-destructive"
                onClick={() => {
                  onSetFilter("startDate", undefined);
                  onSetFilter("endDate", undefined);
                }}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {filters.productLine && (
            <Badge variant="default" className="gap-1 py-0.5 text-xs font-normal">
              Line: {filters.productLine}
              <button
                type="button"
                className="ml-1 hover:text-destructive"
                onClick={() => onSetFilter("productLine", undefined)}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {filters.country && (
            <Badge variant="info" className="gap-1 py-0.5 text-xs font-normal">
              Country: {filters.country}
              <button
                type="button"
                className="ml-1 hover:text-destructive"
                onClick={() => onSetFilter("country", undefined)}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}

          {filters.officeCode && (
            <Badge variant="secondary" className="gap-1 py-0.5 text-xs font-normal">
              Office #{filters.officeCode}
              <button
                type="button"
                className="ml-1 hover:text-destructive"
                onClick={() => onSetFilter("officeCode", undefined)}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
