package com.htttdn.hrm.entity.enums;

/** Trạng thái làm việc của nhân viên. */
public enum EmploymentStatus {
    /** Thử việc. */
    PROBATION,
    /** Đang làm việc (chính thức). */
    ACTIVE,
    /** Đã nghỉ việc (tự xin nghỉ). */
    RESIGNED,
    /** Bị chấm dứt hợp đồng (công ty cho thôi việc). */
    TERMINATED,
    /** Đã nghỉ hưu. */
    RETIRED;

    /** Đã kết thúc làm việc: nghỉ việc, bị chấm dứt hợp đồng hoặc nghỉ hưu. */
    public boolean isEnded() {
        return this == RESIGNED || this == TERMINATED || this == RETIRED;
    }
}
