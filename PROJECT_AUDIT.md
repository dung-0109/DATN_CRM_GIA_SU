# BÁO CÁO AUDIT ĐỒ ÁN TỐT NGHIỆP: HỆ THỐNG CRM QUẢN LÝ GIA SƯ (TUTOR CRM)

> **Ngày thẩm định:** 20/12/2026  
> **Phạm vi thẩm định thực tế:** Toàn bộ mã nguồn Backend (`NestJS 11 + Prisma 5 + PostgreSQL`), Frontend (`React 19 + Vite 8 + Tailwind CSS`), Database Schema (`crm-gia-su/backend/prisma/schema.prisma`), cấu hình Git/Env và bộ tài liệu nghiệp vụ (`README.md`, `docs/`).  
> **Quy ước nhãn bằng chứng:** `[Xác nhận]` | `[Suy luận]` | `[Thiếu/Chưa rõ]` | `[Rủi ro sai nghiệp vụ]`

---

## 1. Tổng quan dự án & Phạm vi thực tế

### Bài toán & Vai trò thực tế trong code
- **Bài toán giải quyết:** `[Xác nhận]` Hệ thống quản lý kết nối giữa **Phụ huynh (Client)** – **Gia sư (Tutor)** thông qua **Trung tâm điều phối (Admin CRM)** theo mô hình **thu phí môi giới 1 lần bằng tiền cọc nhận lớp** (`sessionsPerWeek × 250.000đ`), kèm quy trình dạy thử, kiểm duyệt hồ sơ gia sư (KYC), chốt lịch cố định chống trùng giờ, điểm danh – xác nhận buổi học và đối soát hoàn cọc (`README.md`, `crm-gia-su/backend/src/modules/matching/matching.service.ts`).
- **Các vai trò (Roles) thực sự tồn tại trong code hiện tại:** `[Xác nhận]`
  - Trong DB (`enum UserRole` tại `crm-gia-su/backend/prisma/schema.prisma:12-19`) có **6 role**: `ADMIN`, `SALES`, `ACADEMIC`, `ACCOUNTANT`, `PARENT`, `TUTOR`.
  - Ở tầng JWT/Session (`auth.service.ts:367-406`) có thêm ngữ cảnh phụ `profileType = 'STUDENT'` (profile con thuộc tài khoản `PARENT`, chuyển đổi qua `POST /api/v1/auth/profile-switch`).
  - `[Rủi ro sai nghiệp vụ]` Tuy có 4 vai trò nhân viên ở Backend `@Roles(...)`, nhưng trên Frontend chỉ có **1 cổng Admin dùng chung** (`AdminPortalWrapper.tsx`, `AdminCRM.tsx`); vai trò `STUDENT` vào `/client` bị `403 Forbidden` trên hầu hết API vì Backend chỉ mở cho `UserRole.PARENT`.

### Tóm tắt phạm vi thực tế
| Nhóm | Nội dung cụ thể & Bằng chứng |
| :--- | :--- |
| **Chức năng đã có (chạy được end-to-end)** | `[Xác nhận]` Đăng ký/Đăng nhập/Đổi mật khẩu; Quản lý hồ sơ con (`students.service.ts`); Tạo/sửa/hủy yêu cầu tìm gia sư, Smart Matching gợi ý gia sư kèm check trùng lịch, Đề xuất → Phụ huynh duyệt → Gia sư nộp cọc mở khóa SĐT → Chốt lịch dạy thử → Đánh giá dạy thử → Sinh lớp & buổi học tự động (`matching.service.ts`); Duyệt KYC gia sư, quản lý người dùng & khóa tài khoản kèm lý do, tra cứu lớp 360°, đánh giá & khiếu nại (`crm.service.ts`); Điểm danh – xác nhận buổi học – khiếu nại buổi học (`session.service.ts`); Xin nghỉ & đề xuất học bù 2 chiều (`leave.service.ts`); Quản lý phiếu hoàn cọc, bảo hành đổi gia sư 30 ngày (`finance.service.ts`). |
| **Chức năng đang thừa / trùng luồng / lệch mô hình** | `[Xác nhận]` (1) **Trùng 2 luồng dạy thử & nộp cọc song song:** Luồng cũ ở `POST /api/v1/finance/deposit` + `POST /api/v1/sessions/class/:classId/trial-review` + `POST /api/v1/classes/:id/trial-resolve` chồng chéo với luồng mới ở `TutorRequestsController`. (2) **Lệch mô hình dòng tiền:** Code hiện còn ví lương gia sư (`walletBalance`), rút tiền (`tutor/withdraw`), quyết toán lương (`payoutTutor`) và thu tiền gia hạn gói (`renewClassPackage`) trong khi mô hình chốt là **chỉ thu phí môi giới 1 lần từ cọc**, học phí 2 bên tự thanh toán. (3) **OTP cứng `123456`** và `verifyOtp` dư thừa vì `register` đã set `isActive: true`. (4) **Dead code / Dead tables:** 3 file UI không được import (`AcademicDisputes.tsx`, `SalesMatching.tsx`, `SubsystemAuthHub.tsx`), 6 file DTO không gắn vào Controller (`ApplyRequestDto`, `MatchTutorDto`, `ResolveTrialDto`, `AttendanceDto`, `ResolveDisputeDto`, `ResolveSessionDto`), 2 bảng DB chưa hề đọc/ghi (`AuditLog`, `DisputeEvidence`), bảng `Notification` chỉ ghi không có API đọc. |
| **Chức năng cốt lõi còn thiếu** | `[Xác nhận]` (1) Bảng đối soát số buổi học & học phí dự kiến theo tháng rõ ràng cho Gia sư/Phụ huynh (thay thế ví rút tiền). (2) Cron job tự động (auto-confirm buổi học sau 48h và auto-complete phiếu hoàn cọc sau 72h). (3) API đọc/đánh dấu đã đọc `Notification` và ghi `AuditLog`. (4) Upload file ảnh KYC/biên lai chuẩn (thay vì Base64 trong JSON). (5) Kiểm thử tự động (chỉ có 2 file boilerplate `Hello World!`). |

### Đánh giá thẳng
- **Điểm mạnh lớn nhất:** `[Xác nhận]` Nghiệp vụ lõi **Trung tâm gia sư theo mô hình cọc & dạy thử** rất sát thực tế Việt Nam (ẩn SĐT/địa chỉ trước cọc, check trùng lịch 2 chiều, giảm số buổi tự tính hoàn cọc chênh lệch, KYC tự động yêu cầu duyệt lại khi gia sư sửa trường định danh nhạy cảm, hỗ trợ 3 phiên portal song song qua `sessionStore.ts`).
- **Điểm yếu lớn nhất:** `[Xác nhận]` **Lỗ hổng bảo mật & toàn vẹn giao dịch mức P0** (ai cũng đăng ký được `ADMIN`, đặt lại mật khẩu bất kỳ ai bằng OTP `123456`, lộ `.env` & `dev-accounts.json` lên Git, 4 lỗ hổng IDOR, race condition), **nợ kỹ thuật nặng ở Frontend** (`AdminCRM.tsx` dài 3.626 dòng, 6 trang khác >1.100–2.100 dòng) và **0% kiểm thử tự động**.

---

## 2. Suy ngược nghiệp vụ từ code (Reverse Engineering)

### A. Các quy trình ĐANG CÓ trong code

#### Quy trình 1: Xác thực, Đăng ký & Chuyển đổi hồ sơ (`auth.controller.ts`, `auth.service.ts`)
- **Actor & phân quyền:** Khách vãng lai (`login`, `register`, `verify-otp`, `forgot-password`, `reset-password`); Người dùng đã đăng nhập (`change-password`, `profile-switch`).
- **Luồng xử lý:** `register` tạo `User` (`isActive: true`) → tự tạo `Parent` hoặc `Tutor` (`status: 'PENDING_REVIEW'`). `login` kiểm tra `email`/`phone` + `bcrypt.compare`, trả JWT (`expiresIn: '7d'`).
- **Business Rules ẩn:** OTP cố định `'123456'`; `identityNumberHash` tạm gán `'DEFAULT_HASH_' + Date.now().toString().slice(-4)`; JWT secret fallback `'crm_tutor_super_secret_key_12345'`.
- **Ngoại lệ bị bỏ sót:** `[Rủi ro sai nghiệp vụ]` `RegisterDto` cho phép đăng ký role `ADMIN`; `lastLoginAt` không bao giờ cập nhật; `buildProfilesPayload` không lọc `deletedAt: null` cho `Student`.

#### Quy trình 2: Duyệt hồ sơ năng lực Gia sư (`crm.controller.ts`, `crm.service.ts`)
- **State Machine (`Tutor.approvalStatus`):** `PENDING_REVIEW` → `APPROVED` (`status=ACTIVE`) | `NEED_UPDATE` | `REJECTED` (`status=BANNED`). Nếu đang `APPROVED` mà sửa `fullName`, `identityNumber`, `qualification`, `tutorType`, `certificatesJson` → tự động hạ về `PENDING_REVIEW`.
- **Business Rules ẩn:** Tuổi 18–80; CCCD đúng 9 hoặc 12 số kiểm tra trùng bằng SHA-256 `identityNumberHash`; bắt buộc có `idFront`, `idBack`, `selfieWithId`, ≥ 1 bằng cấp/thẻ SV và ≥ 1 môn dạy.
- **Ngoại lệ bị bỏ sót:** `[Rủi ro sai nghiệp vụ]` Không xử lý lớp `TEACHING` khi gia sư bị `REJECTED`/`BANNED`; ảnh KYC lưu Base64 trực tiếp trong JSON làm phình DB.

#### Quy trình 3: Ghép lớp, Nộp cọc, Dạy thử & Chốt lớp chính thức (`tutor-requests.controller.ts`, `matching.controller.ts`, `matching.service.ts`)
- **State Machine (`TutorRequest.status`):** `NEW` → (Admin `proposeTutor`) → `CONSULTING` → (Parent `approveProposedTutor`) → (Tutor `accept-deposit`, mở khóa SĐT/địa chỉ) → (Chốt lịch thử + Tutor `complete-trial`) → (Parent `evaluate-trial`):
  - **Đạt:** → `MATCHED`, tạo `Class` (`TEACHING`), sinh `ClassSchedule` + `Session` (`SCHEDULED`), tạo `Transaction(FEE_CONFIRMED)`. Giảm buổi → tự sinh `RefundSlip(REDUCE_SESSIONS)`.
  - **Không đạt:** → Admin `verdict-trial`: `FAILED_NO_FAULT` (sinh `RefundSlip` 100%) hoặc `FAILED_TUTOR_FAULT` (`FORFEITED`), reset yêu cầu về `NEW`.
- **Business Rules ẩn:** Cọc hard-code `sessionsPerWeek * 250000`; Smart Matching chưa tính `tutorGenderPref`, `tutorTypePref`, khu vực, `karmaScore`, `tutorSchedules`.
- **Ngoại lệ bị bỏ sót:** `[Rủi ro sai nghiệp vụ]` `cancelRequest` và `rematchRequest` không kiểm tra/tạo `RefundSlip` nếu gia sư đã nộp cọc (`depositPaid = true`); `evaluateTrialClient` không kiểm tra `depositPaid` & `trialCompleted`; `tutorAcceptAndDeposit` không có bước xác nhận giao dịch chuyển khoản.

#### Quy trình 4: Điểm danh, Xác nhận buổi học, Khiếu nại & Xin nghỉ/Học bù (`session.service.ts`, `leave.service.ts`)
- **State Machine (`Session.status`):** `SCHEDULED` → `ATTENDED` → `CONFIRMED` | `DISPUTED` (Admin `RESOLVED_CONFIRM` / `CANCELLED_BY_STUDENT`); hoặc `SCHEDULED` → `CANCELLED_BY_TUTOR` / `CANCELLED_BY_STUDENT` + tự tạo buổi bù `SCHEDULED`.
- **Business Rules ẩn:** Thời lượng điểm danh 30–360 phút; báo nghỉ muộn GS <24h, HS <4h (`isLateLeave`); check trùng học bù cửa sổ ±90 phút.
- **Ngoại lệ bị bỏ sót:** `[Rủi ro sai nghiệp vụ]` `triggerAutoConfirm` & `resolveDispute` quên trừ `remainingSessions`; `parentDisputeSession` không kiểm tra trạng thái `ATTENDED` (có thể khiếu nại buổi đã `CONFIRMED`); thiếu API từ chối đơn xin nghỉ (`REJECTED`); `isLateLeave` chưa tác động tới `karmaScore`.

#### Quy trình 5: Hoàn cọc & Bảo hành 30 ngày (`finance.service.ts`)
- **Ngoại lệ bị bỏ sót:** `[Rủi ro sai nghiệp vụ]` `RefundSlip` thiếu kiểm tra chuyển đổi trạng thái hợp lệ và chưa có cron tự hoàn tất sau 72h; `requestWarrantyClaim` không kiểm tra hạn 30 ngày và lưu tag bằng chuỗi text trong `Class.cancelReason`; còn tồn tại luồng rút ví/gia hạn thu tiền không khớp mô hình chốt.

### B. Quy trình CRM chuẩn chưa thấy hoặc chưa đủ bằng chứng
| Quy trình | Trạng thái | Nhãn |
| :--- | :--- | :--- |
| Tiếp nhận Lead (chưa có TK) & Nhật ký tư vấn | Chưa có bảng `Lead`/`ConsultationLog` | `[Thiếu/Chưa rõ]` |
| Hệ thống Thông báo In-app | Có bảng `Notification` nhưng thiếu API `GET/PATCH` | `[Thiếu/Chưa rõ]` |
| Audit Log (Nhật ký thao tác) | Có bảng `AuditLog` nhưng 0 dòng code ghi log | `[Thiếu/Chưa rõ]` |
| Minh chứng khiếu nại | Có bảng `DisputeEvidence` nhưng 0 API upload/xem | `[Thiếu/Chưa rõ]` |
| Bảo lưu / Tạm dừng lớp | Thiếu `ClassStatus.PAUSED` | `[Thiếu/Chưa rõ]` |

---

## 3. Đối chiếu với thực tế vận hành trung tâm gia sư tại Việt Nam

| Nghiệp vụ thực tế tại VN | Hiện trạng trong code | Đánh giá & Nhãn | Đề xuất hoàn thiện |
| :--- | :--- | :--- | :--- |
| **1. Bảo mật SĐT chống "đi đêm"** | Ẩn SĐT/địa chỉ trước khi `depositPaid = true`, nhưng `accept-deposit` tự xác nhận ngay và `GET /classes/:id` bị IDOR lộ SĐT. | `[Rủi ro sai nghiệp vụ]` | **P0:** Vá IDOR, thêm đối soát mã giao dịch/VietQR hoặc xác nhận cọc minh bạch. |
| **2. Tách bạch phí môi giới vs học phí 2 bên** | Code lẫn lộn giữa cọc môi giới và ví lương/gia hạn học phí (`FEE_CONFIRMED` dùng chung, `walletBalance` cộng lương ảo). | `[Rủi ro sai nghiệp vụ]` | **P0:** Bỏ hoàn toàn luồng rút ví & thu học phí; chuyển thành **Bảng đối soát buổi học & học phí dự kiến theo tháng** cho GS/PH tự thanh toán. |
| **3. Biến động lớp học (Đổi GS, Nghỉ/Bù, Hủy)** | Có bảo hành 30 ngày (nhưng hack vào `cancelReason`), có xin nghỉ/bù 2 chiều (thiếu nút từ chối). Hủy yêu cầu đã cọc chưa hoàn cọc. | `[Rủi ro sai nghiệp vụ]` | **P1:** Tách bảng `WarrantyClaim`, check hạn 30 ngày, thêm từ chối đơn nghỉ, tự hoàn cọc khi PH hủy sau cọc. |
| **4. Minh bạch SLA & Đối soát buổi dạy** | Có điểm danh 2 chiều, hàm auto-confirm 48h & cột deadline hoàn cọc 72h nhưng chưa có Cron chạy nền. | `[Thiếu/Chưa rõ]` | **P1:** Gắn `@nestjs/schedule` chạy Cron định kỳ + `NotificationsModule`. |

---

## 4. Đánh giá cấu trúc thư mục, Kiến trúc & Chất lượng Code

- **Kết luận cấu trúc:** `[Xác nhận]` Backend tổ chức **Modular NestJS** hợp lý cho quy mô nhỏ–vừa; Frontend chưa tách tầng component/hook dẫn đến các "God Component" khổng lồ (`AdminCRM.tsx` 3.626 dòng, `ParentAttendance.tsx` 2.161 dòng, `MyRequests.tsx` 1.903 dòng, `TutorProfile.tsx` 1.709 dòng, `PageTemplate.tsx` 967 dòng).
- **Lỗi kiến trúc chính:**
  1. **P0 | `[Xác nhận]` `ClassesController` (331 dòng)** tiêm trực tiếp `PrismaService` và chứa toàn bộ logic DB/transaction.
  2. **P0 | `[Xác nhận]` 6 DTO viết sẵn không dùng** + dùng `@Body() dto: any` tràn lan làm vô hiệu hóa `ValidationPipe` trên ~80% API.
  3. **P1 | `[Xác nhận]` God Services (`crm.service.ts` 1.072L, `matching.service.ts` 1.049L) & God Components** + 3 file UI dead code (`AcademicDisputes.tsx`, `SalesMatching.tsx`, `SubsystemAuthHub.tsx`) + dependency tự tham chiếu `"crm-gia-su-monorepo": "file:.."` trong `package.json`.
  4. **P1 | `[Xác nhận]` Thiếu phân trang Server-side**, hard-code `http://localhost:3000` trong `api.ts`, bug quy ước `dayOfWeek` trong `schedule-conflict.util.ts` và nguy cơ vòng lặp vô hạn trong `renewClassPackage`, `suggestTutors` query thừa toàn bộ `sessions`.

---

## 5. Đánh giá Cơ sở dữ liệu (Database Design)

- **Điểm tốt:** `[Xác nhận]` UUID PK, `Decimal` cho tiền tệ, shared PK 1–1 (`User` ↔ `Parent`/`Tutor`), nhiều enum rõ ràng, hỗ trợ soft-delete.
- **Vấn đề cần sửa:**
  1. **P0 | `[Xác nhận]` 0 `@@index`** trên toàn bộ 18 bảng → Full Table Scan mọi truy vấn lọc FK/trạng thái.
  2. **P0 | `[Xác nhận]` Thiếu khóa Concurrency/Race Condition** trong `$transaction` ở `parentConfirmSession`, `tutorAcceptAndDeposit` (và `requestWithdrawal` nếu còn).
  3. **P1 | `[Xác nhận]` Dữ liệu chưa chuẩn hóa:** `TutorRequest` (32 cột) ghi đè mất lịch sử các lần ghép/dạy thử cũ; `TutorBankAccount.accountNumberEncrypted` lưu plaintext; `Class.cancelReason` lưu chuỗi bảo hành; lệch enum `'NEEDS_UPDATE'` vs `'NEED_UPDATE'`; không thống nhất chuẩn `dayOfWeek`.
  4. **P1 | `[Xác nhận]` Lẫn xóa cứng & xóa mềm** (`resolveWarrantyRequest` gọi `session.deleteMany`, `deleteBankAccount` xóa cứng, `auth.service.ts` quên lọc `deletedAt: null` cho `Student`).

---

## 6. Đánh giá UX/UI & Bảo mật – Bảo vệ dữ liệu

### UX/UI
- **Điểm tốt:** `[Xác nhận]` Giao diện sạch, tách 3 cổng, có `ErrorBoundary`, `ConfirmModal`, `React.lazy`, `sessionStore.ts` mở 3 phiên song song.
- **Cần sửa:** Đồng bộ đúng 3 vai trò (`ADMIN`, `PARENT`, `TUTOR`), bỏ luồng chuyển profile `STUDENT` lỗi 403, ẩn nút điền nhanh mật khẩu Admin khi build production (`import.meta.env.DEV`), tối ưu responsive bảng ngang trên mobile.

### Bảo mật & Bảo vệ dữ liệu (Các lỗ hổng P0)
1. **P0 | Leo thang đặc quyền đăng ký `ADMIN`:** `RegisterDto` dùng `@IsEnum(UserRole)` cho phép đăng ký trực tiếp role `ADMIN` (`register.dto.ts:20-23`).
2. **P0 | Chiếm tài khoản bằng OTP cứng `123456`:** `resetPassword` chấp nhận `otp === '123456'` cho mọi SĐT (`auth.service.ts:244-263`).
3. **P0 | 4 lỗ hổng IDOR:** `GET /api/v1/sessions?classId=`, `GET /api/v1/classes/:id` (lộ SĐT & địa chỉ), `POST /api/v1/classes/:id/schedules`, `POST /api/v1/classes/:id/generate-monthly-sessions` đều thiếu kiểm tra quyền sở hữu.
4. **P0 | Lộ `.env` & `dev-accounts.json` trên Git + JWT secret fallback cứng + CORS mở rộng toàn bộ + thiếu Rate Limit (`@nestjs/throttler`).**
5. **P1 | Lộ PII:** Trả plaintext `identityNumber` (CCCD) và `accountNumber` ở nhiều API danh sách.

---

## 7. Danh sách Test Case trọng tâm (QA/QC)

| ID | Nhóm | Mức độ | Kịch bản | Kỳ vọng |
| :--- | :--- | :--- | :--- | :--- |
| TC-01 | Bảo mật | Nghiêm trọng | `POST /auth/register` với `role: "ADMIN"` | `400 Bad Request` |
| TC-02 | Bảo mật | Nghiêm trọng | `POST /auth/reset-password` dùng OTP cứng `123456` | `400 Bad Request` |
| TC-03 | IDOR | Nghiêm trọng | Gia sư A gọi `GET /classes/<B>` & `GET /sessions?classId=<B>` | `403 Forbidden` |
| TC-04 | Concurrency | Nghiêm trọng | Bấm đúp `POST /sessions/:id/confirm` hoặc `accept-deposit` | Chỉ thực thi 1 lần duy nhất |
| TC-05 | Nghiệp vụ cọc | Cao | PH hủy yêu cầu / Admin rematch khi GS đã `depositPaid = true` | Tự sinh `RefundSlip` 100% hoặc chặn hủy |
| TC-06 | State Machine | Cao | PH gọi `dispute` buổi đã `CONFIRMED` hoặc `evaluate-trial` khi chưa cọc | `400 Bad Request` |
| TC-07 | Lịch học | Cao | Tạo/sinh lịch có Thứ 3 & Chủ Nhật, kiểm tra trùng lịch 2 chiều | Đúng thứ, không lặp vô hạn |
| TC-08 | Tự động hóa | Cao | Cron chạy auto-confirm 48h & auto-complete hoàn cọc 72h | Đổi trạng thái đúng, gửi thông báo, không sai số buổi |
| TC-09 | Validation | Trung bình | Gửi `budgetPerSession <= 0`, `sessionsPerWeek <= 0`, giờ kết thúc < giờ bắt đầu | `400 Bad Request` từ `ValidationPipe` |
| TC-10 | Upload & PII | Trung bình | Upload ảnh KYC sai định dạng (`.exe`/`.pdf`) hoặc >5MB; kiểm tra che SĐT trước cọc & mask CCCD | Chặn file lỗi; ẩn SĐT/mask CCCD đúng quy tắc |

---

## 8. Điểm khác biệt & Đột phá khả thi (USP chốt 10/10)

1. **USP 1 — Explainable Smart Matching (Ghép gia sư đa tiêu chí có giải thích):** Chấm điểm thang 100 minh bạch theo 5 nhóm (Môn/Lớp 30% + Khớp lịch rảnh & không trùng lịch 25% + Khu vực/Online 15% + Giới tính/Loại GS/Trình độ 15% + Rating/Karma/Tỉ lệ đậu thử 15%), hiển thị breakdown & cảnh báo trực quan cho Admin.
2. **USP 2 — Dynamic Karma & Reliability Engine (Điểm tín nhiệm gia sư tự động):** Ghi `KarmaLog` tự động khi đậu thử (`+5`), nghỉ sát giờ (`-5`), hủy nhận lớp (`-10`), dạy thử trượt lỗi GS (`-15`), thua tranh chấp (`-10`); tự gắn huy hiệu Uy tín (≥110) hoặc cảnh báo/tạm khóa nhận lớp (<40).
3. **USP 3 — Escrow VietQR + Cron SLA 48h/72h + Bảng đối soát học phí tháng minh bạch:** Sinh mã VietQR động cho cọc & hoàn cọc; Cron `@nestjs/schedule` tự động duyệt buổi sau 48h & đóng phiếu hoàn cọc sau 72h; Bảng đối soát tháng tự tính tổng buổi `CONFIRMED × hourlyRate` giúp Phụ huynh & Gia sư đối chiếu thanh toán trực tiếp không tranh cãi.
4. **USP 4 — Class Health Early-Warning Dashboard (Cảnh báo sớm nguy cơ hỏng lớp):** Tự phân loại lớp Xanh / Vàng / Đỏ dựa trên số buổi tranh chấp, rating 3 buổi gần nhất, tần suất xin nghỉ trong 14 ngày và số ngày không có buổi điểm danh.

---

## 9. Chấm điểm hiện trạng (Thang 100) & Quyết định chốt phạm vi

- **Tổng điểm hiện trạng:** **58 / 100** (Phân tích nghiệp vụ: 15/20 | Thiết kế hệ thống: 10/15 | Chất lượng code: 8/15 | CSDL: 6.5/10 | UX/UI: 7.5/10 | Kiểm thử: 1/10 | Bảo mật: 3.5/10 | Đổi mới: 6.5/10).
- **Các quyết định đã chốt cùng chủ dự án (20/12/2026):**
  1. **Quỹ thời gian thực thi:** **15 ngày**.
  2. **Mô hình dòng tiền chốt:** **Chỉ thu phí môi giới 1 lần từ tiền cọc gia sư**; phụ huynh trả học phí trực tiếp cho gia sư. Hệ thống chỉ thống kê & đối soát tổng số buổi học trong tháng và tiền học phí dự kiến giữa 2 bên (loại bỏ ví rút tiền `walletBalance` / `withdraw` / `payout` / thu tiền gia hạn gói).
  3. **Phạm vi vai trò chốt:** **Gộp gọn đúng 3 vai trò (`ADMIN`, `PARENT`, `TUTOR`)**, loại bỏ `SALES`, `ACADEMIC`, `ACCOUNTANT` và profile chuyển đổi `STUDENT` để đồng bộ 100% giữa Code, DB và Tài liệu `README.md`.
  4. **Cơ chế lưu file ảnh KYC & Biên lai:** Upload qua Multer lưu thư mục cục bộ `backend/uploads/{kyc,receipts}` (validate MIME JPG/PNG/WEBP ≤ 5MB), chỉ lưu đường dẫn tương đối vào DB.
