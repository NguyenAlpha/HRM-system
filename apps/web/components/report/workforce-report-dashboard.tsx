"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Banknote, CalendarDays, RefreshCw, UsersRound } from "lucide-react"

import { ALL_OPTION, FilterSelect } from "@/components/common/list-filters"
import { CategoryBarChart, ReportSplitCard } from "@/components/report/report-shared"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { money, today } from "@/components/workforce/workforce-shared"
import { apiErrorMessage, isPortalSessionExpired } from "@/lib/api-helpers"
import { EMPLOYMENT_STATUSES, EMPLOYMENT_STATUS_LABELS, type EmploymentStatus } from "@/lib/employee"
import {
  getOrganizationUnitOptions,
  getWorkLocationOptions,
  type OrganizationUnitOption,
  type WorkLocationOption,
} from "@/lib/reference"
import {
  getHrWorkforceReport,
  getPayrollSalaryReport,
  type DistributionItem,
  type HrWorkforceReport,
  type PayrollSalaryReport,
  type ReportFilters,
} from "@/lib/report"

const INITIAL_FILTERS: ReportFilters = {
  asOfDate: today(),
  organizationUnitId: "",
  workLocationId: "",
  employmentStatus: "",
}

export function WorkforceReportDashboard({
  canReadHr,
  canReadPayroll,
  canReadOrganization,
  onSessionExpired,
}: {
  canReadHr: boolean
  canReadPayroll: boolean
  canReadOrganization: boolean
  onSessionExpired: () => void
}) {
  const [filters, setFilters] = useState<ReportFilters>(INITIAL_FILTERS)
  // The filters the shown reports were asked with; "Áp dụng" copies the form into it, which reloads.
  const [applied, setApplied] = useState({ filters: INITIAL_FILTERS, revision: 0 })
  const [hrReport, setHrReport] = useState<HrWorkforceReport | null>(null)
  const [salaryReport, setSalaryReport] = useState<PayrollSalaryReport | null>(null)
  const [units, setUnits] = useState<OrganizationUnitOption[]>([])
  const [locations, setLocations] = useState<WorkLocationOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const requests: Promise<void>[] = []
    if (canReadHr) {
      requests.push(getHrWorkforceReport(applied.filters).then((report) => { if (active) setHrReport(report) }))
    }
    if (canReadPayroll) {
      requests.push(getPayrollSalaryReport(applied.filters).then((report) => { if (active) setSalaryReport(report) }))
    }
    // A failing report never hides the other one.
    Promise.allSettled(requests)
      .then((results) => {
        if (!active) return
        const failedRequest = results.find(
          (result): result is PromiseRejectedResult => result.status === "rejected",
        )
        if (!failedRequest) return
        setError(apiErrorMessage(failedRequest.reason))
        if (isPortalSessionExpired(failedRequest.reason)) onSessionExpired()
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [applied, canReadHr, canReadPayroll, onSessionExpired])

  function apply() {
    setLoading(true)
    setError(null)
    setHrReport(null)
    setSalaryReport(null)
    setApplied((current) => ({ filters, revision: current.revision + 1 }))
  }

  useEffect(() => {
    if (!canReadOrganization) return
    Promise.all([
      getOrganizationUnitOptions("hrm"),
      getWorkLocationOptions("hrm"),
    ]).then(([nextUnits, nextLocations]) => {
      setUnits(nextUnits)
      setLocations(nextLocations)
    }).catch(() => {
      // Report remains usable with date and status filters.
    })
  }, [canReadOrganization])

  const totalEmployees = hrReport?.totalEmployees ?? salaryReport?.totalEmployees ?? 0

  return (
    <div className="grid gap-4">
      {/* Filters as one bar instead of a titled card; the date note moves to the bar's footnote. */}
      <div className="rounded-xl border bg-card p-3">
          <form
            className="grid gap-3 md:grid-cols-2 xl:grid-cols-5"
            onSubmit={(event) => {
              event.preventDefault()
              apply()
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="report-date">Ngày thống kê</Label>
              <Input
                id="report-date"
                type="date"
                max={today()}
                value={filters.asOfDate}
                onChange={(event) => setFilters((current) => ({ ...current, asOfDate: event.target.value }))}
                required
              />
            </div>

            {canReadOrganization && (
              <>
                <FilterSelect id="report-unit" label="Đơn vị tổ chức" allLabel="Tất cả đơn vị"
                  value={filters.organizationUnitId || ALL_OPTION}
                  onChange={(value) => setFilters((current) => ({ ...current, organizationUnitId: value === ALL_OPTION ? "" : value }))}
                  options={units.map((unit) => ({ value: String(unit.id), label: unit.name }))} />
                <FilterSelect id="report-location" label="Địa điểm làm việc" allLabel="Tất cả địa điểm"
                  value={filters.workLocationId || ALL_OPTION}
                  onChange={(value) => setFilters((current) => ({ ...current, workLocationId: value === ALL_OPTION ? "" : value }))}
                  options={locations.map((location) => ({ value: String(location.id), label: location.name }))} />
              </>
            )}

            <FilterSelect id="report-status" label="Trạng thái hiện tại" allLabel="Tất cả trạng thái"
              value={filters.employmentStatus || ALL_OPTION}
              onChange={(value) => setFilters((current) => ({
                ...current, employmentStatus: value === ALL_OPTION ? "" : value as EmploymentStatus,
              }))}
              options={EMPLOYMENT_STATUSES.map((status) => ({ value: status, label: EMPLOYMENT_STATUS_LABELS[status] }))} />

            <div className="flex items-end">
              <Button className="w-full" type="submit" disabled={loading}>
                <RefreshCw className={loading ? "animate-spin" : ""} />
                {loading ? "Đang tải" : "Áp dụng"}
              </Button>
            </div>
          </form>
          <p className="mt-2 text-xs text-muted-foreground">Số liệu được tính theo hồ sơ và phân công có hiệu lực tại ngày đã chọn.</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>Không thể tải đầy đủ báo cáo</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={<UsersRound />} label="Tổng nhân viên" value={totalEmployees.toLocaleString("vi-VN")} />
        {canReadHr && (
          <SummaryCard
            icon={<CalendarDays />}
            label="Thâm niên trung bình"
            value={`${Number(hrReport?.averageSeniorityYears ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} năm`}
          />
        )}
        {canReadPayroll && (
          <>
            <SummaryCard
              icon={<Banknote />}
              label="Lương cơ bản trung bình"
              value={salaryReport?.averageBasicSalary == null ? "—" : money(salaryReport.averageBasicSalary)}
            />
            <SummaryCard
              icon={<AlertTriangle />}
              label="Chưa cấu hình lương"
              value={(salaryReport?.missingBasicSalary ?? 0).toLocaleString("vi-VN")}
            />
          </>
        )}
      </div>

      {canReadHr && (
        <DistributionSection title="Trình độ học vấn" items={hrReport?.educationDistribution ?? []}
          description="Phân bố trình độ cao nhất được cập nhật trong hồ sơ nhân sự." />
      )}

      {canReadPayroll && (
        <DistributionSection title="Mức lương cơ bản" items={salaryReport?.salaryDistribution ?? []}
          description="Phân bố mức lương cơ bản đang có hiệu lực, đơn vị VND/tháng." />
      )}

      {canReadHr && (
        <DistributionSection title="Thâm niên" items={hrReport?.seniorityDistribution ?? []}
          description="Thời gian làm việc tính từ ngày bắt đầu thâm niên đến ngày thống kê." />
      )}

      {((hrReport?.missingEducation ?? 0) > 0 || (salaryReport?.missingBasicSalary ?? 0) > 0) && (
        <Alert>
          <AlertTriangle />
          <AlertTitle>Chất lượng dữ liệu</AlertTitle>
          <AlertDescription>
            {hrReport && hrReport.missingEducation > 0 && `${hrReport.missingEducation} hồ sơ chưa cập nhật trình độ. `}
            {salaryReport && salaryReport.missingBasicSalary > 0 && `${salaryReport.missingBasicSalary} nhân viên chưa có lương cơ bản tại ngày thống kê.`}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground [&_svg]:size-4">{icon}</span>
      </div>
      <strong className="mt-1 block truncate text-2xl font-semibold tracking-tight tabular-nums">{value}</strong>
    </div>
  )
}

/** One distribution as a table of groups (count and share) beside a bar chart of the counts. */
function DistributionSection({ title, description, items }: { title: string; description: string; items: DistributionItem[] }) {
  const total = items.reduce((sum, item) => sum + item.count, 0)
  return (
    <ReportSplitCard
      title={title}
      description={description}
      table={(
        <div className="rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nhóm</TableHead>
                <TableHead className="text-right">Số người</TableHead>
                <TableHead className="text-right">Tỷ lệ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.key}>
                  <TableCell>{item.label}</TableCell>
                  <TableCell className="text-right tabular-nums">{item.count.toLocaleString("vi-VN")}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {Number(item.percentage).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/40 font-semibold hover:bg-muted/40">
                <TableCell>Tổng</TableCell>
                <TableCell className="text-right tabular-nums">{total.toLocaleString("vi-VN")}</TableCell>
                <TableCell className="text-right tabular-nums">{total > 0 ? "100%" : "—"}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      )}
      chart={(
        <CategoryBarChart horizontal label={`Số người theo ${title.toLowerCase()}`}
          format={(value) => Math.round(value).toLocaleString("vi-VN")}
          items={items.map((item) => ({ name: item.label, value: item.count }))} />
      )}
    />
  )
}
