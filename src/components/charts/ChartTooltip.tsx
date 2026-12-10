"use client";

import React from "react";

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  unit?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  suffix?: string;
}

export function DarkChartTooltip({
  active,
  payload,
  label,
  suffix = "",
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-popover/95 px-3 py-2 text-popover-foreground shadow-lg backdrop-blur-md">
      {label !== undefined && label !== "" && (
        <div className="mb-1.5 border-b border-border pb-1 text-xs font-semibold text-foreground">
          {label}
        </div>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color || "#6366f1" }}
              />
              <span>{entry.name}</span>
            </div>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {typeof entry.value === "number"
                ? Number(entry.value.toFixed(2))
                : entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
