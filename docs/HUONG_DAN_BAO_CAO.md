# Tài liệu cầm tay khi báo cáo HRM

Tài liệu gồm 3 phần:

- **Trang 0** là thẻ bỏ túi, xem trước giờ báo cáo.
- **Phần A** là kịch bản dẫn dắt, đi theo vòng đời một nhân sự.
- **Phần B** là bộ hỏi đáp, mỗi câu có số `Q..` để tra nhanh.

Cách đọc: cột **Nói** là câu gợi ý, không cần đọc nguyên văn. Mỗi câu trả lời ở phần B có **câu đầu in đậm** là ý chính,
thường nói câu đó là đủ; phần sau dùng khi cô hỏi sâu hơn.

---

## Trang 0. Thẻ bỏ túi

**Địa chỉ:** `https://hrm.nhatnguyenhuynh.com` (dự phòng: máy local `http://localhost:3000`)
**Mật khẩu mọi tài khoản demo:** `password` · **Admin:** `/admin/login`, tài khoản `admin` (local: `Admin@123`; live: `ADMIN_SEED_PASSWORD` trong `api/.azure-shared-quiktech.env`)

| Tài khoản | Vai trò | Quản lý trực tiếp |
|---|---|---|
| `owner` | Chủ doanh nghiệp, Giám đốc, người duyệt lương | — |
| `hr` | Quản lý nhân sự, toàn công ty | owner |
| `accountant` | Kế toán lương, toàn công ty | owner |
| `branch-hn` | Quản lý chi nhánh Hà Nội (phạm vi địa điểm) | owner |
| `employee` | Nhân viên | hr |
| `staff-hn1` | Nhân viên chi nhánh Hà Nội | branch-hn |

**Thời gian và lộ trình**

| Phần | Nội dung | Phút | Lộ trình rút gọn (~12 phút) |
|---|---|---|---|
| A0 | Mở đầu | 1 | ✔ |
| A1 | Hai cổng đăng nhập | 1 | ✔ (nói nhanh) |
| A2 | Góc nhìn nhân viên | 2 | ✔ |
| A3 | Tiếp nhận nhân sự mới | 4 | bỏ |
| A4 | Phân quyền và phạm vi dữ liệu | 3 | chỉ bước so sánh `hr` / `branch-hn` |
| A5 | Chấm công và nghỉ phép | 3 | ✔ |
| A6 | Lương | 5 | ✔ |
| A7 | Nghỉ việc | 2 | bỏ |
| A8 | Báo cáo và Admin Console | 2 | chỉ báo cáo |
| A9 | Kết luận | 1 | ✔ |

**Checklist trước giờ báo cáo**

- [ ] Nếu đã tập trên live thì reset DB (`api/scripts/azure-reset-db.sh`); kỳ lương đã khoá không mở lại được.
- [ ] Kỳ lương **09/2026** đang ở trạng thái **Đã tính**, do `accountant` tính.
- [ ] `branch-hn` còn **3 đơn nghỉ** chờ duyệt.
- [ ] Còn yêu cầu cấp role **Quản lý nhân sự** cho `employee` (NV0003) đang chờ `owner` duyệt.
- [ ] Chấm công tháng 10/2026 còn ngày thiếu (để A6 bước cuối báo lỗi đúng như kịch bản).
- [ ] Đã nghĩ sẵn một **tên đăng nhập + email mới** cho A3 (ví dụ `nv.demo1` / `nv.demo1@hrm.local`), vì hai giá trị
      này không được trùng với lần trước.
- [ ] Đã chọn sẵn một **ngày làm việc tuần sau** chưa có đơn của `employee` cho A5.
- [ ] Mở sẵn 2 cửa sổ: thường và ẩn danh. Mở sẵn file báo cáo Word để dự phòng ảnh chụp màn hình.

**Nếu demo gặp sự cố:** live lỗi thì chuyển sang local, local cũng lỗi thì trình bày bằng ảnh chụp trong báo cáo
(chương 7). Câu để nói: *"Dạ phần này em xin trình bày bằng ảnh chụp màn hình, thao tác thật giống y như vậy ạ."*

**Con số cần thuộc**

| Nội dung | Giá trị |
|---|---|
| Phép năm | 12 ngày/năm, tương đương 1 ngày mỗi tháng làm việc; tháng vào làm và tháng nghỉ tính trọn tháng |
| Bảo hiểm phần nhân viên | BHXH 8%, BHYT 1,5%, BHTN 1% trên lương đóng bảo hiểm HR nhập |
| Trần BHXH/BHYT | 20 lần lương cơ sở (46,8 triệu đến 06/2026, 50,6 triệu từ 07/2026) |
| Không đóng bảo hiểm | Tháng không làm việc từ 14 ngày làm việc trở lên |
| Giảm trừ thuế 2026 | Bản thân 15,5 triệu, mỗi người phụ thuộc 6,2 triệu mỗi tháng |
| Biểu thuế 2026 | 5 bậc: 5%, 10%, 20%, 30%, 35% (mốc 10 / 30 / 60 / 100 triệu) |
| Biểu thuế 2020–2025 | 7 bậc 5%–35%, giảm trừ 11 triệu và 4,4 triệu |
| Hệ số tăng ca | 150% ngày thường, 200% Chủ nhật, 300% ngày lễ |
| Lịch làm việc | Thứ 2 đến thứ 7, trừ ngày lễ công ty |
| Phiên đăng nhập | Access token 15 phút, refresh token 30 ngày, link kích hoạt 24 giờ |
| Sai mật khẩu | Quá 5 lần trong 15 phút thì tạm chặn, không khoá vĩnh viễn |
| Quy mô | 8 vai trò hệ thống, 33 bảng, 8 file migration, hơn 600 test backend, E2E Playwright |

---

# Phần A. Kịch bản dẫn dắt

Câu chuyện xuyên suốt: *"Em sẽ đi theo vòng đời một nhân sự: vào công ty, được cấp quyền, đi làm và nghỉ phép,
nhận lương, rồi nghỉ việc."*

## A0. Mở đầu (1 phút)

| Nói |
|---|
| "Dạ em xin trình bày đề tài **Xây dựng hệ thống quản lý nhân sự cho doanh nghiệp**." |
| *(Nếu cô hỏi tổng quát "hệ thống vận hành thế nào", trả lời theo Q3a; "có những vai trò nào" theo Q3b.)* |
| "Vấn đề: doanh nghiệp vừa và nhỏ thường quản lý nhân sự, chấm công và lương bằng Excel. Dữ liệu rời rạc, ai cũng sửa được, tính lương dễ sai và khó kiểm soát." |
| "Hệ thống của em gom hồ sơ, tổ chức, phân quyền, chấm công, nghỉ phép, lương và báo cáo về một chỗ, mỗi người chỉ thấy và làm đúng phần việc của mình." |
| "Công nghệ: backend Spring Boot, frontend Next.js, cơ sở dữ liệu PostgreSQL, triển khai trên Azure. Bây giờ em xin demo trực tiếp ạ." |

## A1. Hai cổng đăng nhập (1 phút)

| Làm | Nói | Điểm nhấn |
|---|---|---|
| Mở 2 tab: `/login` và `/admin/login` | "Em chia hai cổng: một cho nhân sự công ty, một cho quản trị viên hệ thống." | Hai phiên tách nhau → Q3 |
| Chỉ vào form `/login` | "Chỉ nhân sự đã được cấp và kích hoạt tài khoản mới đăng nhập được, bằng tên đăng nhập, email hoặc mã nhân viên." | |

**Chuyển tiếp:** "Đầu tiên em đăng nhập bằng một nhân viên bình thường để cô thấy hệ thống từ góc nhìn của họ."

## A2. Góc nhìn nhân viên (2 phút) — tài khoản `employee`

| Làm | Nói | Điểm nhấn |
|---|---|---|
| Đăng nhập `employee`, chỉ menu | "Nhân viên thường chỉ có các chức năng của chính mình: hồ sơ, chấm công, đơn nghỉ phép, đơn nghỉ việc, phiếu lương." | Menu theo quyền → Q32 |
| **Hồ sơ** | "Nhân viên tự sửa được thông tin liên lạc và học vấn như số điện thoại, địa chỉ. Các thông tin như chức vụ hay lương thì chỉ HR sửa." | |
| **Chấm công** | "Nhân viên xem bảng công từng tháng của mình: ngày đi làm, nghỉ, thiếu chấm công." | Nguồn giờ chấm → Q18 |
| **Đơn nghỉ** | "Ở đây xem số dư phép năm và tạo đơn nghỉ phép năm, ốm, thai sản, không lương." | Phép năm → Q11 |
| **Phiếu lương** → mở một phiếu | "Nhân viên xem bảng lương cả năm, xuất Excel, in phiếu từng tháng, và xem **cách tính** của từng khoản." | Chỉ thấy từ khi kỳ đã duyệt → Q30 |

**Chuyển tiếp:** "Đó là khi nhân viên đã có tài khoản. Bây giờ em quay lại từ đầu: một người mới vào công ty thì HR làm gì."

## A3. Tiếp nhận nhân sự mới (4 phút) — `hr`, rồi cửa sổ ẩn danh

| Làm | Nói | Điểm nhấn |
|---|---|---|
| `hr` → **Danh sách nhân sự** → **Thêm nhân sự**. Nhập họ tên, ngày vào làm hôm nay, ngày sinh, email công việc mới, đơn vị **Phòng Vận hành**, địa điểm, vị trí, quản lý → **Tạo hồ sơ** | "Bước 1 là tạo **hồ sơ** cùng **phân công đầu tiên**: làm ở đâu, chức danh gì, ca nào, ai quản lý. Mã nhân viên do hệ thống tự sinh. Lúc này người đó chưa có tài khoản." | Mã NV → Q6; phân công → Q9, Q9b |
| Ở dòng vừa tạo → **Cấp tài khoản** → nhập tên đăng nhập → **Cấp tài khoản**. Sao chép link | "Bước 2 là cấp **tài khoản**. Hệ thống tự gán vai trò nền Nhân viên, phạm vi chỉ bản thân, và hiện link kích hoạt **một lần duy nhất**." | HR không biết mật khẩu → Q5 |
| Cửa sổ ẩn danh: mở link → đặt mật khẩu → đăng nhập | "Nhân viên **tự đặt mật khẩu**. Vào được rồi thì menu giống hệt nhân viên lúc nãy." | |
| *(Tuỳ chọn)* Hồ sơ vừa tạo đang **Thử việc**; mở menu "…" → **Xác nhận chính thức** | "Hồ sơ mới luôn bắt đầu ở trạng thái thử việc, hết thử việc HR xác nhận để thành chính thức." | → Q6a |

**Chuyển tiếp:** "Bước 3 là **cấp quyền**. Người này sẽ làm quản lý Phòng Vận hành, nên cần thêm quyền."

## A4. Phân quyền và phạm vi dữ liệu (3 phút)

| Làm | Nói | Điểm nhấn |
|---|---|---|
| `hr` → **Đề xuất role** → **Đề xuất cấp role**: chọn nhân sự vừa tạo, role **Quản lý**, phạm vi **Đơn vị tổ chức** → Phòng Vận hành, hiệu lực hôm nay, nhập lý do → gửi | "Role Quản lý thuộc loại HR được gán, nên có hiệu lực ngay." | Chính sách cấp role → Q35 |
| Đổi thử role sang **Kế toán lương** (không gửi) | "Cô để ý: ô phạm vi chỉ còn **Toàn công ty**, vì tính lương là việc chung cả công ty. Phạm vi được suy ra từ quyền của role, người gán không tự chọn được." | → Q37 |
| Cửa sổ ẩn danh: người mới **đăng xuất, đăng nhập lại** → mở **Danh sách nhân sự** | "Giờ người này thấy thêm chức năng quản lý, nhưng chỉ thấy người của Phòng Vận hành, không thấy lương." | Phải đăng nhập lại → Q36 |
| `owner` → **Đề xuất role** → duyệt yêu cầu cấp **Quản lý nhân sự** cho `employee` | "Role quan trọng như Quản lý nhân sự thì HR chỉ đề xuất, phải **chủ doanh nghiệp duyệt**." | |
| So sánh: `hr` và `branch-hn` cùng mở **Nhân viên** | "Cùng một màn hình, nhưng HR thấy toàn công ty, còn quản lý chi nhánh chỉ thấy người của chi nhánh Hà Nội. API kiểm tra quyền trên từng request, không chỉ ẩn nút." | SELF / ORG_UNIT / LOCATION / COMPANY → Q33, Q34 |
| *(Nếu còn giờ)* `owner` → **Tài khoản** → mở một tài khoản → phần ngoại lệ quyền | "Ngoài role còn có **ngoại lệ quyền**: thêm hoặc bớt một quyền cụ thể cho một người trong một thời gian, chỉ chủ doanh nghiệp tạo được." | → Q38 |

**Chuyển tiếp:** "Nhân viên đã có tài khoản và quyền. Tiếp theo là công việc hằng ngày: chấm công và xin nghỉ."

## A5. Chấm công và nghỉ phép (3 phút) — `employee`, `hr`

| Làm | Nói | Điểm nhấn |
|---|---|---|
| `employee` → **Đơn nghỉ**: chỉ số dư phép | "Phép năm là 12 ngày, chia theo số tháng làm việc." | → Q11 |
| Tạo đơn **phép năm** một ngày làm việc tuần sau → gửi | "Khi gửi, hệ thống tự xác định người duyệt là quản lý trực tiếp, ở đây là HR." | Tuyến duyệt → Q14 |
| `hr` → **Đơn nghỉ** → danh sách chờ duyệt → **Duyệt** | | |
| Quay lại `employee`: đơn đã duyệt, số dư giảm | "Đơn được duyệt tự ghi vào bảng công ngày đó là nghỉ có lương, nên lúc tính lương không phải nhập lại." | |
| Thử 3 lỗi: đơn chỉ gồm Chủ nhật; xin vượt số phép; xin trùng ngày đã có đơn | "Mỗi lỗi hệ thống báo bằng câu tiếng Việt rõ ràng: ngày không có giờ làm, không đủ phép, ngày đó đã có đơn." | Gửi nhiều đơn để lách phép → Q13 |
| *(Tuỳ chọn)* `branch-hn` → **Đơn nghỉ**: có sẵn 3 đơn chờ | "Quản lý chi nhánh duyệt đơn của nhân viên chi nhánh mình." | |
| `hr` → **Chấm công**: chỉ một ngày **thiếu chấm công** | "Giờ vào ra lấy từ máy chấm công. Ngày làm việc không có dữ liệu bị đánh dấu thiếu chấm công, HR đối soát rồi nhập giờ thực tế hoặc ghi vắng không phép." | → Q18, Q19 |

**Chuyển tiếp:** "Chấm công và đơn nghỉ là đầu vào của lương. Đây là phần có nhiều quy tắc nghiệp vụ nhất."

## A6. Lương: tính, duyệt, trả, khoá (5 phút)

> ⚠️ Bước 3 **không hoàn tác được** trên live. Chỉ làm một lần khi báo cáo thật.

| Làm | Nói | Điểm nhấn |
|---|---|---|
| `owner` → **Lương** → kỳ **09/2026** (Đã tính) → mở một phiếu | "Phiếu gồm lương theo ngày công, phụ cấp chức vụ và thâm niên, tăng ca, trừ BHXH, BHYT, BHTN, thuế TNCN, ra thực nhận." | Công thức → Q21 |
| `accountant` thử **Duyệt** kỳ này → bị chặn | "**Nguyên tắc bốn mắt**: người tính lương không được tự duyệt." | → Q25 |
| `owner`: **Duyệt** → **Xuất bảng chi lương** → **Xác nhận đã trả** (nhập mã giao dịch) → **Khóa kỳ** → **Xuất Excel** | "Duyệt xong thì phiếu lương bị chốt. Kế toán tải bảng chi lương lên internet banking, ngân hàng chuyển xong thì xác nhận đã trả kèm **mã giao dịch** để đối chiếu, rồi khoá kỳ." | Không tự chuyển tiền → Q28 |
| `hr` → **Chấm công**, sửa một ngày tháng 9 → bị chặn | "Kỳ lương đã chốt thì dữ liệu công của kỳ đó không sửa được nữa." | → Q27 |
| `accountant` → **Tạo kỳ lương** 10/2026 → **Tính lương** → bị từ chối | "Hệ thống nói rõ nhân viên nào, ngày nào còn thiếu chấm công. **Không bao giờ tính lương trên dữ liệu dở dang.**" | → Q26 |

**Chuyển tiếp:** "Cuối cùng của vòng đời là khi nhân viên nghỉ việc."

## A7. Nghỉ việc (2 phút) — `staff-hn1`, `branch-hn`, `hr`

| Làm | Nói | Điểm nhấn |
|---|---|---|
| `staff-hn1` → **Đơn nghỉ việc** → ngày làm việc cuối khoảng 2 tuần sau → gửi | "Nhân viên tự nộp đơn nghỉ việc, mỗi người chỉ có một đơn đang mở." | Tách khỏi đơn nghỉ phép → Q16 |
| `branch-hn` duyệt (có thể đổi ngày cuối) | "Quản lý có thể đổi ngày làm việc cuối, ví dụ để đủ thời gian báo trước." | |
| `hr` → hồ sơ `staff-hn1`: "đã lên lịch nghỉ" | "Nhân viên vẫn làm tới ngày cuối. Qua ngày đó, hệ thống tự kết thúc hợp đồng: khoá tài khoản, thu hồi vai trò, đóng phân công, huỷ các đơn nghỉ chưa duyệt sau ngày cuối, và chuyển các đơn người này đang phải duyệt sang người khác." | → Q15, Q47 |

**Chuyển tiếp:** "Toàn bộ dữ liệu đó được tổng hợp thành báo cáo."

## A8. Báo cáo và Admin Console (2 phút)

| Làm | Nói | Điểm nhấn |
|---|---|---|
| `hr` → **Báo cáo**: Cơ cấu nhân sự, Biến động, Tình hình tháng, Lương | "Cơ cấu theo trình độ, thâm niên; biến động vào/nghỉ và tỉ lệ nghỉ việc; tình hình từng tháng; quỹ lương." | Báo cáo lương chỉ tổng hợp → Q41 |
| Mở cùng báo cáo bằng `branch-hn` | "Số liệu tự giới hạn trong chi nhánh Hà Nội, cùng một cơ chế phạm vi." | |
| `/login`: nhập sai 6 lần với tên **không tồn tại** (vd `demo-sai`) → bị tạm chặn | "Chống dò mật khẩu: sai quá 5 lần trong 15 phút thì tạm chặn." | Không thử bằng tài khoản demo → Q40 |
| `/admin/login` → **Rate limit**, **Traffic** | "Quản trị viên hệ thống theo dõi lượt bị chặn và lưu lượng từng API. Admin chỉ lo truy cập và hệ thống, không làm nghiệp vụ nhân sự." | → Q39 |

## A9. Kết luận (1 phút)

| Nói |
|---|
| "Tóm lại, hệ thống đã phủ trọn vòng đời nhân sự: tiếp nhận, phân quyền, chấm công, nghỉ phép, lương và nghỉ việc." |
| "Ba điểm em chú trọng: **phân quyền theo phạm vi dữ liệu**, **quy trình duyệt có kiểm soát** như bốn mắt và khoá kỳ lương, và **dữ liệu nhất quán**, đơn nghỉ tự vào chấm công, chấm công tự vào lương." |
| "Hướng phát triển: kết nối máy chấm công thật, phép năm theo thâm niên, phần bảo hiểm doanh nghiệp đóng, nhật ký thay đổi dữ liệu." (→ Q51) |
| "Em xin cảm ơn cô, em sẵn sàng trả lời câu hỏi ạ." |

---

# Phần B. Hỏi đáp

**Mục lục nhanh**

| Nhóm | Câu |
|---|---|
| B1. Tổng quan, quy trình một tháng, các vai trò, căn cứ pháp lý | Q1–Q3d |
| B2. Hồ sơ, thử việc, hợp đồng, phân công, tổ chức | Q4–Q10a |
| B3. Nghỉ phép, chấm công, đi muộn, ngày lễ, ca | Q11–Q20b |
| B4. Lương, bảo hiểm, thuế | Q21–Q31a |
| B5. Phân quyền và bảo mật | Q32–Q41 |
| B5a. Báo cáo | Q41a–Q41b |
| B6. Kiến trúc và công nghệ | Q42–Q46 |
| B7. Tình huống biên | Q47–Q50 (+ Q9d, Q15) |
| B8. Giới hạn và hướng phát triển | Q51 |

## B1. Tổng quan

**Q1. Hệ thống dành cho ai, giải quyết vấn đề gì?**
**Dành cho một doanh nghiệp vừa và nhỏ, thay cho việc quản lý nhân sự, chấm công, lương bằng Excel.** Người dùng
gồm nhân viên, quản lý, HR, kế toán lương, chủ doanh nghiệp và quản trị viên hệ thống. Mỗi người chỉ thấy và làm đúng
phần việc của mình, và mọi bước quan trọng đều có người duyệt.

**Q2. Sao chỉ phục vụ một công ty, không làm nhiều công ty (multi-tenant)?**
**Đây là ứng dụng nội bộ của một doanh nghiệp, giống như doanh nghiệp tự cài cho mình.** Làm nhiều công ty cần tách
dữ liệu theo từng công ty ở mọi bảng, vượt phạm vi đề tài. Em ghi vào hướng phát triển.

**Q3. Sao đăng nhập được cả cổng nhân sự và cổng admin cùng lúc?**
**Hai cổng dùng hai cookie khác nhau (`hrm_access_token` và `hrm_admin_access_token`), nên hai phiên độc lập.** Em
thiết kế vậy để lúc vận hành và lúc demo không phải đăng xuất, đăng nhập lại liên tục. Hai phiên không dùng lẫn được:
tài khoản nhân sự không vào được cổng admin và ngược lại, vì API kiểm tra cổng lúc đăng nhập.

**Q3a. Một tháng vận hành hệ thống diễn ra thế nào?**
**Dạ theo thứ tự: HR chuẩn bị dữ liệu → nhân viên đi làm, xin nghỉ → quản lý duyệt → HR đối soát công → kế toán tính
lương → người duyệt lương duyệt, trả, khoá kỳ → nhân viên xem phiếu.**
1. Đầu tháng hệ thống tự tạo bảng công cho tháng. HR cập nhật nhân sự mới, mức lương, người phụ thuộc nếu có thay đổi.
2. Trong tháng: giờ vào/ra từ máy chấm công; nhân viên gửi đơn nghỉ; quản lý trực tiếp duyệt đơn và tăng ca.
3. Cuối tháng: HR xử lý các ngày thiếu chấm công. Kế toán tạo kỳ lương, nhập thưởng/khấu trừ, bấm tính.
4. Người duyệt lương kiểm tra rồi duyệt, xuất bảng chi lương cho ngân hàng, xác nhận đã trả, khoá kỳ.
5. Nhân viên xem và in phiếu lương; lãnh đạo xem báo cáo.

**Q3b. Các vai trò khác nhau thế nào?**

| Vai trò | Làm gì |
|---|---|
| Nhân viên | Xem hồ sơ, chấm công, phiếu lương của mình; gửi đơn nghỉ phép, nghỉ việc |
| Quản lý | Xem nhân sự, chấm công, đơn nghỉ của đơn vị hoặc chi nhánh được giao; không xem lương |
| Quản lý nhân sự (HR) | Hồ sơ, phân công, tài khoản, chấm công, dữ liệu lương đầu vào, đề xuất cấp role |
| Kế toán lương | Tạo kỳ, nhập thưởng/khấu trừ, tính lương; **không duyệt** |
| Người duyệt lương | Duyệt, xác nhận đã trả, khoá kỳ; **không tính** |
| Giám đốc | Điều hành, người duyệt dự phòng khi nhân viên không có quản lý trực tiếp |
| Chủ doanh nghiệp | Cao nhất trong công ty: duyệt cấp role quan trọng, ngoại lệ quyền, cấu hình công ty |
| Quản trị viên hệ thống (admin) | Ngoài nghiệp vụ công ty: khởi tạo chủ doanh nghiệp, quản lý truy cập, theo dõi hệ thống |

Một người có thể giữ nhiều vai trò, ví dụ tài khoản `owner` trong demo vừa là chủ doanh nghiệp, vừa là giám đốc và người
duyệt lương.

**Q3c. Nghiệp vụ dựa trên căn cứ nào?**
**Dạ dựa trên Bộ luật Lao động 2019 (phép năm Điều 113, tăng ca, ngày lễ), Luật Thuế TNCN (biểu thuế, giảm trừ gia
cảnh; bản 2026 theo Luật 109/2025/QH15) và quy định BHXH (tỷ lệ 8% / 1,5% / 1%, trần đóng, quy tắc 14 ngày).** Các mức
này lưu kèm ngày hiệu lực, nên luật đổi thì thêm mức mới (→ Q24).

**Q3d. So với làm bằng Excel, hệ thống hơn ở điểm nào?**
**Dạ ba điểm: dữ liệu liền mạch, có kiểm soát, và không tính trên dữ liệu thiếu.** Đơn nghỉ được duyệt tự vào bảng
công, bảng công tự vào lương, không nhập lại. Mỗi người chỉ thấy phần được giao, việc quan trọng phải có người khác
duyệt (bốn mắt, chủ doanh nghiệp duyệt role). Kỳ đã chốt thì không ai sửa ngược được, và hệ thống ghi lại ai làm, lúc
nào.

## B2. Hồ sơ, phân công, tổ chức

**Q4. Sao hồ sơ, tài khoản và quyền lại tách thành ba bước?**
**Vì không phải nhân sự nào cũng cần đăng nhập, và có tài khoản không có nghĩa là có quyền.** Hồ sơ là dữ liệu nhân
sự. Tài khoản là cách đăng nhập. Quyền là được làm gì. Tách ra thì mỗi bước có người chịu trách nhiệm riêng và kiểm
soát riêng, ví dụ role quan trọng phải chủ doanh nghiệp duyệt.

**Q5. HR có biết mật khẩu của nhân viên không?**
**Không. Không ai đặt mật khẩu hộ người khác.** Khi cấp tài khoản, hệ thống tạo một link kích hoạt chỉ dùng một lần,
hạn 24 giờ; nhân viên mở link và tự đặt mật khẩu. Mật khẩu được lưu dạng băm BCrypt, kể cả quản trị viên cũng không
xem được. Quên mật khẩu thì HR bấm đặt lại, tài khoản về chờ kích hoạt và nhân viên nhận link mới. Hiện hệ thống
hiện link để HR chuyển cho nhân viên, chưa tự gửi email.

**Q6. Mã nhân viên sinh thế nào?**
**Tự động theo dãy `NV0001`, `NV0002`…, lấy số lớn nhất cộng một.** Mã không đổi khi điều chuyển, và hồ sơ đã xoá mềm
vẫn giữ mã nên mã không bao giờ bị dùng lại.

**Q6a. Thử việc xử lý thế nào?**
**Dạ hồ sơ mới luôn ở trạng thái Thử việc; hết thử việc HR bấm "Xác nhận chính thức" trong hồ sơ.** Trong thời gian
thử việc nhân viên vẫn chấm công, xin nghỉ, nhận lương bình thường. Lương thử việc là mức lương HR nhập cho giai đoạn
đó; khi chính thức thì HR nhập mức lương mới có ngày hiệu lực (→ Q24a). Hệ thống chưa tự kiểm tra quy định lương thử
việc tối thiểu 85%.

**Q6b. Hợp đồng lao động có được quản lý không?**
**Dạ hiện chỉ lưu hình thức làm việc (toàn thời gian, bán thời gian, thời vụ) trong phân công, chưa quản lý văn bản
hợp đồng** như số hợp đồng, ngày hết hạn, gia hạn, phụ lục. Đây là hướng phát triển: thêm danh sách hợp đồng và nhắc
HR khi hợp đồng sắp hết hạn.

**Q7. Hình thức làm việc (toàn thời gian / bán thời gian / thời vụ) dùng để làm gì?**
**Hiện là thông tin phân loại, lưu trong phân công (vì có thể đổi theo thời gian, ví dụ thời vụ lên chính thức).
Nó dùng để tra cứu và lọc. Nó không làm thay đổi cách tính lương hay phép.**
Lương tính theo số phút công thực tế trên ca được gán, nên người bán thời gian được gán ca ngắn hơn và tự nhận lương
tương ứng. Áp quy tắc riêng cho từng hình thức là hướng phát triển.

**Q8. Đơn vị tổ chức và địa điểm làm việc khác nhau thế nào?**
**Đơn vị là phòng ban (người đó thuộc bộ phận nào), địa điểm là nơi làm việc (trụ sở, chi nhánh, kho).** Hai thứ độc
lập: một người phòng Kế toán vẫn có thể ngồi ở chi nhánh Hà Nội. Vì vậy quyền có thể giới hạn theo đơn vị
(`ORG_UNIT`) hoặc theo địa điểm (`LOCATION`), như quản lý chi nhánh ở phần demo.

**Q8a. Người có chức danh "Trưởng phòng" có tự được quyền quản lý không?**
**Dạ không. Chức danh chỉ mô tả công việc, quyền phải được cấp riêng.** Có hai thứ tách nhau:
- **Quản lý trực tiếp** (ghi trong phân công của nhân viên): là người **duyệt đơn** nghỉ, tăng ca, nghỉ việc của nhân
  viên đó.
- **Role Quản lý** (cấp qua đề xuất role): cho phép **xem dữ liệu** nhân sự, chấm công của cả đơn vị hoặc chi nhánh.

Tách như vậy để đổi chức danh không vô tình mở thêm quyền, và quyền luôn có người cấp, có lý do, có thời hạn.

**Q9. Phân công là gì? Sao không để đơn vị, chức danh ngay trong hồ sơ?**
**Hồ sơ trả lời "người này là ai"; phân công trả lời "người này làm ở đâu, làm gì, theo ca nào, ai quản lý, từ ngày nào
đến ngày nào".** Một phân công gồm đơn vị, địa điểm, chức danh, ca làm, quản lý trực tiếp, hình thức làm việc và
khoảng hiệu lực. Tên, ngày sinh hầu như không đổi, còn vị trí công tác thì đổi theo thời gian, nên em tách ra bảng
riêng để giữ được lịch sử (→ Q9c).

**Q9a. Phân công dùng vào những việc gì?**
**Gần như mọi nghiệp vụ đều đọc phân công đang hiệu lực:**
- **Phân quyền:** người đó thuộc đơn vị hay địa điểm nào là theo phân công, nên quản lý chi nhánh mới thấy đúng người
  của chi nhánh mình (→ Q34).
- **Duyệt đơn:** quản lý trực tiếp trong phân công là người duyệt đơn nghỉ, tăng ca, nghỉ việc (→ Q14).
- **Chấm công:** ca trong phân công quyết định giờ vào ra và số phút công chuẩn mỗi ngày.
- **Lương:** chức danh quyết định phụ cấp chức vụ, ca quyết định đơn giá theo phút; phiếu lương chụp lại đơn vị, địa
  điểm lúc tính.
- **Báo cáo:** lọc và gom nhóm theo đơn vị, địa điểm.

**Q9b. Sao tạo hồ sơ nhân sự phải tạo phân công luôn?**
**Vì nhân viên không có phân công thì hệ thống "không biết họ ở đâu": không nằm trong phạm vi quản lý nào, không có
người duyệt, không có ca để chấm công và tính lương.** Nên hồ sơ và phân công đầu tiên được tạo trong **cùng một giao
dịch**: lỗi ở một phần thì cả hai đều không được lưu, không bao giờ có hồ sơ "mồ côi". Thêm một lý do về quyền: HR chỉ
quản lý một đơn vị thì chỉ được tạo nhân viên vào đơn vị của mình. Hệ thống kiểm tra điều này bằng chính đơn vị, địa
điểm trong phân công.

**Q9c. Điều chuyển nhân viên thì có mất lịch sử không?**
**Không. Mỗi lần điều chuyển, hệ thống đóng phân công cũ vào ngày trước ngày hiệu lực và tạo phân công mới, không ghi
đè bản cũ.** Nhờ vậy tính lại lương tháng cũ vẫn dùng đúng đơn vị, chức danh, ca làm của thời điểm đó. Khi điều chuyển,
kỳ lương đã tính nhưng chưa duyệt bị đưa về nháp để tính lại, kỳ đã duyệt thì không cho điều chuyển lùi ngày vào đó,
và những ngày công chưa có dữ liệu được xếp theo ca mới.

**Q9d. Đơn đang chờ duyệt mà nhân viên đổi quản lý trực tiếp thì ai duyệt?**
**Dạ người duyệt được chốt lúc gửi đơn, nên quản lý cũ vẫn duyệt đơn đó; đơn gửi sau mới đến quản lý mới.** Quản lý
cũ vẫn đang làm trong công ty nên vẫn duyệt được. Nếu muốn quản lý mới duyệt, nhân viên rút đơn rồi gửi lại. Đơn chỉ
tự chuyển người duyệt khi người duyệt nghỉ việc hoặc bị khoá tài khoản (→ Q15).

**Q10. Xoá được hồ sơ nhân viên không?**
**Chỉ xoá mềm được hồ sơ tạo nhầm, chưa phát sinh dữ liệu.** Hồ sơ đã có tài khoản, lương, đơn nghỉ hay chấm công thì
phải đi luồng kết thúc làm việc, để giữ lịch sử cho kế toán và báo cáo.

**Q10a. Nhân viên tự sửa được những gì?**
**Dạ chỉ thông tin liên lạc và học vấn của mình, như số điện thoại, địa chỉ, trình độ, chuyên ngành.** Họ tên, ngày
sinh, CCCD, tài khoản ngân hàng, chức vụ, lương thì do HR cập nhật, vì đó là dữ liệu pháp lý và dùng để trả lương;
nhân viên tự sửa thì dễ sai lệch hoặc gian lận.

## B3. Nghỉ phép và chấm công

**Q11. Phép năm là gì, tính thế nào?**
**Là số ngày nhân viên được nghỉ mà công ty vẫn trả lương: 12 ngày một năm, tức 1 ngày cho mỗi tháng làm việc.**
Người vào làm hoặc nghỉ việc giữa năm được chia theo số tháng, tháng vào và tháng nghỉ tính trọn tháng (Bộ luật Lao
động 2019, Điều 113). Muốn nghỉ phép phải gửi đơn và được duyệt. Số dư không lưu sẵn mà được tính lại mỗi lần từ ngày
vào làm và các đơn đã duyệt, nên không bị lệch.

**Q12. Sao không cộng phép theo thâm niên, không chuyển phép dư sang năm sau?**
**Em chủ động đơn giản hoá để tập trung vào luồng chính.** Luật có cộng 1 ngày cho mỗi 5 năm (Điều 114), còn chuyển phép
dư tuỳ quy chế từng công ty. Hai việc này đã ghi vào hướng phát triển.

**Q13. Nhân viên gửi nhiều đơn cùng lúc để vượt số phép được không?**
**Không. Khi kiểm tra số dư, các đơn đang chờ duyệt cũng bị tính như đã dùng.** Nên tổng các đơn không thể vượt số
phép, và lúc duyệt hệ thống kiểm tra lại một lần nữa.

**Q13a. Đơn nghỉ có những trạng thái nào? Nhân viên rút đơn được không?**
**Dạ Nháp → Chờ duyệt → Đã duyệt hoặc Từ chối; nhân viên rút được khi đơn còn Nháp hoặc Chờ duyệt (thành Đã huỷ).**
Đơn đã duyệt hay đã từ chối thì không đổi được nữa; muốn nghỉ khác đi thì gửi đơn mới. Đơn bị từ chối hoặc huỷ không
trừ phép và không vào bảng công.

**Q14. Ai duyệt đơn nghỉ?**
**Quản lý trực tiếp; không có thì Giám đốc; không có nữa thì Chủ doanh nghiệp.** Hệ thống bỏ qua người đã nghỉ việc
hoặc tài khoản bị khoá, và không ai tự duyệt đơn của chính mình. Riêng Giám đốc và Chủ doanh nghiệp thì đơn của họ
được ghi nhận luôn, vì không còn ai ở trên.

**Q15. Quản lý nghỉ việc thì đơn đang chờ họ duyệt đi đâu?**
**Tự chuyển sang người duyệt mới theo tuyến ở Q14.** Khi người duyệt kết thúc làm việc hoặc tài khoản bị khoá, các đơn
nghỉ và đơn nghỉ việc đang chờ họ được chuyển sang người kế tiếp, để đơn không nằm chờ mãi.

**Q16. Sao tách đơn nghỉ phép và đơn nghỉ việc thành hai mục?**
**Vì bản chất khác nhau. Nghỉ phép là tạm vắng rồi quay lại; nghỉ việc là chấm dứt quan hệ lao động.** Đơn nghỉ phép
trừ số dư phép và ghi vào chấm công, lương. Đơn nghỉ việc kéo theo khoá tài khoản, thu hồi quyền, đóng phân công,
chốt lương tới ngày cuối, và mỗi người chỉ có một đơn đang mở. Gom chung thì form và quy tắc rối cho người dùng.

**Q17. Nghỉ ốm, thai sản có được trả lương không?**
**Công ty không trả. Những ngày đó do bảo hiểm xã hội chi trả theo luật, và không trừ phép năm.** Hệ thống tự suy ra
cách trả lương từ loại nghỉ: phép năm công ty trả, ốm và thai sản do bảo hiểm trả, không lương và loại khác không
trả. Nhân viên không tự chọn được, để tránh xin nghỉ "khác" mà vẫn đòi đủ lương.

**Q17a. Nghỉ nửa ngày được không?**
**Dạ được. Khi tạo đơn chọn "Buổi sáng", "Buổi chiều" hoặc tự chọn giờ; nửa còn lại đi làm thì ngày đó vẫn đủ công.** Phép năm chỉ
trừ nửa ngày. Giới hạn: mỗi ngày chỉ một đơn nghỉ, nên chưa ghép được sáng nghỉ phép năm, chiều nghỉ ốm.

**Q18. Giờ vào/ra lấy từ đâu? Sao nhân viên không tự bấm chấm công trên web?**
**Mặc định lấy từ máy chấm công của công ty, gửi vào hệ thống qua API; HR cũng nhập hoặc sửa được.** Không cho bấm trên
web mặc định để tránh chấm công hộ hoặc chấm ở nhà. Nếu công ty muốn, Chủ doanh nghiệp bật **chấm công trên web**,
khi đó nhân viên bấm Vào ca / Ra ca và hệ thống lấy **giờ máy chủ**, không tin giờ trên máy người dùng. Kết nối trực
tiếp với máy chấm công vật lý chưa làm.

**Q19. "Thiếu chấm công" là gì, xử lý ra sao?**
**Là ngày làm việc mà chưa có giờ vào/ra cũng chưa có đơn nghỉ.** Hằng đêm hệ thống tạo sẵn bảng công cho tháng hiện
tại; ngày nào không có dữ liệu thì đánh dấu thiếu. HR đối soát: nhập giờ thực tế, hoặc ghi vắng không phép. Còn ngày
thiếu thì kỳ lương không tính được (→ Q26).

**Q19a. Đi muộn, về sớm có bị trừ lương không?**
**Dạ không phạt riêng, chỉ trả đúng số phút làm trong ca.** Ví dụ ca 08:00–17:00, vào 08:30 thì mất 30 phút công của
ngày đó. Mỗi ca có thời gian ân hạn (ví dụ 15 phút): đến muộn trong khoảng đó không bị tính là đi muộn. Số phút đi
muộn, về sớm hiện trên bảng công để quản lý theo dõi; nếu công ty có quy chế phạt thì kế toán nhập khoản khấu trừ.

**Q19b. Quên chấm công hoặc đi công tác thì sao?**
**Dạ HR nhập giờ vào/ra thực tế cho ngày đó kèm ghi chú lý do, ví dụ "quên chấm công, trưởng phòng xác nhận".** Hệ
thống tự tính lại công và lưu ai sửa. Chỉ sửa được trước khi kỳ lương tháng đó được duyệt.

**Q20. Làm Chủ nhật, ngày lễ thì có được trả không?**
**Có, nhưng chỉ qua duyệt tăng ca.** Chấm công ngày đó không tự thành công thường. Quản lý duyệt số phút, hệ thống tự
đặt hệ số: 150% ngày thường, 200% Chủ nhật, 300% ngày lễ. Người duyệt không tự chọn hệ số.

**Q20a. Ngày lễ ai khai báo? Ngày lễ có được trả lương không?**
**Dạ HR khai báo ngày lễ của công ty; lịch lễ, Tết 2025–2026 đã nạp sẵn. Ngày lễ vẫn hưởng nguyên lương** vì không
tính vào số ngày công chuẩn của tháng. Đi làm ngày lễ thì được trả qua tăng ca hệ số 300%.

**Q20b. Ca làm việc là gì? Có ca đêm không?**
**Dạ ca quy định giờ vào, giờ ra, giờ nghỉ giữa ca, số phút công chuẩn và thời gian ân hạn đi muộn; mỗi nhân viên
được gán một ca trong phân công.** Có ca qua đêm, tính theo ngày bắt đầu ca. Chưa có phụ cấp làm đêm và chưa có lịch
xoay ca theo từng ngày.

## B4. Lương, bảo hiểm, thuế

**Q21. Lương tính thế nào?**
**Thực nhận = tổng thu nhập − bảo hiểm phần nhân viên − thuế TNCN − khấu trừ khác.** Tổng thu nhập gồm lương cơ bản
theo phút công được trả, phụ cấp chức vụ và thâm niên, tiền tăng ca đã duyệt, thưởng và phụ cấp khác kế toán nhập.
Lương một ngày = lương tháng chia số ngày làm việc chuẩn của tháng; ngày lễ không tính vào ngày chuẩn nên vẫn được
hưởng nguyên lương.

**Q21a. Ví dụ: nghỉ không lương 1 ngày thì bị trừ bao nhiêu?**
**Dạ trừ đúng một ngày công: lương tháng ÷ số ngày làm việc chuẩn của tháng.** Ví dụ lương 15 triệu, tháng có 26 ngày
làm việc chuẩn (thứ 2–thứ 7 trừ ngày lễ) thì một ngày khoảng 577 nghìn. Phụ cấp chức vụ và thâm niên cũng bị trừ theo
tỷ lệ đó. Nghỉ phép năm thì không bị trừ.

**Q21b. Phụ cấp chức vụ và phụ cấp thâm niên tính thế nào?**
**Dạ phụ cấp chức vụ là một mức tiền theo chức danh; phụ cấp thâm niên là % lương cơ bản theo số năm làm việc.** HR
đặt chính sách chung cho cả công ty, ví dụ đủ 3 năm được 3%. Cả hai chia theo số ngày công thực tế như lương cơ bản.

**Q22. Bảo hiểm tính trên gì?**
**Trên mức lương đóng bảo hiểm HR nhập theo hợp đồng, không phải tổng thu nhập.** Tỷ lệ phần nhân viên: BHXH 8%, BHYT
1,5%, BHTN 1%, có trần theo luật. Tháng nghỉ từ 14 ngày làm việc trở lên (không lương, vắng không phép, vào hoặc nghỉ
giữa tháng) thì không trừ bảo hiểm tháng đó.

**Q22a. Người phụ thuộc là gì? Ai khai báo?**
**Dạ là người nhân viên nuôi dưỡng (con nhỏ, cha mẹ…) được giảm trừ thuế, năm 2026 là 6,2 triệu mỗi người mỗi tháng.**
HR nhập theo giấy tờ nhân viên nộp, có ngày bắt đầu và kết thúc giảm trừ. Hệ thống đếm số người còn hiệu lực vào ngày
trả lương.

**Q23. Thuế TNCN tính thế nào?**
**Thu nhập tính thuế = tổng thu nhập − bảo hiểm − giảm trừ bản thân − giảm trừ người phụ thuộc, rồi áp biểu lũy tiến.**
Năm 2026 giảm trừ 15,5 triệu cho bản thân và 6,2 triệu mỗi người phụ thuộc, biểu 5 bậc. Từ 2020 đến 2025 dùng mức
cũ. Quy tắc thuế, bảo hiểm lưu trong database kèm ngày hiệu lực, hệ thống chọn đúng quy tắc theo ngày trả lương.

**Q24. Luật thay đổi thì sao?**
**Thêm một bộ quy tắc mới có ngày hiệu lực, không sửa code tính lương.** Hiện đã nạp quy tắc từ 2020 tới hết 2026.
Tính kỳ ngoài khoảng đó thì hệ thống dừng và báo thiếu quy tắc, chứ không tự đoán.

**Q24a. Tăng lương giữa tháng thì tính thế nào?**
**Dạ mỗi mức lương có ngày hiệu lực, lương được tính theo từng ngày, nên tháng đó tự chia hai phần:** những ngày trước
ngày hiệu lực tính theo mức cũ, từ ngày hiệu lực tính theo mức mới. Mức cũ vẫn lưu trong lịch sử lương.

**Q25. Nguyên tắc bốn mắt là gì?**
**Người tính lương và người duyệt lương phải là hai người khác nhau.** Kế toán lương tính nhưng không duyệt; người duyệt
lương duyệt nhưng không tính. Kể cả một người có cả hai quyền, hệ thống vẫn chặn duyệt kỳ do chính mình tính. Mục
đích là chống sai sót và gian lận, giống quy trình kế toán thực tế.

**Q26. Sao thiếu chấm công thì không cho tính lương?**
**Để không bao giờ trả lương trên dữ liệu dở dang.** Thay vì đoán ngày thiếu là đi làm hay nghỉ, hệ thống dừng và báo rõ
nhân viên nào, ngày nào, thiếu gì (chấm công, lương cơ bản, hồ sơ bảo hiểm…) để HR bổ sung.

**Q27. Sửa dữ liệu sau khi đã tính lương thì sao?**
**Kỳ mới tính (chưa duyệt): sửa đầu vào thì kỳ quay về nháp và phải tính lại. Kỳ đã duyệt trở đi: mọi chỉnh sửa ảnh
hưởng kỳ đó đều bị chặn.** Nếu duyệt nhầm mà chưa trả, người duyệt bấm **Hủy duyệt** để kỳ về nháp và tính lại.

**Q27a. Nhân viên nghỉ việc giữa tháng thì lương tháng cuối tính thế nào?**
**Dạ chỉ tính tới ngày làm việc cuối.** Nếu tháng đó không làm việc từ 14 ngày làm việc trở lên thì không trừ bảo
hiểm. Giới hạn: hệ thống chưa tự trả tiền những ngày phép năm chưa nghỉ khi nghỉ việc (luật yêu cầu trả); kế toán nhập
khoản này bằng tay như một khoản cộng.

**Q28. Sao hệ thống không tự chuyển tiền lương?**
**Chuyển tiền tự động cần hợp đồng và API riêng với ngân hàng, vượt phạm vi đề tài.** Thay vào đó, sau khi duyệt, kế toán
xuất **bảng chi lương** (số tài khoản, số tiền, nội dung chuyển khoản) để tải lên internet banking doanh nghiệp. Ngân
hàng chuyển xong, người duyệt bấm xác nhận đã trả và nhập **mã giao dịch** của ngân hàng để đối chiếu sau này.

**Q29. Kỳ đã khoá có mở lại được không? Nếu phát hiện sai thì làm sao?**
**Không mở lại được. Phiếu lương đã duyệt là bản chụp cố định, lưu cả quy tắc thuế đã dùng.** Lương đã trả thì sửa ngược
sẽ lệch với số tiền ngân hàng đã chuyển. Sai sót xử lý ở kỳ sau bằng khoản cộng hoặc khoản trừ nhập tay; tự động truy
thu, truy lĩnh chưa làm.

**Q30. Khi nào nhân viên thấy phiếu lương?**
**Từ khi kỳ được duyệt.** Lúc kế toán mới tính, số liệu có thể còn thay đổi nên nhân viên chưa thấy.

**Q30a. Ai xem được lương của ai?**
**Dạ nhân viên chỉ xem phiếu lương của mình. Quản lý đơn vị không xem được lương.** Lương từng người chỉ HR, kế toán
lương, người duyệt lương, giám đốc và chủ doanh nghiệp xem được. Báo cáo lương chỉ ra số tổng hợp theo khoảng, không
lộ lương từng người.

**Q31. Thưởng, hoa hồng, tạm ứng thì sao?**
**Kế toán nhập tay theo kỳ cho từng người: thưởng, phụ cấp chịu thuế, phụ cấp không chịu thuế, khấu trừ sau thuế.**
Hoa hồng tính tự động chưa làm.

**Q31a. Mỗi tháng có mấy kỳ lương? Ngày trả lương có ý nghĩa gì?**
**Dạ mỗi tháng một kỳ. Khi tạo kỳ, kế toán nhập ngày trả lương dự kiến.** Thuế TNCN và số người phụ thuộc tính theo
ngày trả lương, đúng nguyên tắc thuế tính theo thời điểm trả thu nhập. Nếu ngày trả thực tế khác tháng đã dự kiến,
hệ thống chặn để kế toán đối soát lại.

## B5. Phân quyền và bảo mật

**Q32. Role, permission và phạm vi khác nhau thế nào?**
**Permission là một hành động cụ thể (xem hồ sơ, tính lương). Role là nhóm permission cho một công việc. Phạm vi là trên
những ai.** Gán role cho người dùng luôn kèm phạm vi: `SELF` bản thân, `ORG_UNIT` một đơn vị, `LOCATION` một địa điểm,
`COMPANY` toàn công ty. Có 8 role hệ thống; Chủ doanh nghiệp tạo thêm được role tuỳ chỉnh.

**Q33. Ẩn nút trên giao diện là đủ rồi, sao còn kiểm tra ở API?**
**Ẩn nút chỉ để giao diện gọn. Bảo mật thật nằm ở API.** Người dùng có thể gọi thẳng API bằng công cụ khác, nên mọi
request đều được kiểm tra: có permission không, rồi đối tượng có nằm trong phạm vi không. Ví dụ quản lý chi nhánh gọi
API xem nhân viên chi nhánh khác sẽ bị từ chối.

**Q34. Kiểm tra phạm vi cụ thể làm thế nào?**
**Dựa trên phân công hiện tại của nhân viên được truy cập.** Ví dụ quyền phạm vi `LOCATION` = Hà Nội thì chỉ xem được
nhân viên có địa điểm làm việc là Hà Nội. Danh sách và báo cáo cũng lọc theo phạm vi ngay từ câu truy vấn.

**Q35. Có những cách cấp role nào?**
**Bốn chính sách:** `AUTO` hệ thống tự gán (Nhân viên, khi cấp tài khoản); `HR_ASSIGNABLE` HR gán là có hiệu lực ngay
(Quản lý); `OWNER_APPROVAL` HR đề xuất, chủ doanh nghiệp duyệt (Quản lý nhân sự, Kế toán lương, Người duyệt lương,
Giám đốc); `SYSTEM_ONLY` chỉ hệ thống cấp (Chủ doanh nghiệp, Quản trị viên hệ thống). Role càng nhạy cảm thì càng cần
người cấp cao duyệt.

**Q36. Sao quyền mới phải đăng nhập lại mới có hiệu lực?**
**Vì danh sách quyền nằm trong token đăng nhập (JWT), token đã phát thì không tự đổi.** Token chỉ sống 15 phút; lần làm
mới hoặc lần đăng nhập sau sẽ có quyền mới. Đổi lại, mỗi request không phải truy vấn lại toàn bộ quyền, nên nhanh hơn.

**Q37. Sao Kế toán lương chỉ chọn được phạm vi Toàn công ty?**
**Vì role đó chứa quyền tính lương, mà kỳ lương là việc chung của cả công ty.** Mỗi permission được đánh dấu có phải
việc toàn công ty không; role có quyền như vậy thì chỉ gán được phạm vi toàn công ty. Phạm vi được suy ra từ quyền, nên
người gán không chọn sai được.

**Q38. Ngoại lệ quyền là gì?**
**Là thêm hoặc bớt một quyền cụ thể cho một lần gán role, có thời hạn.** Ví dụ cho một quản lý xem thêm báo cáo trong một
tháng mà không phải tạo role mới. Chỉ Chủ doanh nghiệp tạo được; ngoại lệ có trạng thái lên lịch, đang hiệu lực, hết
hạn, bị thu hồi.

**Q38a. Phạm vi SELF chỉ có bản thân, vậy sao đề xuất role và ngoại lệ quyền vẫn cho chọn SELF? Thêm quyền thì đâu tương
tác được với ai?**
**Vì quyền không chỉ dùng để quản lý người khác, còn có quyền trên dữ liệu của chính mình. Và ngoại lệ quyền dùng để
bớt quyền nhiều không kém thêm quyền.**
- **Role Nhân viên vốn chính là role phạm vi SELF:** xem hồ sơ, chấm công, phiếu lương, gửi đơn của chính mình. Không có
  SELF thì không có tự phục vụ.
- **Ngoại lệ trên lần gán SELF, để bớt quyền:** ví dụ thu hồi quyền "Tự chấm công trên web" của một nhân viên đi công
  trình, bắt buộc người đó chấm bằng máy, trong khi người khác vẫn bấm trên web được.
- **Ngoại lệ trên lần gán SELF, để thêm quyền chỉ cho bản thân:** ví dụ cho một nhân viên xem dữ liệu nhạy cảm (CCCD,
  tài khoản ngân hàng) **của chính mình**, mặc định role Nhân viên không có quyền này. Ngoại lệ luôn dùng đúng phạm vi
  của lần gán, nên chắc chắn không lan sang người khác.
- **Role tuỳ chỉnh** chủ doanh nghiệp tạo cũng có thể là role cho bản thân.

Nếu cô hỏi tiếp *"vậy gán role Quản lý với phạm vi SELF thì sao?"*: **Dạ không được. Hệ thống chỉ cho chọn SELF khi
role có ít nhất một quyền trên dữ liệu của chính mình**, tức các quyền có mã dạng `*.self.*` như xem phiếu lương cá
nhân. Role Quản lý hay Quản lý nhân sự chỉ có quyền trên người khác, nên ô phạm vi không hiện "Bản thân", và gọi thẳng
API cũng bị từ chối. Ngược lại, role tuỳ chỉnh đang được gán SELF thì không bỏ được quyền tự phục vụ cuối cùng của nó.

**Q39. Admin hệ thống có xem, sửa được lương không?**
**Không. Admin quản lý truy cập và hệ thống, không làm nghiệp vụ nhân sự.** Admin khởi tạo Chủ doanh nghiệp đầu tiên,
quản lý tài khoản, role, giới hạn truy cập và theo dõi lưu lượng. Tính, duyệt lương là việc của kế toán và người duyệt.

**Q40. Sai mật khẩu nhiều lần thì sao? Sao không khoá hẳn tài khoản?**
**Sai quá 5 lần trong 15 phút thì tạm chặn đăng nhập, hết 15 phút thử lại được.** Không khoá vĩnh viễn vì như vậy kẻ xấu
chỉ cần cố tình nhập sai là khoá được tài khoản người khác. Ngoài ra mọi API có giới hạn số request theo IP và theo
người dùng; admin chỉnh được hạn mức trên giao diện.

**Q41. Token đăng nhập lưu ở đâu? Dữ liệu nhạy cảm bảo vệ thế nào?**
**Token nằm trong cookie `HttpOnly`, JavaScript trên trình duyệt không đọc được, nên script độc không lấy cắp được.**
Next.js giữ token và gắn vào request ở phía server. CCCD, tài khoản ngân hàng, mã số thuế cần quyền riêng, tách khỏi
quyền xem hồ sơ thường. Báo cáo lương chỉ trả số liệu tổng hợp theo khoảng, không lộ lương từng người; trên phiếu
lương số tài khoản chỉ hiện 4 số cuối.

## B5a. Báo cáo

**Q41a. Tỉ lệ nghỉ việc tính thế nào?**
**Dạ = số người nghỉ việc trong kỳ ÷ quân số bình quân, với quân số bình quân = (đầu kỳ + cuối kỳ) ÷ 2.** Báo cáo Biến
động có số theo từng tháng và danh sách từng người vào, nghỉ kèm lý do.

**Q41b. Báo cáo dùng để làm gì? Ai xem được?**
**Dạ để lãnh đạo nắm cơ cấu, biến động nhân sự và chi phí lương:** cơ cấu theo trình độ, thâm niên; vào/nghỉ và tỉ
lệ nghỉ việc; tình hình từng tháng (vào, nghỉ, nghỉ phép, vắng); phép năm còn lại; quỹ lương, bảo hiểm, thuế. Ai xem
cũng chỉ thấy số liệu trong phạm vi của mình; báo cáo lương chỉ người có quyền toàn công ty xem.

## B6. Kiến trúc và công nghệ (ít khả năng bị hỏi khi chỉ trình bày giao diện)

**Q42. Kiến trúc tổng thể thế nào?**
**Ba tầng: trình duyệt → Next.js (giao diện + BFF) → Spring Boot API → PostgreSQL.** Backend chia theo lớp
Controller → Service → Repository, và theo nghiệp vụ (nhân sự, chấm công, nghỉ phép, lương…). Kiểm tra quyền đặt ở
tầng Service, nên dù gọi từ đâu cũng bị kiểm tra.

**Q43. BFF là gì, sao cần?**
**BFF (Backend For Frontend) là lớp server của Next.js đứng giữa trình duyệt và API.** Nó giữ token trong cookie
`HttpOnly` và chỉ chuyển tiếp những đường dẫn đã cho phép. Trình duyệt không bao giờ cầm JWT, giảm rủi ro bị đánh
cắp token.

**Q44. Sao chọn Spring Boot, Next.js, PostgreSQL?**
**Spring Boot có sẵn Spring Security cho xác thực, phân quyền và JPA cho database, hợp với nghiệp vụ nhiều quy tắc.**
Next.js vừa làm giao diện React vừa có server để làm BFF. PostgreSQL hỗ trợ ràng buộc dữ liệu chặt (khoá ngoại, unique
có điều kiện, check) và giao dịch tin cậy, quan trọng với dữ liệu lương.

**Q45. Cơ sở dữ liệu quản lý thế nào?**
**33 bảng, schema tạo bằng Flyway migration (8 file theo nghiệp vụ), ứng dụng chỉ kiểm tra khớp chứ không tự sửa
schema.** Mỗi thay đổi schema là một file có phiên bản, chạy giống nhau ở mọi môi trường. Hai người thao tác cùng lúc
trên một đơn thì hệ thống khoá dòng dữ liệu trong giao dịch, nên không duyệt trùng.

**Q46. Kiểm thử thế nào? Triển khai ở đâu?**
**Hơn 600 test backend tự động (JUnit, Mockito, test tích hợp với PostgreSQL thật) và test E2E bằng Playwright cho các
luồng chính như đăng nhập, phép năm.** Bản live chạy trên Azure App Service, database Azure PostgreSQL.

## B7. Tình huống biên

**Q47. Đã duyệt đơn nghỉ việc rồi, còn tạo đơn nghỉ phép cho ngày sau ngày làm việc cuối được không?**
**Không. Mọi ngày của đơn nghỉ phải nằm từ ngày vào làm tới ngày làm việc cuối.** Hệ thống kiểm tra lúc tạo và kiểm tra
lại lúc duyệt. Khi ngày cuối được chốt, các đơn nháp hoặc đang chờ duyệt có ngày sau đó tự huỷ. Đơn nghỉ trước ngày
cuối vẫn hợp lệ, và phép năm được tính lại theo số tháng thực làm.

> Lưu ý riêng: đơn **đã duyệt** từ trước có ngày sau ngày cuối thì không tự huỷ, nhưng lương chỉ tính tới ngày cuối
> nên không phát sinh tiền. Chỉ nói thêm nếu cô hỏi đúng trường hợp này.

**Q48. Chủ doanh nghiệp nghỉ việc thì sao?**
**Hệ thống chặn, yêu cầu chuyển quyền chủ doanh nghiệp cho người khác trước.** Nếu không, công ty sẽ còn một "chủ" mà
không ai đăng nhập được.

**Q49. Nhân viên đã nghỉ việc còn đăng nhập được không?**
**Tới hết ngày làm việc cuối vẫn làm bình thường. Qua ngày đó tài khoản bị khoá, mọi phiên làm mới bị thu hồi.** Phiên
đang mở còn chạy tối đa 15 phút (tuổi thọ access token) rồi không làm mới được nữa.

**Q50. Đổi ngày lễ sau khi đã tính lương thì sao?**
**Ngày lễ đổi số ngày công chuẩn, nên kỳ đã tính mà chưa duyệt quay về nháp để tính lại; kỳ đã duyệt thì bị chặn.**
Cùng một nguyên tắc với Q27.

## B8. Giới hạn và hướng phát triển

**Q51. Hệ thống còn giới hạn gì? Hướng phát triển?**
**Em liệt kê thẳng những gì chưa làm:**
- Chưa kết nối trực tiếp máy chấm công vật lý (đã có API sẵn để máy gửi vào).
- Lịch làm việc cố định thứ 2–thứ 7, chưa có xoay ca theo ngày; mỗi ngày một cặp vào/ra và một đơn nghỉ.
- Phép năm chưa cộng thâm niên, chưa chuyển phép dư, chưa tự trả tiền phép chưa nghỉ khi nghỉ việc.
- Chưa quản lý văn bản hợp đồng lao động (số hợp đồng, ngày hết hạn); chưa kiểm tra lương thử việc tối thiểu 85%.
- Chưa tính phần bảo hiểm doanh nghiệp đóng, phụ trội ca đêm, hoa hồng tự động, truy thu, quyết toán thuế năm, người
  không cư trú.
- Chưa tự gửi email kích hoạt; chưa có nhật ký thay đổi cho toàn bộ dữ liệu; chưa mã hoá cấp cột dữ liệu nhạy cảm.
- Chỉ một doanh nghiệp.

---

## Mẹo khi bị hỏi câu chưa chuẩn bị

- Trả lời theo khung: **có hoặc không → vì sao → em chứng minh ở màn hình nào**.
- Không chắc thì nói: *"Dạ phần này em xử lý như sau…, để chắc chắn em xin demo thử luôn ạ"*, rồi thao tác.
- Chức năng chưa có thì nói thẳng là giới hạn, kèm cách em sẽ làm nếu phát triển tiếp (→ Q51). Đừng nói "có" khi chưa
  làm.
