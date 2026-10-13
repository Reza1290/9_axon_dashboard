import React from "react";
import { cn } from "../../lib/utils";

export function Spinner({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-sky-600",
        className
      )}
      {...props}
    />
  );
}
