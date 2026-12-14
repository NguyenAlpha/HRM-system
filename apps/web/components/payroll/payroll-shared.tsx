"use client"

import type { ReactNode } from "react"
import { Check, Printer } from "lucide-react"

import { DetailPanel } from "@/components/common/master-detail"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { logoUrl } from "@/lib/branding"
import { money, useCompanyProfile } from "@/components/workforce/workforce-shared"
import { PAYROLL_PERIOD_STATUS_LABELS, type PayrollPeriodStatus, type Payslip } from "@/lib/workforce"

export const PERIOD_TONE: Record<PayrollPeriodStatus, "default" | "secondary" | "outline" | "destructive"> = {
  DRAFT: "outline",
  CALCULATED: "secondary",
  APPROVED: "secondary",
  PAID: "secondary",
  LOCKED: "outline",
  CANCELLED: "destructive",
}

/** "09/2026" for a period or a payslip's period. */
/** Cache key prefix of the payroll periods list; the year is appended per query (see docs/CACHING.md). */
export const PAYROLL_PERIODS_KEY = ["payroll-periods"] as const

/** Cache key prefix of the signed-in employee's own payslips (see docs/CACHING.md). */
export const MY_PAYSLIPS_KEY = ["my-payslips"] as const

export const periodLabel = (year: number, month: number) => `${String(month).padStart(2, "0")}/${year}`

export const payslipInsurance = (slip: Payslip) =>
  slip.employeeSocialInsurance + slip.employeeHealthInsurance + slip.employeeUnemploymentInsurance

/** Everything taken off gross pay: employee insurance, income tax and other deductions. */
export const payslipDeductions = (slip: Payslip) =>
  payslipInsurance(slip) + slip.personalIncomeTax + slip.otherDeductions

/** Worked hours for display; payslips store minutes. */
export const hours = (minutes: number) => `${Number((minutes / 60).toFixed(1)).toLocaleString("vi-VN")} giờ`

export function PeriodStatusBadge({ status }: { status: PayrollPeriodStatus }) {
  return <Badge variant={PERIOD_TONE[status]}>{PAYROLL_PERIOD_STATUS_LABELS[status]}</Badge>
}

const STEPS: PayrollPeriodStatus[] = ["DRAFT", "CALCULATED", "APPROVED", "PAID", "LOCKED"]

/** Where a period is in Draft → Calculated → Approved → Paid → Locked. */
export function PeriodSteps({ status }: { status: PayrollPeriodStatus }) {
  if (status === "CANCELLED") return <PeriodStatusBadge status={status} />
  const current = STEPS.indexOf(status)
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {STEPS.map((step, index) => (
        <li key={step} className="flex items-center gap-2">
          <span className={`flex size-6 items-center justify-center rounded-full border text-xs ${
            index < current ? "border-primary bg-primary text-primary-foreground"
              : index === current ? "border-primary font-semibold text-primary"
                : "text-muted-foreground"}`}>
            {index < current ? <Check className="size-3.5" /> : index + 1}
          </span>
          <span className={index === current ? "font-medium" : "text-muted-foreground"}>
            {PAYROLL_PERIOD_STATUS_LABELS[step]}
          </span>
          {index < STEPS.length - 1 && <span className="h-px w-6 bg-border" />}
        </li>
      ))}
    </ol>
  )
}

function Line({ label, amount, sign = "", strong = false }: { label: string; amount: number; sign?: string; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 py-1.5 text-sm ${strong ? "font-medium" : ""}`}>
      <span className={strong ? "" : "text-muted-foreground"}>{label}</span>
      <span className="tabular-nums">{amount === 0 ? "" : sign}{money(amount)}</span>
    </div>
  )
}

/** One employee's payslip laid out like a printed slip: who, earnings, deductions, net pay; "In" prints just the slip. */
/** The company's logo, name, tax code and address heading a printed sheet; shown only on paper. */
export function CompanyPrintHeader() {
  // Printing still works without it, so a failure just leaves the header out.
  const { data: company } = useCompanyProfile()

  if (!company) return null
  const logo = logoUrl(company.logoUpdatedAt)
  return (
    <div className="hidden items-center gap-3 border-b pb-2 text-sm print:flex">
      {/* A plain <img>, as in BrandMark; without a logo the header is just the text. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo && <img src={logo} alt="" className="size-14 object-contain" />}
      <div>
        <p className="font-semibold uppercase">{company.name}</p>
        {company.taxCode && <p>Mã số thuế: {company.taxCode}</p>}
        {company.address && <p>{company.address}</p>}
      </div>
    </div>
  )
}

export function PayslipDialog({ payslip, onClose }: { payslip: Payslip; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="print-area max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <CompanyPrintHeader />
        <DialogHeader>
          <DialogTitle>Phiếu lương tháng {periodLabel(payslip.periodYear, payslip.periodMonth)}</DialogTitle>
          <DialogDescription>{PAYSLIP_NOTE}</DialogDescription>
        </DialogHeader>
        <Button type="button" variant="outline" size="sm" className="justify-self-start print:hidden" onClick={() => window.print()}>
          <Printer /> In phiếu lương
        </Button>
        <PayslipBody payslip={payslip} />
      </DialogContent>
    </Dialog>
  )
}

/**
 * The same slip as {@link PayslipDialog}, as the detail side of a payslip list. `actions` go next to the
 * print button. Only one slip is open at a time, so "In" prints just this panel.
 */
export function PayslipPanel({ payslip, title, actions, onClose }: {
  payslip: Payslip
  title?: string
  actions?: ReactNode
  onClose: () => void
}) {
  return (
    <DetailPanel
      className="print-area"
      title={title ?? `Phiếu lương tháng ${periodLabel(payslip.periodYear, payslip.periodMonth)}`}
      description={PAYSLIP_NOTE}
      onClose={onClose}
      footer={(
        <>
          {actions}
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}><Printer /> In phiếu lương</Button>
        </>
      )}
    >
      <CompanyPrintHeader />
      <PayslipBody payslip={payslip} />
    </DetailPanel>
  )
}

const PAYSLIP_NOTE = "Số liệu chốt tại thời điểm tính lương; hồ sơ thay đổi sau đó không làm đổi phiếu."

/**
 * The slip itself: who, earnings, deductions, net pay. Two columns only when its box is wide enough
 * (a container query), so it fits both the dialog and the narrower side panel.
 */
function PayslipBody({ payslip }: { payslip: Payslip }) {
  const earnings = payslip.items.filter((item) => item.componentType !== "DEDUCTION")
  return (
    <div className="@container grid gap-4">
      <dl className="grid gap-x-6 gap-y-2 rounded-xl border p-4 text-sm @xl:grid-cols-2">
        <div><dt className="text-xs text-muted-foreground">Nhân viên</dt><dd className="font-medium">{payslip.employeeNameSnapshot}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Mã nhân viên</dt><dd><code>{payslip.employeeCodeSnapshot}</code></dd></div>
        <div><dt className="text-xs text-muted-foreground">Chức danh</dt><dd>{payslip.positionSnapshot}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Đơn vị · Địa điểm</dt><dd>{payslip.organizationUnitSnapshot} · {payslip.workLocationSnapshot}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Lương hợp đồng</dt><dd>{money(payslip.contractualBasicSalary)}</dd></div>
        <div>
          <dt className="text-xs text-muted-foreground">Công được trả lương · Tăng ca</dt>
          <dd>{hours(payslip.payableWorkMinutes)} / {hours(payslip.scheduledWorkMinutes)} · {hours(payslip.approvedOvertimeMinutes)}</dd>
        </div>
        <div className="@xl:col-span-2">
          <dt className="text-xs text-muted-foreground">Nhận lương</dt>
          <dd>
            {payslip.bankAccountMasked
              ? `Chuyển khoản ${payslip.bankName ?? ""} ${payslip.bankAccountMasked}`
              : <span className="text-destructive">Chưa có tài khoản ngân hàng, liên hệ phòng Nhân sự</span>}
          </dd>
        </div>
      </dl>

      <div className="grid gap-4 @xl:grid-cols-2">
        <section className="rounded-xl border p-4">
          <h3 className="mb-1 text-sm font-semibold">Thu nhập</h3>
          {earnings.map((item) => <Line key={item.id} label={item.description} amount={item.amount} />)}
          <Separator className="my-1.5" />
          <Line label="Tổng thu nhập" amount={payslip.grossPay} strong />
        </section>
        <section className="rounded-xl border p-4">
          <h3 className="mb-1 text-sm font-semibold">Khấu trừ</h3>
          <Line label="BHXH (8%)" amount={payslip.employeeSocialInsurance} sign="−" />
          <Line label="BHYT (1,5%)" amount={payslip.employeeHealthInsurance} sign="−" />
          <Line label="BHTN (1%)" amount={payslip.employeeUnemploymentInsurance} sign="−" />
          <Line label="Thuế TNCN" amount={payslip.personalIncomeTax} sign="−" />
          {payslip.otherDeductions > 0 && <Line label="Khấu trừ khác" amount={payslip.otherDeductions} sign="−" />}
          <Separator className="my-1.5" />
          <Line label="Tổng khấu trừ" amount={payslipDeductions(payslip)} sign="−" strong />
        </section>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-primary/5 px-4 py-3">
        <span className="font-semibold">Thực nhận</span>
        <span className="text-2xl font-semibold tabular-nums text-primary">{money(payslip.netPay)}</span>
      </div>

      <dl className="grid gap-1 text-xs text-muted-foreground @xl:grid-cols-2">
        <div>Căn cứ đóng BHXH/BHYT: <span className="text-foreground">{money(payslip.insuranceSalaryBase)}</span></div>
        <div>Căn cứ đóng BHTN: <span className="text-foreground">{money(payslip.unemploymentInsuranceBase)}</span></div>
        <div>Thu nhập tính thuế sau giảm trừ: <span className="text-foreground">{money(payslip.taxableIncome)}</span></div>
        <div>Phụ cấp miễn thuế: <span className="text-foreground">{money(payslip.taxExemptOtherEarnings)}</span></div>
      </dl>
    </div>
  )
}
