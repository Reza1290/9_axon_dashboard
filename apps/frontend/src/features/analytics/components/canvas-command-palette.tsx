"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "../../../components/ui/command";
import { Calendar, Globe, Package, RotateCcw, LayoutDashboard, Database } from "lucide-react";

export interface CanvasCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableProductLines: readonly string[];
  availableCountries: string[];
  onSelectProductLine: (line: string) => void;
  onSelectCountry: (country: string) => void;
  onSelectPreset: (preset: "all" | "2003" | "2004" | "2005") => void;
  onClearFilters: () => void;
}

export function CanvasCommandPalette({
  open,
  onOpenChange,
  availableProductLines,
  availableCountries,
  onSelectProductLine,
  onSelectCountry,
  onSelectPreset,
  onClearFilters,
}: CanvasCommandPaletteProps) {
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const handleSelect = (action: () => void) => {
    action();
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search filters, product lines, countries, or quick actions..." />
      <CommandList>
        <CommandEmpty>No matching canvas actions or filters found.</CommandEmpty>

        <CommandGroup heading="Date Range Presets">
          <CommandItem
            onSelect={() => handleSelect(() => onSelectPreset("all"))}
            className="cursor-pointer"
          >
            <Calendar className="mr-2 h-4 w-4 text-blue-500" />
            <span>All Time (Reset date bounds)</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => onSelectPreset("2003"))}
            className="cursor-pointer"
          >
            <Calendar className="mr-2 h-4 w-4 text-blue-500" />
            <span>Fiscal Year 2003</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => onSelectPreset("2004"))}
            className="cursor-pointer"
          >
            <Calendar className="mr-2 h-4 w-4 text-blue-500" />
            <span>Fiscal Year 2004</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => onSelectPreset("2005"))}
            className="cursor-pointer"
          >
            <Calendar className="mr-2 h-4 w-4 text-blue-500" />
            <span>Fiscal Year 2005</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Product Lines">
          {availableProductLines.map((line) => (
            <CommandItem
              key={line}
              onSelect={() => handleSelect(() => onSelectProductLine(line))}
              className="cursor-pointer"
            >
              <Package className="mr-2 h-4 w-4 text-emerald-500" />
              <span>Filter by {line}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Geographic Markets (Countries)">
          {availableCountries.slice(0, 10).map((country) => (
            <CommandItem
              key={country}
              onSelect={() => handleSelect(() => onSelectCountry(country))}
              className="cursor-pointer"
            >
              <Globe className="mr-2 h-4 w-4 text-amber-500" />
              <span>Filter by {country}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Quick Actions & Navigation">
          <CommandItem
            onSelect={() => handleSelect(onClearFilters)}
            className="cursor-pointer text-destructive"
          >
            <RotateCcw className="mr-2 h-4 w-4 text-destructive" />
            <span>Reset All Slicers & Cross-Filters</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => router.push("/sales"))}
            className="cursor-pointer"
          >
            <LayoutDashboard className="mr-2 h-4 w-4 text-slate-500" />
            <span>Go to Sales Analytics Dashboard</span>
          </CommandItem>
          <CommandItem
            onSelect={() => handleSelect(() => router.push("/dead-stock"))}
            className="cursor-pointer"
          >
            <Database className="mr-2 h-4 w-4 text-slate-500" />
            <span>Go to Dead Stock Inventory</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
