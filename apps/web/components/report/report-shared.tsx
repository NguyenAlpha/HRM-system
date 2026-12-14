"use client"

import type { ReactNode } from "react"
import { ChevronLeft, ChevronRight, Download } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { MonthInput } from "@/components/common/month-input"

/** A cell of an exported table; numbers stay numbers so Excel can sum them. */
type CsvCell = string | number | null | undefined

/**
 * Downloads a table as CSV for Excel: UTF-8 with a byte-order mark so Vietnamese text opens
 * correctly, comma separated, every text cell quoted.
 */
export function downloadCsv(filename: string, header: string[], rows: CsvCell[][]) {
  const cell = (value: CsvCell) => typeof value === "number" ? String(value)
    : `"${(value ?? "").replaceAll("\"", "\"\"")}"`
  const csv = [header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")
  const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function ExportButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick} disabled={disabled}>
      <Download /> Xuất CSV
    </Button>
  )
}

/** Previous / next year around the year shown; the next year stops at `maxYear`. */
export function YearPicker({ year, maxYear, onChange }: { year: number; maxYear?: number; onChange: (year: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      <Button type="button" variant="outline" size="icon-sm" aria-label="Năm trước" onClick={() => onChange(year - 1)}>
        <ChevronLeft />
      </Button>
      <span className="w-14 text-center font-semibold tabular-nums">{year}</span>
      <Button type="button" variant="outline" size="icon-sm" aria-label="Năm sau" disabled={maxYear !== undefined && year >= maxYear}
        onClick={() => onChange(year + 1)}>
        <ChevronRight />
      </Button>
    </div>
  )
}

/** Previous / next month around a YYYY-MM month, with the month picker between. */
export function MonthPicker({ month, onChange }: { month: string; onChange: (month: string) => void }) {
  const shift = (by: number) => {
    const date = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + by, 1))
    onChange(date.toISOString().slice(0, 7))
  }
  return (
    <div className="flex items-center gap-1">
      <Button type="button" variant="outline" size="icon-sm" aria-label="Tháng trước" onClick={() => shift(-1)}><ChevronLeft /></Button>
      <MonthInput value={month} onChange={onChange} />
      <Button type="button" variant="outline" size="icon-sm" aria-label="Tháng sau" onClick={() => shift(1)}><ChevronRight /></Button>
    </div>
  )
}

/** A headline figure with a short caption under it; same card style as the dashboard figures. */
export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/**
 * One series over the months of a year as columns (Recharts via the shadcn chart wrapper): bars
 * capped at 24px with a 4px rounded data end, hairline horizontal gridlines, a tooltip per column.
 * A month without data shows no bar. The single series needs no legend; `label` names it.
 */
export function MonthlyColumnChart({ label, points, format }: {
  /** What the series measures; names the chart for screen readers and the tooltip. */
  label: string
  points: { month: number; value: number | null }[]
  format: (value: number) => string
}) {
  const data = points.map((point) => ({ month: point.month, value: point.value }))
  const config = { value: { label, color: "var(--chart-1)" } } satisfies ChartConfig

  return (
    <figure aria-label={label} className="pt-3">
      <ChartContainer config={config} className="aspect-auto h-52 w-full">
        <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(month) => `T${month}`} />
          <YAxis tickLine={false} axisLine={false} width={64} tickCount={3} tickFormatter={(value) => format(Number(value))} />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={(
              <ChartTooltipContent
                labelFormatter={(_, payload) => `Tháng ${payload[0]?.payload.month ?? ""}`}
                formatter={(value) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium tabular-nums">{format(Number(value))}</span>
                  </div>
                )}
              />
            )}
          />
          <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ChartContainer>
    </figure>
  )
}

/** Short money for axis labels: 1,5 tỷ, 320 tr. */
export const shortMoney = (value: number) => value >= 1e9
  ? `${(value / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tỷ`
  : `${Math.round(value / 1e6).toLocaleString("vi-VN")} tr`

/**
 * A report section with the figures as a table on the left and the same figures as a chart on the right.
 * The split follows the card's own width (a container query); where it is narrow the chart goes under the table.
 */
export function ReportSplitCard({ title, description, action, table, chart }: {
  title: string
  description?: ReactNode
  action?: ReactNode
  table: ReactNode
  chart: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className="@container">
        <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0">{table}</div>
          <div className="min-w-0">{chart}</div>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * One series over named categories (education levels, salary bands, units, employees) as bars in the
 * single data colour, with a tooltip per bar. `horizontal` lays the bars sideways for long names.
 * A single series needs no legend; `label` names it.
 */
export function CategoryBarChart({ label, items, format, horizontal = false, emptyLabel = "Chưa có dữ liệu phù hợp." }: {
  label: string
  items: { name: string; value: number }[]
  format: (value: number) => string
  horizontal?: boolean
  emptyLabel?: string
}) {
  if (!items.some((item) => item.value > 0)) {
    return <p className="rounded-lg bg-muted/50 px-4 py-8 text-center text-sm text-muted-foreground">{emptyLabel}</p>
  }
  const config = { value: { label, color: "var(--chart-1)" } } satisfies ChartConfig
  const tooltip = (
    <ChartTooltip
      cursor={{ fill: "var(--muted)", opacity: 0.6 }}
      content={(
        <ChartTooltipContent
          labelFormatter={(_, payload) => payload[0]?.payload.name ?? ""}
          formatter={(value) => (
            <div className="flex w-full items-center justify-between gap-4">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium tabular-nums">{format(Number(value))}</span>
            </div>
          )}
        />
      )}
    />
  )

  return (
    <figure aria-label={label}>
      {horizontal ? (
        // Each bar gets a fixed row height, so ten names never squeeze together.
        <ChartContainer config={config} className="aspect-auto w-full" style={{ height: Math.max(160, items.length * 36) }}>
          <BarChart data={items} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" tickLine={false} axisLine={false} tickCount={3} tickFormatter={(value) => format(Number(value))} />
            <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={120}
              tickFormatter={(name: string) => name.length > 18 ? `${name.slice(0, 17)}…` : name} />
            {tooltip}
            <Bar dataKey="value" fill="var(--color-value)" radius={[0, 4, 4, 0]} maxBarSize={20} />
          </BarChart>
        </ChartContainer>
      ) : (
        <ChartContainer config={config} className="aspect-auto h-60 w-full">
          <BarChart data={items} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} interval={0}
              tickFormatter={(name: string) => name.length > 12 ? `${name.slice(0, 11)}…` : name} />
            <YAxis tickLine={false} axisLine={false} width={48} tickCount={3} allowDecimals={false}
              tickFormatter={(value) => format(Number(value))} />
            {tooltip}
            <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ChartContainer>
      )}
    </figure>
  )
}
