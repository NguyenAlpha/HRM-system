"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { BadgeCheck, BriefcaseBusiness, CalendarCheck, CalendarX, Eye, KeyRound, LogOut, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { ACCOUNT_STATUS_LABELS } from "@/components/account/account-actions"
import { EmployeeAssignmentDialog } from "@/components/employee/employee-assignment-dialog"
import { EmployeeCancelEndDialog } from "@/components/employee/employee-cancel-end-dialog"
import { EmployeeConfirmDialog } from "@/components/employee/employee-confirm-dialog"
import { EmployeeCreateDialog } from "@/components/employee/employee-create-dialog"
import { EmployeeDeleteDialog } from "@/components/employee/employee-delete-dialog"
import { EmployeeDetailPanel } from "@/components/employee/employee-detail-panel"
import { EmployeeEditDialog } from "@/components/employee/employee-edit-dialog"
import { EmployeeEmploymentEndDialog } from "@/components/employee/employee-employment-end-dialog"
import { EmployeeProvisionDialog } from "@/components/employee/employee-provision-dialog"
import {
  ALL_OPTION,
  FilterSelect,
  ListToolbar,
  SortableHead,
  sortParam,
  useDebouncedValue,
  type SortState,
} from "@/components/common/list-filters"
import { Pagination, ErrorAlert } from "@/components/common/list-controls"
import { MasterDetail, selectableRowClass } from "@/components/common/master-detail"
import { RowActionItem, RowActionLink, RowActionsCell } from "@/components/common/row-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { apiErrorMessage, isPortalSessionExpired } from "@/lib/api-helpers"
import {
  EMPLOYEE_LIST_STALE_TIME,
  employeeListKey,
  employeeListQuery,
  employeeRequest,
  EMPLOYMENT_STATUS_LABELS,
  fetchEmployeeDetail,
  invalidateEmployees,
  isEmploymentEnded,
  type EmployeeDetail,
  type EmployeeFilters,
  type EmployeeSummary,
  type EmploymentStatus,
} from "@/lib/employee"
import { PORTAL_CONFIG } from "@/lib/auth/config"
import type { Portal } from "@/lib/auth/types"
import type { Page } from "@/lib/pagination"
import { getJobPositionOptions, getOrganizationUnitOptions } from "@/lib/reference"

const EMPTY_FILTERS: EmployeeFilters = { keyword: "", employmentStatus: "", organizationUnitId: "", positionId: "" }

const DEFAULT_SORT: SortState = { field: "id", direction: "desc" }

const SORT_OPTIONS = [
  { value: "fullName,asc", label: "Họ tên A → Z" },
  { value: "fullName,desc", label: "Họ tên Z → A" },
  { value: "employeeCode,asc", label: "Mã nhân sự" },
  { value: "hireDate,desc", label: "Ngày vào làm (mới nhất)" },
  { value: "hireDate,asc", label: "Ngày vào làm (lâu nhất)" },
]

type EmployeeCapabilities = {
  canReadDetail: boolean
  canCreate: boolean
  canUpdate: boolean
  canAssign: boolean
  canConfirmProbation: boolean
  canProvisionAccount: boolean
  canReadAccount: boolean
  canReadAttendance: boolean
  canManageLifecycle: boolean
  canDelete: boolean
}

export function EmployeeManager({ portal, capabilities, onSessionExpired }: {
  portal: Portal
  capabilities: EmployeeCapabilities
  onSessionExpired: () => void
}) {
  const {
    canReadDetail,
    canCreate,
    canUpdate,
    canAssign,
    canConfirmProbation,
    canProvisionAccount,
    canReadAccount,
    canReadAttendance,
    canManageLifecycle,
    canDelete,
  } = capabilities
  const canEdit = canReadDetail && canUpdate
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [sheetRevision, setSheetRevision] = useState(0)
  const [editing, setEditing] = useState<EmployeeDetail | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [provisioning, setProvisioning] = useState<EmployeeSummary | null>(null)
  const [assigning, setAssigning] = useState<EmployeeSummary | null>(null)
  const [confirming, setConfirming] = useState<EmployeeSummary | null>(null)
  // Ending needs the detail (its scheduled end status), so it opens once the detail has loaded.
  const [endingEmployment, setEndingEmployment] = useState<EmployeeDetail | null>(null)
  const [cancellingEnd, setCancellingEnd] = useState<EmployeeSummary | null>(null)
  const [deleting, setDeleting] = useState<EmployeeSummary | null>(null)
  const [filters, setFilters] = useState<EmployeeFilters>(EMPTY_FILTERS)
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT)
  const [unitOptions, setUnitOptions] = useState<{ value: string; label: string }[]>([])
  const [positionOptions, setPositionOptions] = useState<{ value: string; label: string }[]>([])
  const keyword = useDebouncedValue(filters.keyword)
  // While the detail panel is open the list is narrower, so location and position (also in the panel) are hidden.
  const compact = selectedId !== null
  const columnCount = compact ? 4 : 6

  // Unit and position filters need organization.read; without it those two filters are not shown.
  useEffect(() => {
    let active = true
    Promise.all([getOrganizationUnitOptions(portal), getJobPositionOptions(portal)])
      .then(([units, positions]) => {
        if (!active) return
        setUnitOptions(units.map((unit) => ({ value: String(unit.id), label: `${unit.name} (${unit.code})` })))
        setPositionOptions(positions.map((position) => ({ value: String(position.id), label: position.title })))
      })
      .catch(() => undefined)
    return () => { active = false }
  }, [portal])

  // The keyword goes through its debounced copy so typing does not fire a request per key.
  const query = employeeListQuery(page, 20, {
    keyword,
    employmentStatus: filters.employmentStatus,
    organizationUnitId: filters.organizationUnitId,
    positionId: filters.positionId,
  }, sortParam(sort))
  // Each page, filter and sort combination is cached under its own key, so going back to one already
  // seen (page 1, a cleared filter) shows it at once; a keyword still settling counts as loading.
  const { data, error: failure, isPending } = useQuery({
    queryKey: employeeListKey(portal, query),
    queryFn: () => employeeRequest<Page<EmployeeSummary>>(portal, query),
    staleTime: EMPLOYEE_LIST_STALE_TIME,
  })
  const error = failure ? apiErrorMessage(failure) : null
  const loading = isPending || keyword !== filters.keyword

  // A page past the end (the last row of the last page was removed) falls back to the new last page.
  if (data && page > 0 && page >= data.totalPages) setPage(Math.max(0, data.totalPages - 1))

  function changeFilters(next: Partial<EmployeeFilters>) {
    setPage(0)
    setFilters((current) => ({ ...current, ...next }))
  }

  function changeSort(next: SortState) {
    setPage(0)
    setSort(next)
  }

  // Also after every change made from this page: other pages and details may show the changed employee.
  function reload() {
    invalidateEmployees()
  }

  function openEdit(detail: EmployeeDetail) {
    setEditing(detail)
  }

  async function openWithDetail(employeeId: number, open: (detail: EmployeeDetail) => void) {
    try {
      open(await fetchEmployeeDetail(portal, employeeId))
    } catch (caught) {
      if (isPortalSessionExpired(caught)) onSessionExpired()
      toast.error("Không thể tải hồ sơ nhân sự", { description: apiErrorMessage(caught) })
    }
  }

  return (
    <>
      {/* No card around the list: the page header already names it, so the toolbar and table sit directly on the page. */}
      <MasterDetail detail={selectedId !== null && (
        <EmployeeDetailPanel
          key={`${selectedId}-${sheetRevision}`}
          portal={portal}
          employeeId={selectedId}
          canUpdate={canUpdate}
          canProvisionAccount={canProvisionAccount}
          onClose={() => setSelectedId(null)}
          onEdit={openEdit}
          onProvision={setProvisioning}
          onSessionExpired={onSessionExpired}
        />
      )}>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {data ? `${data.totalElements.toLocaleString("vi-VN")} nhân sự trong phạm vi của bạn` : "Đang tải danh sách…"}
          </p>
          <div className="flex items-center gap-2">
            {canCreate && (
              <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
                <Plus /> Thêm nhân sự
              </Button>
            )}
          </div>
        </div>
        <div className="grid gap-4">
          <ErrorAlert error={error} />

          <ListToolbar
            keyword={filters.keyword}
            onKeywordChange={(value) => changeFilters({ keyword: value })}
            placeholder="Tìm theo họ tên, mã nhân sự hoặc email công việc"
            activeFilters={[filters.employmentStatus, filters.organizationUnitId, filters.positionId].filter(Boolean).length}
            onReset={() => { changeFilters(EMPTY_FILTERS); changeSort(DEFAULT_SORT) }}
          >
            <FilterSelect
              id="employee-status-filter"
              label="Trạng thái làm việc"
              value={filters.employmentStatus || ALL_OPTION}
              onChange={(value) => changeFilters({ employmentStatus: value === ALL_OPTION ? "" : value as EmploymentStatus })}
              options={Object.entries(EMPLOYMENT_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
            />
            {unitOptions.length > 0 && (
              <FilterSelect
                id="employee-unit-filter"
                label="Đơn vị (phân công hiện tại)"
                value={filters.organizationUnitId || ALL_OPTION}
                onChange={(value) => changeFilters({ organizationUnitId: value === ALL_OPTION ? "" : value })}
                options={unitOptions}
              />
            )}
            {positionOptions.length > 0 && (
              <FilterSelect
                id="employee-position-filter"
                label="Vị trí công việc"
                value={filters.positionId || ALL_OPTION}
                onChange={(value) => changeFilters({ positionId: value === ALL_OPTION ? "" : value })}
                options={positionOptions}
              />
            )}
            <FilterSelect
              id="employee-sort"
              label="Sắp xếp theo"
              value={SORT_OPTIONS.some((option) => option.value === sortParam(sort)) ? sortParam(sort) : ALL_OPTION}
              onChange={(value) => {
                if (value === ALL_OPTION) return changeSort(DEFAULT_SORT)
                const [field, direction] = value.split(",")
                changeSort({ field, direction: direction as SortState["direction"] })
              }}
              options={SORT_OPTIONS}
              allLabel="Mới thêm gần đây"
            />
          </ListToolbar>

          <div className="rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortableHead label="Nhân sự" field="fullName" sort={sort} onSort={changeSort} />
                  <TableHead>Đơn vị</TableHead>
                  {!compact && <TableHead>Địa điểm</TableHead>}
                  {!compact && <TableHead>Vị trí công việc</TableHead>}
                  <TableHead>Tài khoản</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading &&
                  Array.from({ length: 6 }).map((_, index) => (
                    <TableRow key={index}>
                      {Array.from({ length: columnCount }).map((__, cell) => (
                        <TableCell key={cell}><Skeleton className="h-4 w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))}

                {!loading && data?.content.map((employee) => (
                  <TableRow
                    key={employee.id}
                    className={canReadDetail ? selectableRowClass(employee.id === selectedId) : undefined}
                    onClick={() => { if (canReadDetail) setSelectedId(employee.id) }}
                  >
                    <TableCell>
                      <span className="font-medium">{employee.fullName}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <code>{employee.employeeCode}</code>
                        <Badge variant={employee.employmentStatus === "ACTIVE" ? "secondary" : "outline"}>
                          {EMPLOYMENT_STATUS_LABELS[employee.employmentStatus]}
                        </Badge>
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">
                      {employee.currentAssignment?.organizationUnitName ?? "—"}
                    </TableCell>
                    {!compact && (
                      <TableCell className="text-sm">
                        {employee.currentAssignment?.workLocationName ?? "—"}
                      </TableCell>
                    )}
                    {!compact && (
                      <TableCell className="text-sm">
                        {employee.currentAssignment?.positionTitle ?? "—"}
                      </TableCell>
                    )}
                    <TableCell onClick={(event) => event.stopPropagation()}>
                      {employee.account ? (
                        <div>
                          <span className="text-sm font-medium">{employee.account.username}</span>
                          <span className="block text-xs text-muted-foreground">{ACCOUNT_STATUS_LABELS[employee.account.status]}</span>
                        </div>
                      ) : canProvisionAccount ? (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setProvisioning(employee)}
                              />
                            }
                          >
                            <KeyRound /> Cấp tài khoản
                          </TooltipTrigger>
                          <TooltipContent>Tạo tài khoản đăng nhập cho {employee.fullName}</TooltipContent>
                        </Tooltip>
                      ) : (
                        <span className="text-sm text-muted-foreground">Chưa có tài khoản</span>
                      )}
                    </TableCell>
                    <RowActionsCell label={employee.fullName}>
                      {canReadDetail && (
                        <RowActionLink icon={Eye} href={`${PORTAL_CONFIG[portal].pagePrefix}/employees/${employee.id}`}>
                          Xem chi tiết
                        </RowActionLink>
                      )}
                      {canEdit && (
                        <RowActionItem icon={Pencil} onClick={() => { void openWithDetail(employee.id, openEdit) }}>Sửa hồ sơ</RowActionItem>
                      )}
                      {employee.account && canReadAccount && (
                        <RowActionLink icon={KeyRound} href={`${PORTAL_CONFIG[portal].pagePrefix}/accounts/${employee.account.id}`}>
                          Xem tài khoản
                        </RowActionLink>
                      )}
                      {canReadAttendance && (
                        <RowActionLink icon={CalendarCheck} href={`/attendance?employeeId=${employee.id}`}>Xem chấm công</RowActionLink>
                      )}
                      {canAssign && (employee.employmentStatus === "ACTIVE" || employee.employmentStatus === "PROBATION") && (
                        <RowActionItem icon={BriefcaseBusiness} onClick={() => setAssigning(employee)}>Thay đổi phân công</RowActionItem>
                      )}
                      {canConfirmProbation && employee.employmentStatus === "PROBATION" && (
                        <RowActionItem icon={BadgeCheck} onClick={() => setConfirming(employee)}>Xác nhận chính thức</RowActionItem>
                      )}
                      {/* Someone still working with a last day set has a scheduled end. */}
                      {canManageLifecycle && !isEmploymentEnded(employee.employmentStatus) && (
                        <RowActionItem icon={LogOut} onClick={() => { void openWithDetail(employee.id, setEndingEmployment) }}>
                          {employee.terminationDate ? "Đổi lịch kết thúc" : "Kết thúc làm việc"}
                        </RowActionItem>
                      )}
                      {canManageLifecycle && !isEmploymentEnded(employee.employmentStatus) && employee.terminationDate && (
                        <RowActionItem icon={CalendarX} onClick={() => setCancellingEnd(employee)}>Hủy lịch kết thúc</RowActionItem>
                      )}
                      {canDelete && (
                        <RowActionItem icon={Trash2} destructive onClick={() => setDeleting(employee)}>Xóa hồ sơ</RowActionItem>
                      )}
                    </RowActionsCell>
                  </TableRow>
                ))}

                {!loading && data?.content.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={columnCount} className="h-24 text-center text-muted-foreground">
                      {filters.keyword || filters.employmentStatus || filters.organizationUnitId || filters.positionId
                        ? "Không có nhân sự phù hợp với bộ lọc."
                        : "Chưa có nhân sự nào trong phạm vi của bạn."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <Pagination page={page} totalPages={data?.totalPages ?? 0} totalElements={data?.totalElements ?? 0} disabled={loading}
            onChange={setPage} />
        </div>
      </div>
      </MasterDetail>

      {editing && (
        <EmployeeEditDialog
          portal={portal}
          detail={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setSheetRevision((value) => value + 1); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {createOpen && (
        <EmployeeCreateDialog
          onClose={() => setCreateOpen(false)}
          onCreated={() => { setPage(0); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {provisioning && (
        <EmployeeProvisionDialog
          portal={portal}
          employeeId={provisioning.id}
          employeeName={provisioning.fullName}
          onClose={() => setProvisioning(null)}
          onProvisioned={() => { setSheetRevision((value) => value + 1); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {assigning && (
        <EmployeeAssignmentDialog
          employee={assigning}
          onClose={() => setAssigning(null)}
          onAssigned={() => { setSheetRevision((value) => value + 1); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {confirming && (
        <EmployeeConfirmDialog
          portal={portal}
          employee={confirming}
          onClose={() => setConfirming(null)}
          onConfirmed={() => { setSheetRevision((value) => value + 1); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {endingEmployment && (
        <EmployeeEmploymentEndDialog
          employee={endingEmployment}
          onClose={() => setEndingEmployment(null)}
          onCompleted={() => { setSheetRevision((value) => value + 1); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {cancellingEnd && (
        <EmployeeCancelEndDialog
          employee={cancellingEnd}
          onClose={() => setCancellingEnd(null)}
          onCancelled={() => { setSheetRevision((value) => value + 1); reload() }}
          onSessionExpired={onSessionExpired}
        />
      )}

      {deleting && (
        <EmployeeDeleteDialog
          employee={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={reload}
          onSessionExpired={onSessionExpired}
        />
      )}
    </>
  )
}
