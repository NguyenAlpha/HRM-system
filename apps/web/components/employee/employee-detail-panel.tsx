"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ExternalLink, KeyRound, Pencil } from "lucide-react"

import { ACCOUNT_STATUS_LABELS } from "@/components/account/account-actions"
import { ErrorAlert } from "@/components/common/list-controls"
import { DetailField as Field, DetailPanel, DetailSection } from "@/components/common/master-detail"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiErrorMessage, isPortalSessionExpired } from "@/lib/api-helpers"
import {
  EDUCATION_LEVEL_LABELS,
  fetchEmployeeDetail,
  EMPLOYMENT_STATUS_LABELS,
  GENDER_LABELS,
  type EmployeeDetail,
} from "@/lib/employee"
import { PORTAL_CONFIG } from "@/lib/auth/config"
import type { Portal } from "@/lib/auth/types"
import { formatDate } from "@/lib/format-date"

export function EmployeeDetailPanel({ portal, employeeId, canUpdate, canProvisionAccount, onClose, onEdit, onProvision, onSessionExpired }: {
  portal: Portal
  employeeId: number
  canUpdate: boolean
  canProvisionAccount: boolean
  onClose: () => void
  onEdit: (detail: EmployeeDetail) => void
  onProvision: (detail: EmployeeDetail) => void
  onSessionExpired: () => void
}) {
  const [detail, setDetail] = useState<EmployeeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchEmployeeDetail(portal, employeeId)
      .then((result) => {
        if (active) setDetail(result)
      })
      .catch((caught: unknown) => {
        if (!active) return
        if (isPortalSessionExpired(caught)) onSessionExpired()
        setError(apiErrorMessage(caught))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [portal, employeeId, onSessionExpired])

  return (
    <DetailPanel
      title={detail?.fullName ?? "Hồ sơ nhân sự"}
      description={detail ? `${detail.employeeCode} · ${EMPLOYMENT_STATUS_LABELS[detail.employmentStatus]}` : "Đang tải..."}
      leading={<span className="avatar shrink-0">{(detail?.fullName ?? "?").slice(0, 1).toUpperCase()}</span>}
      onClose={onClose}
      footer={detail && (
        <>
          <Button variant="outline" size="sm" nativeButton={false}
            render={<Link href={`${PORTAL_CONFIG[portal].pagePrefix}/employees/${detail.id}`} />}>
            <ExternalLink /> Xem chi tiết
          </Button>
          {canUpdate && (
            <Button type="button" variant="outline" size="sm" onClick={() => onEdit(detail)}>
              <Pencil /> Sửa hồ sơ
            </Button>
          )}
          {canProvisionAccount && !detail.account && (
            <Button type="button" size="sm" onClick={() => onProvision(detail)}>
              <KeyRound /> Cấp tài khoản
            </Button>
          )}
        </>
      )}
    >
      <ErrorAlert error={error} />

      {loading && (
        <div className="grid gap-3">
          {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-10 w-full" />)}
        </div>
      )}

      {!loading && detail && (
        <>
          <DetailSection title="Liên hệ">
            <dl className="grid grid-cols-2 gap-3">
              <Field label="Email công việc" value={detail.workEmail} />
              <Field label="Điện thoại" value={detail.phone} />
            </dl>
          </DetailSection>

          <DetailSection title="Cá nhân">
            <dl className="grid grid-cols-2 gap-3">
              <Field label="Ngày sinh" value={formatDate(detail.dateOfBirth)} />
              <Field label="Giới tính" value={detail.gender ? GENDER_LABELS[detail.gender] : null} />
            </dl>
          </DetailSection>

          <DetailSection title="Học vấn">
            <dl className="grid grid-cols-2 gap-3">
              <Field label="Trình độ" value={detail.highestEducationLevel ? EDUCATION_LEVEL_LABELS[detail.highestEducationLevel] : null} />
              <Field label="Năm tốt nghiệp" value={detail.graduationYear ? String(detail.graduationYear) : null} />
              <Field label="Chuyên ngành" value={detail.major} />
              <Field label="Trường / đơn vị đào tạo" value={detail.institution} />
            </dl>
          </DetailSection>

          <DetailSection title="Công việc">
            <dl className="grid grid-cols-2 gap-3">
              <Field label="Ngày vào làm" value={formatDate(detail.hireDate)} />
              <Field label="Ngày nghỉ việc" value={formatDate(detail.terminationDate)} />
            </dl>
            {detail.currentAssignment ? (
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <Field label="Đơn vị tổ chức" value={detail.currentAssignment.organizationUnitName} />
                <Field label="Địa điểm làm việc" value={detail.currentAssignment.workLocationName} />
                <Field label="Vị trí công việc" value={detail.currentAssignment.positionTitle} />
                <Field label="Hiệu lực từ" value={formatDate(detail.currentAssignment.effectiveFrom)} />
              </dl>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">Chưa có phân công hiện tại.</p>
            )}
          </DetailSection>

          <DetailSection title="Tài khoản đăng nhập">
            {detail.account ? (
              <dl className="grid grid-cols-2 gap-3">
                <Field label="Tên đăng nhập" value={detail.account.username} />
                <Field label="Trạng thái" value={
                  <Badge variant={detail.account.status === "ACTIVE" ? "secondary" : "outline"}>
                    {ACCOUNT_STATUS_LABELS[detail.account.status]}
                  </Badge>
                } />
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">Chưa được cấp tài khoản đăng nhập.</p>
            )}
          </DetailSection>
        </>
      )}
    </DetailPanel>
  )
}
