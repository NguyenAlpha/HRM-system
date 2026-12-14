"use client"

import { useEffect, useState } from "react"
import { CalendarDays, CalendarPlus, Clock, List, Loader2, LogIn, UserX, Zap, type LucideIcon } from "lucide-react"

import { DetailPanel, MasterDetail, selectableRowClass } from "@/components/common/master-detail"
import { RowActionItem, RowActionsCell } from "@/components/common/row-actions"
import { usePortalSession } from "@/components/portal/portal-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { apiErrorMessage } from "@/lib/api-helpers"
import { companyScopePermissions } from "@/lib/auth/config"
import type { Page } from "@/lib/pagination"
import {
  ATTENDANCE_STATUS_LABELS,
  type AttendanceRecord,
  type AttendanceStatus,
  type CompanyHoliday,
  type OvertimeApprovalItem,
  type WorkforceBody,
} from "@/lib/workforce"
import { formatDate } from "@/lib/format-date"
import {
  EmptyRow,
  SectionError,
  monthRange,
  time,
  today,
  useWorkforceAction,
  workforceApi,
  type WorkforceContext,
} from "@/components/workforce/workforce-shared"

const STATUS_TONE: Record<AttendanceStatus, "default" | "secondary" | "outline" | "destructive"> = {
  PRESENT: "secondary",
  PAID_LEAVE: "secondary",
  UNPAID_LEAVE: "outline",
  MATERNITY_LEAVE: "secondary",
  SICK_LEAVE: "secondary",
  UNAUTHORIZED_ABSENCE: "destructive",
  HOLIDAY: "outline",
  MISSING_PUNCH: "destructive",
}

/** Set by an approved leave covering the whole day; HR changes these only through the leave workflow. */
export const FULL_DAY_LEAVE: ReadonlySet<AttendanceStatus> = new Set(["PAID_LEAVE", "UNPAID_LEAVE", "MATERNITY_LEAVE", "SICK_LEAVE"])

/** Colour group of a calendar day; the legend lists them in this order. */
export type DayTone = "present" | "late" | "leave" | "absent" | "missing" | "holiday"

export const DAY_TONES: Record<DayTone, { label: string; cell: string; dot: string }> = {
  present: { label: "Đủ công", cell: "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40", dot: "bg-emerald-500" },
  late: { label: "Muộn / về sớm", cell: "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40", dot: "bg-amber-500" },
  leave: { label: "Nghỉ theo đơn", cell: "border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/40", dot: "bg-sky-500" },
  absent: { label: "Vắng không phép", cell: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40", dot: "bg-red-500" },
  missing: { label: "Thiếu dữ liệu", cell: "border-dashed border-red-300 dark:border-red-800", dot: "border border-dashed border-red-500" },
  holiday: { label: "Ngày lễ", cell: "border-violet-200 bg-violet-50 dark:border-violet-900 dark:bg-violet-950/40", dot: "bg-violet-500" },
}

export const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const

const BUSINESS_TIME = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
})

/** HH:mm of an instant in the business time zone, for a time input. */
const businessTime = (instant: string) => BUSINESS_TIME.format(new Date(instant))

/** Instant of a date + HH:mm in the business time zone (UTC+7, no daylight saving). */
const businessInstant = (date: string, hhmm: string) => new Date(`${date}T${hhmm}:00+07:00`)

/** 0 = Sunday … 6 = Saturday for a YYYY-MM-DD date. */
export const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay()

/** Minutes as hours, e.g. 460 → "7h40", 480 → "8h", 25 → "25 phút". */
export const hours = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0 && m > 0) return `${m} phút`
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`
}

/** One calendar day of the month with whatever is known about it. */
export type Day = { date: string; record?: AttendanceRecord; holiday?: CompanyHoliday }

/** A Sunday or holiday: work then is overtime, so late and early-leave minutes mean nothing. */
export const isOffDay = (day: Day) => weekday(day.date) === 0 || day.holiday !== undefined

/** A day that has not ended yet; missing punches there are not a problem yet. */
export const isUpcoming = (day: Day) => day.date >= today()

/** Late or early-leave minutes that count; none on an off day. */
export const lateOrEarly = (day: Day) =>
  !day.record || isOffDay(day) ? 0 : day.record.lateMinutes + day.record.earlyLeaveMinutes

export const decimal = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 2 })

export function dayTone(day: Day): DayTone | null {
  const { record, holiday } = day
  if (!record) return holiday ? "holiday" : null
  if (record.status === "MISSING_PUNCH") return isUpcoming(day) ? null : "missing"
  if (record.status === "UNAUTHORIZED_ABSENCE") return "absent"
  if (FULL_DAY_LEAVE.has(record.status)) return "leave"
  if (record.status === "HOLIDAY") return "holiday"
  return lateOrEarly(day) > 0 ? "late" : "present"
}

/** Status text of a record, with a not-yet-due day shown as such instead of missing. */
const statusLabel = (day: Day, record: AttendanceRecord) =>
  record.status === "MISSING_PUNCH" && isUpcoming(day) ? "Chưa tới" : ATTENDANCE_STATUS_LABELS[record.status]

export function AttendanceSection({ employeeId, permissions, month }: WorkforceContext) {
  const canReadAttendance = permissions.has("attendance.self.read") || permissions.has("attendance.read")
  const canManage = permissions.has("attendance.manage")
  // Preparing a month covers every employee: the API needs attendance.manage on COMPANY scope.
  const canPrepareMonth = companyScopePermissions(usePortalSession().session.account.permissions).has("attendance.manage")
  const canReadHolidays = permissions.has("holiday.read")

  // Null until the month has loaded, so the summary never shows the calendar's workdays against zero payable days.
  const [rows, setRows] = useState<AttendanceRecord[] | null>(null)
  const [holidays, setHolidays] = useState<CompanyHoliday[]>([])
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  // Everyone starts on the calendar; HR switches to the list, whose rows carry the actions.
  const [view, setView] = useState<"calendar" | "list">("calendar")
  // The date open in the detail panel; its day is rebuilt from the loaded month, so the panel shows fresh figures after a change.
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [absent, setAbsent] = useState<AttendanceRecord | null>(null)
  // A record to fix, or {} to enter a day that has no record yet (a Sunday or holiday worked).
  const [punching, setPunching] = useState<{ record?: AttendanceRecord } | null>(null)
  const { busy, run } = useWorkforceAction(() => setRevision((value) => value + 1))
  const { first, last } = monthRange(month)

  useEffect(() => {
    let active = true
    Promise.all([
      employeeId > 0 && canReadAttendance
        ? workforceApi<Page<AttendanceRecord>>(`attendance/employees/${employeeId}?from=${first}&to=${last}&size=100`)
          .then((page) => page.content)
        : Promise.resolve([]),
      canReadHolidays ? workforceApi<CompanyHoliday[]>(`company-holidays?from=${first}&to=${last}`) : Promise.resolve([]),
    ])
      .then(([records, loadedHolidays]) => {
        if (!active) return
        setRows(records)
        setHolidays(loadedHolidays)
        setError(null)
      })
      .catch((caught: unknown) => { if (active) setError(apiErrorMessage(caught)) })
    return () => { active = false }
  }, [employeeId, first, last, canReadAttendance, canReadHolidays, revision])

  const days: Day[] = Array.from({ length: Number(last.slice(8, 10)) }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, "0")}`
    return {
      date,
      record: rows?.find((row) => row.workDate === date),
      holiday: holidays.find((holiday) => holiday.holidayDate === date),
    }
  })
  const selected = days.find((day) => day.date === selectedDate) ?? null
  const actions: DayActions = {
    busy,
    onPunch: canManage ? (record) => setPunching({ record }) : undefined,
    onAbsent: canManage ? setAbsent : undefined,
  }

  return (
    <div className="grid gap-6">
      <MasterDetail detail={selected && (
        <DayPanel key={selected.date} day={selected} actions={actions} onClose={() => setSelectedDate(null)} />
      )}>
      <Card>
        <CardHeader>
          <CardTitle>Bảng công tháng {month.slice(5, 7)}/{month.slice(0, 4)}</CardTitle>
          <CardDescription>
            Công tính lương không gồm giờ nghỉ giữa ca; ngày nghỉ phép được duyệt tự gắn vào bảng công.
            Bảng công được tự chuẩn bị mỗi đêm.
          </CardDescription>
          <CardAction className="flex flex-wrap justify-end gap-2">
            <Tabs value={view} onValueChange={(value) => setView(value as "calendar" | "list")}>
              <TabsList>
                <TabsTrigger value="calendar"><CalendarDays /> Lịch</TabsTrigger>
                <TabsTrigger value="list"><List /> Danh sách</TabsTrigger>
              </TabsList>
            </Tabs>
            {canManage && employeeId > 0 && (
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setPunching({})}>
                <LogIn /> Nhập giờ ngày khác
              </Button>
            )}
            {canPrepareMonth && (
              <Button type="button" size="sm" variant="outline" disabled={busy}
                onClick={() => void run("Đã chuẩn bị bảng công",
                  () => workforceApi(`attendance/prepare?year=${month.slice(0, 4)}&month=${Number(month.slice(5, 7))}`, "POST"))}>
                <CalendarPlus /> Chuẩn bị ngay
              </Button>
            )}
          </CardAction>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <SectionError error={error} />
          {employeeId > 0 && rows && <MonthSummary days={days} />}
          {view === "calendar"
            ? <CalendarView days={days} selectedDate={selectedDate} onSelect={(day) => setSelectedDate(day.date)} />
            : <ListView days={days} actions={actions} selectedDate={selectedDate} onSelect={(day) => setSelectedDate(day.date)}
                emptyText="Chưa có dữ liệu công trong tháng." />}
          <Legend />
        </CardContent>
      </Card>
      </MasterDetail>

      {punching && (
        <PunchDialog employeeId={employeeId} record={punching.record} month={month} busy={busy} onClose={() => setPunching(null)}
          onSubmit={(body) => run("Đã ghi giờ vào/ra", () => workforceApi("attendance/punches", "POST", body))} />
      )}
      {absent && (
        <AbsenceDialog record={absent} busy={busy} onClose={() => setAbsent(null)}
          onSubmit={(body) => run("Đã ghi vắng không phép", () => workforceApi(`attendance/${absent.id}`, "PUT", body))} />
      )}
    </div>
  )
}

/** Row actions; each is present only when the user may perform it. */
type DayActions = {
  busy: boolean
  onPunch?: (record: AttendanceRecord) => void
  onAbsent?: (record: AttendanceRecord) => void
}

/** The month's figures of one employee, shared by the summary tiles and the company timesheet. */
export function monthTotals(days: Day[]) {
  const rows = days.flatMap((day) => day.record ? [day.record] : [])
  const lateDays = days.filter((day) => lateOrEarly(day) > 0)
  // The shift length most days carry, for a standard day without one (before hiring, after the last day).
  const shiftCounts = new Map<number, number>()
  rows.forEach((row) => { if (row.scheduledMinutes > 0) shiftCounts.set(row.scheduledMinutes, (shiftCounts.get(row.scheduledMinutes) ?? 0) + 1) })
  const usualShift = [...shiftCounts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0
  return {
    payableMinutes: rows.reduce((sum, row) => sum + row.payableMinutes, 0),
    payableDays: rows.reduce((sum, row) => sum + (row.scheduledMinutes > 0 ? row.payableMinutes / row.scheduledMinutes : 0), 0),
    // The company's workdays of the whole month, as payroll divides by: days before hiring or after the last
    // working day still count, and a Sunday or holiday worked has a record but is not part of the standard month.
    standardDays: days.filter((day) => !isOffDay(day)).length,
    // Hours of those standard days, each by its own shift.
    standardMinutes: days.filter((day) => !isOffDay(day))
      .reduce((sum, day) => sum + (day.record?.scheduledMinutes || usualShift), 0),
    lateCount: lateDays.length,
    lateMinutes: lateDays.reduce((sum, day) => sum + lateOrEarly(day), 0),
    leaveDays: rows.filter((row) => FULL_DAY_LEAVE.has(row.status)).length,
    absentDays: rows.filter((row) => row.status === "UNAUTHORIZED_ABSENCE").length,
    overtimeMinutes: rows.reduce((sum, row) => sum + row.overtimeMinutes, 0),
    missingDays: days.filter((day) => day.record?.status === "MISSING_PUNCH" && !isUpcoming(day)).length,
  }
}

function MonthSummary({ days }: { days: Day[] }) {
  const totals = monthTotals(days)
  // `below` is a smaller line under the value; `hint` sits beside it.
  const stats: { label: string; value: string; hint?: string; below?: string; alert?: boolean }[] = [
    { label: "Công tính lương", value: hours(totals.payableMinutes), hint: `/ ${hours(totals.standardMinutes)}`,
      below: `${decimal(totals.payableDays)} / ${totals.standardDays} ngày` },
    { label: "Muộn / về sớm", value: `${totals.lateCount} lần`, hint: totals.lateMinutes > 0 ? hours(totals.lateMinutes) : undefined },
    { label: "Nghỉ theo đơn", value: `${totals.leaveDays} ngày` },
    { label: "Tăng ca đã duyệt", value: hours(totals.overtimeMinutes) },
    { label: "Cần xử lý", value: `${totals.missingDays} ngày`, alert: totals.missingDays > 0 },
  ]

  return (
    <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <div key={stat.label} className={`rounded-xl border px-4 py-3 ${stat.alert ? "border-destructive/40 bg-destructive/5" : ""}`}>
          <dt className="text-xs text-muted-foreground">{stat.label}</dt>
          <dd className={`text-2xl font-semibold ${stat.alert ? "text-destructive" : ""}`}>
            {stat.value} {stat.hint && <span className="text-sm font-normal text-muted-foreground">{stat.hint}</span>}
          </dd>
          {stat.below && <dd className="text-sm text-muted-foreground">{stat.below}</dd>}
        </div>
      ))}
    </dl>
  )
}

function CalendarView({ days, selectedDate, onSelect }: { days: Day[]; selectedDate: string | null; onSelect: (day: Day) => void }) {
  // Weeks start on Monday; blank cells pad the first week.
  const leading = (weekday(days[0].date) + 6) % 7

  return (
    <div className="grid grid-cols-7 gap-1.5 text-sm">
      {[...WEEKDAYS.slice(1), WEEKDAYS[0]].map((label) => (
        <div key={label} className="px-1 pb-1 text-center text-xs font-medium text-muted-foreground">{label}</div>
      ))}
      {Array.from({ length: leading }, (_, index) => <div key={`blank-${index}`} />)}
      {days.map((day) => {
        const tone = dayTone(day)
        const { record, holiday } = day
        const sunday = weekday(day.date) === 0
        return (
          <button key={day.date} type="button" disabled={!record && !holiday} onClick={() => onSelect(day)}
            aria-label={`Ngày ${formatDate(day.date)}`}
            className={`flex min-h-20 flex-col items-start gap-0.5 rounded-lg border p-1.5 text-left transition-colors enabled:hover:ring-2 enabled:hover:ring-ring/40 ${
              tone ? DAY_TONES[tone].cell : sunday ? "bg-muted/50" : ""} ${day.date === selectedDate ? "ring-2 ring-ring" : ""}`}>
            <span className={`text-xs font-medium ${sunday ? "text-muted-foreground" : ""}`}>{Number(day.date.slice(8, 10))}</span>
            {record?.checkInAt && (
              <span className="text-xs tabular-nums">{time(record.checkInAt)}–{time(record.checkOutAt)}</span>
            )}
            {record && !record.checkInAt && (
              <span className={`text-xs ${tone ? "" : "text-muted-foreground"}`}>{statusLabel(day, record)}</span>
            )}
            {!record && holiday && <span className="line-clamp-2 text-xs">{holiday.name}</span>}
            {record && record.overtimeMinutes > 0 && (
              <span className="text-xs text-muted-foreground">+{hours(record.overtimeMinutes)} tăng ca</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

function ListView({ days, actions, selectedDate, onSelect, emptyText }: {
  days: Day[]
  actions: DayActions
  selectedDate: string | null
  onSelect: (day: Day) => void
  emptyText: string
}) {
  const shown = days.filter((day) => day.record || day.holiday)
  // While the detail panel is open the list is narrower, so shift, late/early and overtime (all in the panel) are hidden.
  const compact = selectedDate !== null
  const columns = compact ? 5 : 8

  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ngày</TableHead>
            {!compact && <TableHead>Ca</TableHead>}
            <TableHead>Vào – Ra</TableHead>
            <TableHead>Trạng thái</TableHead>
            {!compact && <TableHead className="text-right">Muộn / Sớm</TableHead>}
            <TableHead className="text-right">Công</TableHead>
            {!compact && <TableHead className="text-right">Tăng ca</TableHead>}
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((day) => {
            const { record, holiday } = day
            const upcoming = record?.status === "MISSING_PUNCH" && isUpcoming(day)
            return (
              <TableRow key={day.date} className={`${isOffDay(day) ? "bg-muted/40" : ""} ${selectableRowClass(day.date === selectedDate)}`}
                onClick={() => onSelect(day)}>
                <TableCell className="font-medium whitespace-nowrap">
                  <span className="inline-block w-7 text-muted-foreground">{WEEKDAYS[weekday(day.date)]}</span>
                  {day.date.slice(8, 10)}/{day.date.slice(5, 7)}
                </TableCell>
                {record ? <>
                  {!compact && <TableCell className="text-muted-foreground tabular-nums">{time(record.scheduledStartAt)}–{time(record.scheduledEndAt)}</TableCell>}
                  <TableCell className="tabular-nums">{time(record.checkInAt)} – {time(record.checkOutAt)}</TableCell>
                  <TableCell>
                    <Badge variant={upcoming ? "outline" : STATUS_TONE[record.status]}>{statusLabel(day, record)}</Badge>
                    {holiday && <span className="block text-xs text-muted-foreground">{holiday.name}</span>}
                  </TableCell>
                  {!compact && (
                    <TableCell className="text-right tabular-nums">
                      {lateOrEarly(day) > 0 ? `${record.lateMinutes} / ${record.earlyLeaveMinutes} phút` : "—"}
                    </TableCell>
                  )}
                  <TableCell className="text-right tabular-nums">{hours(record.payableMinutes)} / {hours(record.scheduledMinutes)}</TableCell>
                  {!compact && (
                    <TableCell className="text-right tabular-nums">
                      {record.overtimeMinutes > 0 ? `${hours(record.overtimeMinutes)} × ${record.overtimeMultiplier}` : "—"}
                    </TableCell>
                  )}
                  <RowActionsCell label={`ngày ${formatDate(record.workDate)}`}>
                    {recordActions(day, record, actions).map(({ key, icon, label, destructive, onClick }) => (
                      <RowActionItem key={key} icon={icon} destructive={destructive} disabled={actions.busy} onClick={onClick}>{label}</RowActionItem>
                    ))}
                  </RowActionsCell>
                </> : (
                  <TableCell colSpan={columns - 1} className="text-muted-foreground">Ngày lễ · {holiday?.name}</TableCell>
                )}
              </TableRow>
            )
          })}
          {shown.length === 0 && <EmptyRow colSpan={columns}>{emptyText}</EmptyRow>}
        </TableBody>
      </Table>
    </div>
  )
}

/** The actions a record allows; the list shows them in its row menu, the day panel as buttons. */
function recordActions(day: Day, record: AttendanceRecord, actions: DayActions) {
  const { onPunch, onAbsent } = actions
  // A future day cannot have punches yet, and a full day of approved leave belongs to the leave workflow.
  const editable = !FULL_DAY_LEAVE.has(record.status) && day.date <= today()
  const items: { key: string; icon: LucideIcon; label: string; destructive?: boolean; onClick: () => void }[] = []
  if (onPunch && editable) items.push({ key: "punch", icon: LogIn, label: "Nhập giờ vào/ra", onClick: () => onPunch(record) })
  if (onAbsent && editable) items.push({ key: "absent", icon: UserX, label: "Ghi vắng", destructive: true, onClick: () => onAbsent(record) })
  return items
}

function RecordActions({ day, record, actions }: { day: Day; record: AttendanceRecord; actions: DayActions }) {
  return recordActions(day, record, actions).map(({ key, icon: Icon, label, destructive, onClick }) => (
    <Button key={key} type="button" variant="outline" size="sm" disabled={actions.busy}
      className={destructive ? "text-muted-foreground hover:text-destructive" : undefined} onClick={onClick}>
      <Icon />{label}
    </Button>
  ))
}

/** Details of a day, opened from the calendar or the list, with the same actions as its list row. */
function DayPanel({ day, actions, onClose }: { day: Day; actions: DayActions; onClose: () => void }) {
  const { record, holiday } = day
  const facts: [string, string][] = record ? [
    ["Trạng thái", statusLabel(day, record)],
    ["Ca", `${time(record.scheduledStartAt)}–${time(record.scheduledEndAt)}`],
    ["Vào – Ra", `${time(record.checkInAt)} – ${time(record.checkOutAt)}`],
    ["Công tính lương", `${hours(record.payableMinutes)} / ${hours(record.scheduledMinutes)}`],
    ["Thực làm", hours(record.workedMinutes)],
    ["Đi muộn / về sớm", lateOrEarly(day) > 0 ? `${record.lateMinutes} / ${record.earlyLeaveMinutes} phút` : "—"],
    ["Tăng ca", record.overtimeMinutes > 0 ? `${hours(record.overtimeMinutes)} × ${record.overtimeMultiplier}` : "—"],
  ] : []

  return (
    <DetailPanel
      title={`${WEEKDAYS[weekday(day.date)]}, ${day.date.slice(8, 10)}/${day.date.slice(5, 7)}/${day.date.slice(0, 4)}`}
      description={holiday ? `Ngày lễ · ${holiday.name}` : undefined}
      onClose={onClose}
      footer={record && recordActions(day, record, actions).length > 0 && <RecordActions day={day} record={record} actions={actions} />}
    >
      {record ? (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {facts.map(([label, value]) => <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>)}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">Ngày lễ, không có bảng công.</p>
      )}
    </DetailPanel>
  )
}

/**
 * Overtime waiting for the signed-in employee's decision, with the decision dialog. Overtime goes to
 * the employee's approver (direct manager, else Director, else Owner), not to a permission holder.
 */
export function OvertimeApprovals({ items, onDecided }: {
  items: OvertimeApprovalItem[]
  onDecided: () => void
}) {
  const [approving, setApproving] = useState<OvertimeApprovalItem | null>(null)
  const { busy, run } = useWorkforceAction(onDecided)
  return (
    <>
      <OvertimeQueueCard items={items} busy={busy} onDecide={setApproving} />
      {approving && (
        <OvertimeDialog item={approving} busy={busy} onClose={() => setApproving(null)}
          onSubmit={(body) => run("Đã lưu quyết định tăng ca", () => workforceApi(`attendance/${approving.record.id}/overtime-approval`, "POST", body))} />
      )}
    </>
  )
}

/** Days of extra time waiting for the signed-in approver; each decision, even 0 minutes, clears the day. */
function OvertimeQueueCard({ items, busy, onDecide }: {
  items: OvertimeApprovalItem[]
  busy: boolean
  onDecide: (item: OvertimeApprovalItem) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tăng ca chờ bạn duyệt</CardTitle>
        <CardDescription>
          Các ngày làm vượt công thường của nhân viên mà bạn là người duyệt (quản lý trực tiếp, hoặc cấp trên khi chưa có quản lý).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nhân viên</TableHead>
                <TableHead>Ngày</TableHead>
                <TableHead>Vào – Ra</TableHead>
                <TableHead className="text-right">Thực làm</TableHead>
                <TableHead className="text-right">Công thường</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const { record, employeeCode, employeeName } = item
                return (
                <TableRow key={record.id}>
                  <TableCell>
                    <span className="font-medium">{employeeName}</span>
                    <span className="block text-xs text-muted-foreground">{employeeCode}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="inline-block w-7 text-muted-foreground">{WEEKDAYS[weekday(record.workDate)]}</span>
                    {formatDate(record.workDate)}
                  </TableCell>
                  <TableCell className="tabular-nums">{time(record.checkInAt)} – {time(record.checkOutAt)}</TableCell>
                  <TableCell className="text-right tabular-nums">{hours(record.workedMinutes)}</TableCell>
                  <TableCell className="text-right tabular-nums">{hours(record.payableMinutes)}</TableCell>
                  <RowActionsCell label={`tăng ca ngày ${formatDate(record.workDate)}`}>
                    <RowActionItem icon={Zap} disabled={busy} onClick={() => onDecide(item)}>Quyết định tăng ca</RowActionItem>
                  </RowActionsCell>
                </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {Object.entries(DAY_TONES).map(([tone, { label, dot }]) => (
        <li key={tone} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${dot}`} />{label}</li>
      ))}
    </ul>
  )
}

/**
 * HR reconciles a day by entering the actual check-in and check-out; the server derives every
 * minute figure from them, as it does for the time clock. Overwrites earlier punches or an
 * earlier adjustment and clears approved overtime, which must be approved again.
 */
function PunchDialog({ employeeId, record, month, busy, onClose, onSubmit }: {
  employeeId: number
  record?: AttendanceRecord
  month: string
  busy: boolean
  onClose: () => void
  onSubmit: (body: WorkforceBody["RecordPunchesRequest"]) => Promise<boolean>
}) {
  const { first, last } = monthRange(month)
  const [date, setDate] = useState(record?.workDate ?? "")
  // Prefill with the recorded punches, else with the scheduled shift (the usual "forgot to punch" case).
  const [checkIn, setCheckIn] = useState(record ? businessTime(record.checkInAt ?? record.scheduledStartAt) : "08:00")
  const [checkOut, setCheckOut] = useState(record ? businessTime(record.checkOutAt ?? record.scheduledEndAt) : "17:00")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const checkInAt = businessInstant(date, checkIn)
    const checkOutAt = businessInstant(date, checkOut)
    // A check-out earlier than the check-in is the next morning, as on a night shift.
    if (checkOutAt <= checkInAt) checkOutAt.setUTCDate(checkOutAt.getUTCDate() + 1)
    if (checkOutAt > new Date()) { setError("Giờ ra chưa tới, không ghi trước được"); return }
    void onSubmit({
      employeeId, workDate: date, checkInAt: checkInAt.toISOString(), checkOutAt: checkOutAt.toISOString(), note: note.trim(),
    }).then((ok) => { if (ok) onClose() })
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{record ? `Nhập giờ vào/ra ngày ${formatDate(record.workDate)}` : "Nhập giờ vào/ra ngày khác"}</DialogTitle>
            <DialogDescription>
              {record
                ? `Hiện tại: ${ATTENDANCE_STATUS_LABELS[record.status]}, ${record.payableMinutes}/${record.scheduledMinutes} phút. `
                : "Dùng cho ngày chưa có trong bảng công, ví dụ đi làm Chủ nhật hoặc ngày lễ. "}
              Hệ thống tự tính phút muộn, sớm và công tính lương; tăng ca đã duyệt của ngày này phải duyệt lại.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {!record && (
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="punch-date">Ngày làm việc</Label>
                <Input id="punch-date" type="date" required min={first} max={last} value={date}
                  onChange={(event) => setDate(event.target.value)} />
              </div>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="punch-in">Giờ vào</Label>
              <Input id="punch-in" type="time" required value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="punch-out">Giờ ra</Label>
              <Input id="punch-out" type="time" required value={checkOut} onChange={(event) => setCheckOut(event.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground sm:col-span-2">Giờ ra nhỏ hơn giờ vào được hiểu là sáng hôm sau (ca đêm).</p>
            <div className="grid gap-1.5 sm:col-span-2">
              <Label htmlFor="punch-note">Lý do và căn cứ</Label>
              <Textarea id="punch-note" required rows={3} maxLength={100} value={note} onChange={(event) => setNote(event.target.value)} />
            </div>
            {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit" disabled={busy || !date || !note.trim()}>{busy && <Loader2 className="animate-spin" />} Lưu giờ vào/ra</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AbsenceDialog({ record, busy, onClose, onSubmit }: {
  record: AttendanceRecord
  busy: boolean
  onClose: () => void
  onSubmit: (body: WorkforceBody["AdjustAttendanceRequest"]) => Promise<boolean>
}) {
  const [note, setNote] = useState("")

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={(event) => {
          event.preventDefault()
          void onSubmit({
            workedMinutes: 0, payableMinutes: 0, lateMinutes: 0, earlyLeaveMinutes: 0,
            status: "UNAUTHORIZED_ABSENCE", note: note.trim(),
          }).then((ok) => { if (ok) onClose() })
        }}>
          <DialogHeader>
            <DialogTitle>Ghi vắng không phép ngày {formatDate(record.workDate)}</DialogTitle>
            <DialogDescription>
              Hiện tại: {ATTENDANCE_STATUS_LABELS[record.status]}, {record.payableMinutes}/{record.scheduledMinutes} phút.
              Phần chưa làm của ngày này sẽ không được trả lương; phần nghỉ có lương đã duyệt vẫn được giữ.
              Nghỉ có lương phải đi qua quy trình duyệt đơn.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 grid gap-1.5">
            <Label htmlFor="absence-note">Lý do và căn cứ</Label>
            <Textarea id="absence-note" required rows={3} maxLength={100} value={note} onChange={(event) => setNote(event.target.value)} />
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit" variant="destructive" disabled={busy || !note.trim()}>
              {busy && <Loader2 className="animate-spin" />} Ghi vắng không phép
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Which kind of day each system-set overtime multiplier belongs to. */
const OVERTIME_DAY_KIND: Record<number, string> = { 1.5: "ngày thường", 2: "Chủ nhật", 3: "ngày lễ" }

function OvertimeDialog({ item, busy, onClose, onSubmit }: {
  item: OvertimeApprovalItem
  busy: boolean
  onClose: () => void
  onSubmit: (body: WorkforceBody["ApproveOvertimeRequest"]) => Promise<boolean>
}) {
  const { record, extraMinutes, overtimeMultiplier } = item
  // Starts at all the extra time; the approver lowers it, or enters 0 to pay none.
  const [minutes, setMinutes] = useState(String(extraMinutes))
  const [error, setError] = useState<string | null>(null)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const overtimeMinutes = Number(minutes)
    if (!Number.isInteger(overtimeMinutes) || overtimeMinutes < 0) { setError("Số phút không hợp lệ"); return }
    if (overtimeMinutes > extraMinutes) { setError(`Tối đa ${extraMinutes} phút`); return }
    void onSubmit({ overtimeMinutes })
      .then((ok) => { if (ok) onClose() })
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Quyết định tăng ca ngày {formatDate(record.workDate)}</DialogTitle>
            <DialogDescription>
              Đã làm {record.workedMinutes} phút, trong đó {extraMinutes} phút ngoài công thường. Nhập 0 phút nếu phần giờ dư không tính tăng ca.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 grid gap-4">
            <MinutesField id="overtime-minutes" label={`Phút tăng ca được duyệt (tối đa ${extraMinutes})`} value={minutes} onChange={setMinutes} />
            {/* Set by the system from the kind of day (Labour Code art. 98): holiday 300%, Sunday 200%, other days 150%. */}
            <p className="text-sm text-muted-foreground">
              Hệ số tăng ca: <span className="font-medium text-foreground">{overtimeMultiplier.toLocaleString("vi-VN")}</span>{" "}
              ({OVERTIME_DAY_KIND[overtimeMultiplier] ?? "theo loại ngày"}), hệ thống tự áp dụng.
            </p>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />}<Clock /> Lưu quyết định</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function MinutesField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min="0" step="1" required value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}
