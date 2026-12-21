# KẾ HOẠCH CẢI TIẾN 15 NGÀY — ĐỒ ÁN CRM QUẢN LÝ GIA SƯ (MỤC TIÊU 9–10/10)

> **Căn cứ:** `PROJECT_AUDIT.md` và các quyết định phạm vi đã chốt:
> 1. **Thời gian:** 15 ngày (chia 4 giai đoạn rõ ràng + 1 ngày buffer tổng duyệt).
> 2. **Vai trò:** Gộp gọn đúng **3 vai trò (`ADMIN`, `PARENT`, `TUTOR`)**.
> 3. **Dòng tiền:** **Chỉ thu phí môi giới 1 lần từ tiền cọc gia sư**; học phí do Phụ huynh thanh toán trực tiếp cho Gia sư. Hệ thống cung cấp **Bảng đối soát số buổi & học phí tháng** (bỏ ví rút tiền `walletBalance`, `withdraw`, `payout`, `renew` thu tiền).
> 4. **Lưu trữ file ảnh KYC & Biên lai:** Upload cục bộ bằng **NestJS Multer (`backend/uploads/kyc` & `backend/uploads/receipts`)**, kiểm tra định dạng JPG/PNG/WEBP ≤ 5MB, trả URL tĩnh có bảo vệ/tên file UUID ngẫu nhiên (không lưu Base64 phình DB, chạy ổn định 100% offline khi bảo vệ không phụ thuộc mạng ngoài).

---

## GIAI ĐOẠN 1 (Ngày 1 – Ngày 4): VÁ TOÀN BỘ LỖ HỔNG P0 & CHUẨN HÓA PHẠM VI 3 ROLE + DÒNG TIỀN

### Ngày 1: Bảo mật Auth, Git Hygiene & Cấu hình môi trường
- [x] **Chặn leo thang đặc quyền:** Sửa `RegisterDto.role` chỉ chấp nhận `PARENT | TUTOR` (`@IsIn`), chặn lại ở `AuthService.register()`.
- [x] **Bỏ OTP cứng `123456`:** Sinh OTP 6 số ngẫu nhiên (`crypto.randomInt`) có hạn 5 phút, tối đa 5 lần thử sai (`OtpService` dùng `timingSafeEqual`, xóa ngay sau khi xác thực; chuyển sang bảng DB `OtpCode` nếu cần ở Ngày 4).
- [x] **Bảo mật Git & Env:** Thêm `.env` & `dev-accounts.json` vào `.gitignore`, chạy `git rm --cached crm-gia-su/backend/.env dev-accounts.json`, tạo `.env.example`; xóa fallback secret trong `auth.module.ts` & `jwt-auth.guard.ts`; giới hạn CORS theo `FRONTEND_URL`; cài `@nestjs/throttler` giới hạn đăng nhập/OTP.
- [x] **Frontend Env & Demo Fill:** Sửa `api.ts` dùng `import.meta.env.VITE_API_URL`; ẩn nút `Điền nhanh` Admin khi `!import.meta.env.DEV`; cập nhật `lastLoginAt` khi login.
- **DoD Ngày 1:** TC-01, TC-02 pass (9/9 unit tests xanh); `.env` & `dev-accounts.json` sạch khỏi Git; đã gắn `@Throttle` (`limit: 5 / 60s` trên `/login`, `/register`, `/reset-password`, `/verify-otp`, `limit: 3 / 60s` trên `/forgot-password`).

### Ngày 2: Gộp gọn 3 vai trò (`ADMIN`, `PARENT`, `TUTOR`) & Vá toàn bộ IDOR
- [x] **Chuẩn hóa 3 Role:**
  - Cập nhật `enum UserRole` chỉ còn `ADMIN`, `PARENT`, `TUTOR` (`schema.prisma` + `seed.ts` + `prisma generate`).
  - Xóa `SALES`, `ACADEMIC`, `ACCOUNTANT` khỏi `@Roles(...)` trên mọi Controller và Frontend; xóa luồng `profileSwitch` sang `STUDENT` (bỏ lỗi 403 trên `/client`).
- [x] **Vá 4 lỗ hổng IDOR:**
  - `GET /api/v1/sessions?classId=...`: kiểm tra `class.parentId === profileId || class.tutorId === profileId` (trừ `ADMIN`).
  - `GET /api/v1/classes/:id`, `POST /classes/:id/schedules`, `POST /classes/:id/generate-monthly-sessions`: kiểm tra ownership chặt chẽ.
- [x] **Mask PII:** Che CCCD (`********1234`) và STK (`******5678`) trên các API danh sách (`getUsers`, `getAllTutors`, `getClassTransactions`); mã hóa AES-256-GCM cho `TutorBankAccount.accountNumberEncrypted` (`crypto.util.ts`).
- **DoD Ngày 2:** TC-03 pass 100%; chỉ còn 3 vai trò đồng nhất từ DB → BE → FE → Docs (lưu ý chạy migration DB khi bật PostgreSQL).

### Ngày 3: Chuẩn hóa Dòng tiền (Bỏ ví rút tiền → Bảng đối soát học phí tháng) & Xóa luồng trùng lặp
- [x] **Tinh gọn theo mô hình chỉ thu cọc môi giới:**
  - Gỡ bỏ các endpoint/luồng không thuộc mô hình: `POST /finance/tutor/withdraw`, `POST /crm/tutors/:id/payout`, `POST /finance/class/:classId/renew`, `POST /finance/deposit` (legacy), `POST /sessions/class/:classId/trial-review` (legacy), `POST /classes/:id/trial-resolve` (legacy).
  - Không cộng `walletBalance` hay tạo `Transaction(TUTOR_SALARY)` khi xác nhận buổi học; tạo API **`GET /api/v1/finance/classes/:classId/monthly-statement?month=&year=`**, **`GET /api/v1/finance/tutor/monthly-summary`**, **`GET /api/v1/finance/parent/monthly-summary`**.
  - Cập nhật `TutorTransactions.tsx` (dùng API server-side thay N+1 fetch) và dọn tab `payouts` / `walletBalance` khỏi `AdminCRM.tsx`, chuyển `ParentAttendance.tsx` & `TutorClassDetails.tsx` về luồng chuẩn `/tutor-requests/:id/...`.
- [x] **Khóa Concurrency & State Machine:**
  - Dùng atomic `updateMany` trong `$transaction` cho `parentConfirmSession`, `triggerAutoConfirm`, `resolveDispute`, `tutorAcceptAndDeposit`, `evaluateTrialClient`, `approveTutorLeave`, `approveStudentLeave`.
  - Chặn `parentDisputeSession` trên buổi đã `CONFIRMED`; chặn `evaluateTrialClient` khi chưa `depositPaid` hoặc chưa `trialCompleted`.
  - Xử lý hoàn cọc tự động (`RefundSlip` 100%) nếu Phụ huynh hủy yêu cầu hoặc Admin `rematch` sau khi Gia sư đã nộp cọc (`depositPaid = true`).
  - Thêm API từ chối đơn xin nghỉ (`POST /leaves/tutor/:id/reject`, `POST /leaves/student/:id/reject`).
- **DoD Ngày 3:** TC-04, TC-05, TC-06 pass (32/32 tests xanh); chỉ còn 1 luồng cọc/dạy thử duy nhất; không còn mâu thuẫn doanh thu cọc vs học phí.

### Ngày 4: Database Index, Chuẩn hóa `dayOfWeek`, DTO Validation & Tách `ClassesService`
- [x] **Schema DB chuẩn hóa (`schema.prisma` + `prisma generate`):**
  - Thêm 18 `@@index` cho các bảng `Student`, `Tutor`, `TutorRequest`, `Class`, `ClassSchedule`, `Session`, `TutorLeave`, `StudentLeave`, `Transaction`, `Notification`, `AuditLog`, `Review`, `RefundSlip`, `TrialAssignment`, `WarrantyClaim`, `KarmaLog`.
  - Chuyển các cột chuỗi trạng thái (`Tutor.status`, `Tutor.approvalStatus`, `Review.status`, `Review.complaintStatus`) sang `enum`; thêm `ClassStatus.PAUSED`, `WarrantyStatus`; tách bảng `WarrantyClaim` (thay hack `cancelReason`, nối thật vào `finance.service.ts` + kiểm tra hạn 30 ngày + soft-delete buổi học), thêm `TrialAssignment` & `KarmaLog`.
- [x] **Fix triệt để `dayOfWeek`:** Thống nhất 1 chuẩn Việt Nam duy nhất (`2..7` = T2..T7, `8` = Chủ Nhật) trong `schedule-conflict.util.ts`, `ParentAttendance.tsx`, `TutorAttendance.tsx` và `AdminCRM.tsx`.
- [x] **DTO Validation 100%:** Xóa 7 file DTO thừa/legacy, tạo đầy đủ DTO class có `class-validator` cho mọi endpoint `POST`/`PUT` trên cả 7 controller (0 `@Body() ...: any`).
- [x] **Tách `ClassesService` & `AllExceptionsFilter`:** Chuyển toàn bộ Prisma query khỏi `ClassesController` sang `ClassesService`; đăng ký global `AllExceptionsFilter` tại `main.ts`.
- **DoD Ngày 4:** `prisma generate` sạch, `npm run build` FE & BE pass, **37/37 tests PASS** (TC-07 & TC-09 đã được khóa; lưu ý chạy `prisma db push` / `prisma migrate dev` khi bật PostgreSQL).

---

## GIAI ĐOẠN 2 (Ngày 5 – Ngày 8): UPLOAD FILE CHUẨN, THÔNG BÁO, AUDIT LOG & REFACTOR KIẾN TRÚC

### Ngày 5: Cơ chế Upload file ảnh KYC & Biên lai hoàn cọc (Multer Local Storage)
- [x] Tạo `UploadsModule` (`POST /api/v1/uploads/kyc`, `POST /api/v1/uploads/receipt`, `GET /api/v1/uploads/kyc/:filename`, `GET /api/v1/uploads/receipts/:filename`) dùng Multer `diskStorage`:
  - Lưu vào `backend/uploads/kyc/` và `backend/uploads/receipts/` với tên file UUID ngẫu nhiên (gắn prefix `${ownerId}_` cho ảnh KYC); thêm `uploads/` vào `.gitignore`.
  - Validate chặt MIME (`image/jpeg`, `image/png`, `image/webp`), dung lượng `<= 5MB`, **magic bytes thực tế** (chống đổi đuôi `.exe`/`.php` thành `.jpg`), và chống path traversal (`../`).
  - Bảo vệ ảnh KYC qua `JwtAuthGuard` + kiểm tra ownership (chỉ `ADMIN` hoặc chính gia sư sở hữu mới tải được).
- [x] Tạo `SecureImage.tsx` (tự gửi Bearer token khi tải ảnh `/api/v1/uploads/...`, tương thích ngược `data:image/...` và `https://...`); cập nhật `TutorProfile.tsx` và `AdminCRM.tsx` (đồng thời sửa 2 endpoint lệch `/admin-transfer` → `/transfer` và `/admin-resolve` → `/resolve-dispute`).
- **DoD Ngày 5:** TC-10 pass (41/41 tests xanh); ảnh mới lưu dạng file trên ổ đĩa thay vì Base64.

### Ngày 6: Kích hoạt `NotificationsModule`, `AuditLog` & Cron tự động SLA
- [x] **Thông báo thực tế (`NotificationsModule`):**
  - Tạo global module với `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `PATCH /api/v1/notifications/read-all` (chỉ đọc/ghi đúng `userId` của người đăng nhập).
  - Nối chuông thông báo trong `PageTemplate.tsx` vào API thật kèm nút **"Đọc tất cả"**.
- [x] **`AuditLogService`:** Tạo global `AuditModule` (`GET /api/v1/audit-logs` chỉ `ADMIN`) và gắn log tự động tại `reviewTutor`, `lockUser`, `unlockUser`, `adminVerdictTrial`, `adminConfirmTransfer`, `resolveDispute`.
- [x] **Cron Job thật (`@nestjs/schedule` + `SlaCronService`):**
  - `@Cron(CronExpression.EVERY_HOUR)` tự động duyệt buổi học `ATTENDED` quá 48h (và trừ `remainingSessions`) + tự động chuyển `RefundSlip(TRANSFERRED)` quá 72h sang `COMPLETED`.
  - Bổ sung endpoint trigger thủ công `POST /api/v1/finance/refund-slips/trigger-auto-complete` phục vụ demo.
- **DoD Ngày 6:** TC-08 pass (**45/45 tests xanh**); mọi bảng cốt lõi trong `schema.prisma` đã có code đọc/ghi thật.

### Ngày 7 – Ngày 8: Phân trang Server-side, Dọn Dead Code & AuditLog Viewer
- [x] **Phân trang Server-side (tương thích ngược):** Tạo `PaginationQueryDto` + helper `resolvePagination`/`buildPaginatedResponse` và gắn `?page=&limit=` cho `getUsers`, `getAllTutors`, `getAllClasses`, `findAllRequests`, `getAllRefundSlips`, `getAllReviews`; đồng thời bỏ `sessions: true` dư thừa trong `suggestTutors`.
- [x] **Tích hợp `AuditLogTab.tsx`:** Tách component tab độc lập (`portals/admin-crm/tabs/AuditLogTab.tsx`) hiển thị `GET /api/v1/audit-logs`, bộ lọc đối tượng, JSON diff cũ/mới và 2 nút quét nhanh **SLA 48h / SLA 72h** phục vụ demo; gắn vào `AdminCRM.tsx`.
- [x] **Dọn dẹp repo:** Xóa 3 file UI dead code (`AcademicDisputes.tsx`, `SalesMatching.tsx`, `SubsystemAuthHub.tsx`), gỡ `"crm-gia-su-monorepo": "file:.."` khỏi `backend/package.json` và `frontend/package.json` (giữ nguyên `.docx`/`.drawio` ở root để không làm gãy liên kết tài liệu báo cáo).
- **DoD Ngày 8:** Phân trang server-side chạy thật & tương thích ngược; build FE & BE 0 lỗi (CSS bundle giảm từ 86 kB xuống 78.87 kB); **48/48 tests PASS**. *(Ghi chú: 6 tab cũ trong `AdminCRM.tsx` có thể tách tiếp sau khi hoàn tất 4 USP ở Giai đoạn 3 để ưu tiên giá trị demo trước hội đồng.)*

---

## GIAI ĐOẠN 3 (Ngày 9 – Ngày 12): TRIỂN KHAI 4 ĐIỂM ĐỘT PHÁ (USP CHỐT 10/10)

### Ngày 9: USP 1 — Explainable Smart Matching (Ghép gia sư đa tiêu chí có giải thích)
- [x] Nâng cấp `MatchingService.suggestTutors()` tính điểm thang 100 theo 5 tiêu chí có trọng số:
  1. Môn học & Khối lớp (30đ)
  2. Khớp `TutorSchedule` & không trùng `ClassSchedule` đang dạy (25đ; trùng lịch về 0đ + cảnh báo đỏ)
  3. Khu vực (`district`/`province`) hoặc hình thức `ONLINE` (15đ)
  4. Khớp `tutorGenderPref`, `tutorTypePref` & học vị (15đ)
  5. Uy tín: `ratingAvg`, `karmaScore` & tỉ lệ đậu dạy thử từ `TrialAssignment` (15đ)
- [x] Trả `matchLevel`, `isVerifiedBadge` (Karma ≥ 110), `trialPassRate`, `scoreBreakdown` & `warnings`; nâng cấp modal gợi ý trong `AdminCRM.tsx` hiển thị 5 thanh tiến độ màu, huy hiệu và cảnh báo trực quan.
- **DoD Ngày 9:** **49/49 tests PASS** (`day9.matching.spec.ts`); Admin nhìn ngay thấy lý do xếp hạng của từng gia sư.

### Ngày 10: USP 2 — Dynamic Karma & Reliability Engine
- [x] Tạo global `KarmaModule` (`GET /api/v1/karma/my`, `GET /api/v1/karma/tutors/:tutorId`), kẹp điểm `[0, 150]` và ghi `KarmaLog`.
- [x] Hook tự động cộng/trừ `Tutor.karmaScore` + ghi `TrialAssignment` lịch sử dạy thử:
  - Dạy thử ĐẠT: `+5` | Đánh giá 5★: `+2`
  - Báo nghỉ muộn (<24h): `-5` | Từ chối sau khi PH đã duyệt: `-10` | Dạy thử trượt lỗi GS: `-15` | Thua tranh chấp buổi học: `-10`.
- [x] Quy tắc tự động: Karma ≥ 110 gắn badge **"Gia sư Uy tín"**; Karma < 40 tự động chặn `applyForRequest` & `tutorAcceptAndDeposit`.
- [x] Hiển thị `TutorKarmaCard.tsx` (điểm, badge & lịch sử biến động) ngay trên `TutorProfile.tsx`.
- **DoD Ngày 10:** **53/53 tests PASS** (`day10.karma.spec.ts`); biến động Karma tự động cập nhật & tác động trực tiếp đến Matching/nhận lớp.

### Ngày 11: USP 3 — VietQR động cho Hoàn cọc & Bảng Đối Soát Học Phí Tháng
- [x] Tạo tiện ích `utils/vietqr.ts` sinh mã **VietQR động** chuẩn `img.vietqr.io`; cập nhật `getAllRefundSlips` giải mã STK mặc định của gia sư (chỉ `ADMIN`) và hiển thị QR `HOANCOC-<shortId>` ngay trong modal xác nhận chuyển khoản hoàn cọc tại `AdminCRM.tsx`.
- [x] Tạo `ParentMonthlyStatementCard.tsx` gọi `GET /api/v1/finance/parent/monthly-summary?month=&year=` và gắn vào `ParentAttendance.tsx` — khớp hoàn toàn với bảng đối soát bên Gia sư (`TutorTransactions.tsx`).

### Ngày 12: USP 4 — Class Health Early-Warning Dashboard (Cảnh báo sớm nguy cơ hỏng lớp)
- [x] Tạo endpoint `GET /api/v1/crm/stats/class-health` (`ADMIN`) tự phân loại các lớp `TEACHING`:
  - **Đỏ (Nguy cơ cao):** Có buổi `DISPUTED`, hoặc rating TB 3 buổi gần nhất ≤ 3★, hoặc đang có `WarrantyClaim` chờ xử lý.
  - **Vàng (Cần chăm sóc):** ≥ 2 đơn xin nghỉ trong 14 ngày, hoặc >10 ngày chưa có buổi điểm danh.
  - **Xanh (Ổn định):** Các lớp còn lại.
- [x] Tạo `ClassHealthWidget.tsx` và gắn ngay trên `Overview` của `AdminCRM.tsx` (kèm nút mở Chi tiết 360° từng lớp).
- **DoD Ngày 12:** **54/54 tests PASS** (`day11_12.usp.spec.ts`); toàn bộ 4 USP chốt 9–10/10 đã hoàn chỉnh.

---

## GIAI ĐOẠN 4 (Ngày 13 – Ngày 15): KIỂM THỬ TỰ ĐỘNG, ĐỒNG BỘ TÀI LIỆU & TỔNG DUYỆT DEMO

### Ngày 13: Viết bộ Kiểm thử tự động (Unit & Integration Tests)
- [x] Đạt **12/12 test suites, 54/54 unit tests PASS** (chạy `npm --prefix crm-gia-su/backend run test:cov`).
  - Độ phủ thực tế: toàn bộ backend **32.86% stmts / 32.51% lines** (do controller/module boilerplate/DTO chưa chạy E2E); các module tiện ích lõi đạt **88.39% stmts / 91.66% lines** (`crypto.util.ts` **94.73%**, `schedule-conflict.util.ts` **89.65%**, `pagination.dto.ts` **85.71%**, `uploads.controller.ts` **63.15%**).

### Ngày 14: Đồng bộ Tài liệu Báo cáo, Seed dữ liệu đẹp & Kiểm tra Builds
- [x] Cập nhật `seed-demo.ts` bổ sung dữ liệu sống động cho 4 USP (`karmaScore` 115 huy hiệu Uy tín / 55 cảnh báo, `KarmaLog`, `TrialAssignment`, `AuditLog`, `Notification`).
- [x] Đồng bộ `README.md` theo đúng 3 vai trò (`ADMIN`, `PARENT`, `TUTOR`), mô hình cọc môi giới + đối soát học phí tháng, 4 USP, hướng dẫn khởi chạy & kịch bản demo 7 phút.

### Ngày 15: Buffer & Tổng duyệt (Việc còn lại khi bật PostgreSQL)
- [ ] Bật dịch vụ PostgreSQL trên máy → chạy `prisma db push` (hoặc `prisma migrate dev --name hardening_3_roles`) và `npm run db:seed-demo`.
- [ ] Chạy thử live E2E theo kịch bản 7 phút trong `README.md` (xác nhận thêm HTTP `429` khi login sai >5 lần/phút và kiểm tra responsive trên 375px / 1440px).
- [ ] *(Tùy chọn nâng cao trước khi nộp)* Chụp ảnh kết quả `npm test -- --coverage` và màn hình 4 USP chèn vào chương Kiểm thử & Kết quả của báo cáo Word.
