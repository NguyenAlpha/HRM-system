package com.htttdn.hrm.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.htttdn.hrm.dto.response.common.ApiResult;
import com.htttdn.hrm.dto.response.report.HrWorkforceReportResponse;
import com.htttdn.hrm.dto.response.report.MonthlyHrStatusReportResponse;
import com.htttdn.hrm.dto.response.report.PayrollSalaryReportResponse;
import com.htttdn.hrm.dto.response.report.PayrollSummaryReportResponse;
import com.htttdn.hrm.dto.response.report.TurnoverReportResponse;
import com.htttdn.hrm.entity.enums.EmploymentStatus;
import com.htttdn.hrm.service.leave.LeaveEntitlementService;
import com.htttdn.hrm.service.leave.LeaveEntitlementService.EmployeeBalanceView;
import com.htttdn.hrm.service.payroll.PayrollReportService;
import com.htttdn.hrm.service.report.MonthlyHrStatusReportService;
import com.htttdn.hrm.service.report.SalaryReportService;
import com.htttdn.hrm.service.report.TurnoverReportService;
import com.htttdn.hrm.service.report.WorkforceReportService;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import lombok.RequiredArgsConstructor;

/**
 * Các báo cáo nhân sự ({@code /hr/...}) và lương ({@code /payroll/...}). Mỗi endpoint gọi đúng một method
 * service và trả về một JSON gộp mọi số liệu của báo cáo đó, bọc trong {@link ApiResult}.
 *
 * <p>Controller chỉ nhận tham số: kiểm tra quyền ({@code @PreAuthorize}) và phạm vi dữ liệu nằm ở service
 * (ADR 0002) → thiếu permission thì {@code AccessDeniedException} → 403 {@code FORBIDDEN}. Các ràng buộc
 * {@code @Min}/{@code @Max} trên tham số do Spring kiểm tra trước khi vào method → sai thì
 * {@code HandlerMethodValidationException} → 400 {@code VALIDATION_ERROR} (xem {@code GlobalExceptionHandler}).
 *
 * <p>Báo cáo "tại một ngày" ({@code workforce-distribution}, {@code salary-distribution}) dùng chung bộ lọc
 * ngày chốt / đơn vị / địa điểm / trạng thái; báo cáo "theo kỳ" nhận năm (và tháng).
 */
@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final WorkforceReportService workforceReportService;
    private final SalaryReportService salaryReportService;
    private final TurnoverReportService turnoverReportService;
    private final MonthlyHrStatusReportService monthlyHrStatusReportService;
    private final LeaveEntitlementService leaveEntitlementService;
    private final PayrollReportService payrollReportService;

    /**
     * Cơ cấu nhân sự tại một ngày: phân bố theo trình độ học vấn và theo thâm niên
     * (xem {@link WorkforceReportService#getWorkforceReport}). Cần {@code report.hr.read}.
     *
     * @param asOfDate ngày chốt số liệu, dạng {@code yyyy-MM-dd}; bỏ trống → hôm nay
     * @param organizationUnitId chỉ tính người có phân công chính ở đơn vị này vào ngày chốt
     * @param workLocationId chỉ tính người có phân công chính ở địa điểm này vào ngày chốt
     * @param employmentStatus chỉ tính người đang ở trạng thái này; giá trị không phải tên enum
     *        → {@code MethodArgumentTypeMismatchException} → 400 {@code VALIDATION_ERROR}
     * @return tổng số người, thâm niên bình quân và hai bảng phân bố
     */
    @GetMapping("/hr/workforce-distribution")
    public ApiResult<HrWorkforceReportResponse> workforceDistribution(
        @RequestParam(required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate asOfDate,
        @RequestParam(required = false) Long organizationUnitId,
        @RequestParam(required = false) Long workLocationId,
        @RequestParam(required = false) EmploymentStatus employmentStatus
    ) {
        return ApiResult.ok(workforceReportService.getWorkforceReport(
            asOfDate, organizationUnitId, workLocationId, employmentStatus
        ));
    }

    /**
     * Biến động nhân sự một năm: quân số, số vào, số nghỉ và tỉ lệ nghỉ việc theo tháng
     * (xem {@link TurnoverReportService#getTurnoverReport}). Cần {@code report.hr.read}.
     *
     * @param year năm báo cáo (bắt buộc; thiếu → 400); năm ở tương lai bị service chặn (→ 400)
     */
    @GetMapping("/hr/turnover")
    public ApiResult<TurnoverReportResponse> turnover(@RequestParam @Min(2000) @Max(9999) int year) {
        return ApiResult.ok(turnoverReportService.getTurnoverReport(year));
    }

    /**
     * Tình hình nhân sự một tháng: mỗi người làm trong tháng một dòng, kèm ngày nghỉ phép theo loại và ngày
     * vắng (xem {@link MonthlyHrStatusReportService#getMonthlyStatusReport}). Cần {@code report.hr.read}.
     *
     * @param year năm báo cáo
     * @param month tháng 1–12; tháng ở tương lai bị service chặn (→ 400)
     */
    @GetMapping("/hr/monthly-status")
    public ApiResult<MonthlyHrStatusReportResponse> monthlyStatus(
        @RequestParam @Min(2000) @Max(9999) int year,
        @RequestParam @Min(1) @Max(12) int month
    ) {
        return ApiResult.ok(monthlyHrStatusReportService.getMonthlyStatusReport(year, month));
    }

    /**
     * Số phép năm của từng nhân viên có làm việc trong năm (xem {@link LeaveEntitlementService#balancesForReport}).
     * Cần {@code report.hr.read}. Khác các báo cáo còn lại: trả thẳng danh sách, không có số tổng.
     *
     * @param year năm tính phép
     * @param keyword lọc theo mã, tên hoặc email (bỏ trống → không lọc)
     * @param organizationUnitId lọc theo đơn vị của phân công chính vào ngày làm việc cuối của từng người trong năm
     */
    @GetMapping("/hr/leave-balances")
    public ApiResult<List<EmployeeBalanceView>> leaveBalances(
        @RequestParam @Min(2000) @Max(9999) int year,
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) Long organizationUnitId
    ) {
        return ApiResult.ok(leaveEntitlementService.balancesForReport(year, keyword, organizationUnitId));
    }

    /**
     * Phân bố lương cơ bản tại một ngày (xem {@link SalaryReportService#getSalaryReport}). Cần
     * {@code report.payroll.read}; cùng bộ lọc với {@code /hr/workforce-distribution}.
     */
    @GetMapping("/payroll/salary-distribution")
    public ApiResult<PayrollSalaryReportResponse> salaryDistribution(
        @RequestParam(required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate asOfDate,
        @RequestParam(required = false) Long organizationUnitId,
        @RequestParam(required = false) Long workLocationId,
        @RequestParam(required = false) EmploymentStatus employmentStatus
    ) {
        return ApiResult.ok(salaryReportService.getSalaryReport(
            asOfDate, organizationUnitId, workLocationId, employmentStatus
        ));
    }

    /**
     * Quỹ lương một năm cộng từ phiếu lương, theo tháng và theo đơn vị
     * (xem {@link PayrollReportService#getYearSummary}). Cần {@code report.payroll.read} ở phạm vi
     * {@code COMPANY}: có permission nhưng chỉ ở phạm vi đơn vị → 403.
     *
     * @param year năm báo cáo
     */
    @GetMapping("/payroll/summary")
    public ApiResult<PayrollSummaryReportResponse> payrollSummary(@RequestParam @Min(2000) @Max(9999) int year) {
        return ApiResult.ok(payrollReportService.getYearSummary(year));
    }
}
