"use client"

import { Children, type ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

/**
 * Main–sub form: the list on the left and, once a row is picked, its detail panel on the right.
 * The split follows the space this block gets (a container query), not the window: where it is narrow
 * (a small screen, or inside a dialog) the panel stacks above the list so it shows without scrolling.
 */
export function MasterDetail({ detail, children }: { detail: ReactNode; children: ReactNode }) {
  return (
    <div className="@container">
      <div className={cn("grid items-start gap-4", detail && "@4xl:grid-cols-[minmax(0,1fr)_minmax(360px,420px)]")}>
        <div className="min-w-0">{children}</div>
        {detail && <div className="order-first min-w-0 @4xl:sticky @4xl:top-4 @4xl:order-none">{detail}</div>}
      </div>
    </div>
  )
}

/** The detail side of {@link MasterDetail}: a header with a close button, a scrolling body and an action footer. */
export function DetailPanel({ title, description, leading, badges, footer, className, onClose, children }: {
  title: ReactNode
  description?: ReactNode
  leading?: ReactNode
  badges?: ReactNode
  footer?: ReactNode
  /** Extra classes on the panel, e.g. `print-area` for a panel printed on its own. */
  className?: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <section aria-label="Chi tiết" className={cn("flex max-h-[calc(100vh-8rem)] flex-col rounded-xl border bg-card", className)}>
      <header className="flex items-start gap-3 border-b p-4">
        {leading}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold">{title}</h2>
            {badges}
          </div>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        <Button type="button" variant="ghost" size="icon-sm" className="print:hidden" aria-label="Đóng chi tiết" onClick={onClose}>
          <X />
        </Button>
      </header>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 print:overflow-visible">{children}</div>
      {/* toArray drops the false/null left by conditional actions, so an empty list shows no footer.
          The text size is a small button's: globals.css makes buttons inherit it, so the footer sets it. */}
      {Children.toArray(footer).length > 0 && <footer className="flex flex-wrap justify-end gap-2 border-t p-3 text-[0.8rem] print:hidden">{footer}</footer>}
    </section>
  )
}

/** A titled group of fields inside a {@link DetailPanel}. */
export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</p>
      <div className="mt-2">{children}</div>
    </section>
  )
}

/** One label–value pair; an empty value shows a dash. */
export function DetailField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{value === null || value === undefined || value === "" ? "—" : value}</dd>
    </div>
  )
}

/** Row class for a list whose rows open the detail panel: pointer cursor and a highlight on the open row. */
export function selectableRowClass(selected: boolean) {
  return cn("cursor-pointer", selected && "bg-muted hover:bg-muted")
}
