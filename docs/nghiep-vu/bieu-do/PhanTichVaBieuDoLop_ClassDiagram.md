# 📑 BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ CÁC LỚP (CLASS DIAGRAM)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (TUTORING CRM SYSTEM)

> **Căn cứ thiết kế:**  
> - Báo cáo đặc tả Use Case: [BieuDoVaDacTaChiTietUseCase_3Cong.md](BieuDoVaDacTaChiTietUseCase_3Cong.md) (Chuẩn hóa 53 Use Cases con nguyên tử qua 15 phân hệ)  
> - Tập hợp biểu đồ tuần tự: [BieuDoSequence_CRMGiaSu.md](BieuDoSequence_CRMGiaSu.md) (53 Biểu đồ tuần tự phân tầng 4 lớp)  
> - Cơ sở dữ liệu hiện hành: [schema.prisma](file:///f:/DO%20AN%20TOT%20NGHIEP%202026/DATN_CRM_GIA_SU/crm-gia-su/backend/prisma/schema.prisma)  
> **Phương pháp phân tích:** Mô hình phân tích 3 lớp BCE (Boundary - Control - Entity) kết hợp kiến trúc phân tầng chuẩn phần mềm doanh nghiệp (Presentation - Application - Domain - Infrastructure).

---

# MỤC LỤC TỔNG THỂ

- [PHẦN 1: TỔNG QUAN KIẾN TRÚC PHÂN TÍCH THEO MÔ HÌNH BCE](#phần-1-tổng-quan-kiến-trúc-phân-tích-theo-mô-hình-bce)
- [PHẦN 2: PHÂN TÍCH CHI TIẾT CÁC LỚP THỰC THỂ (ENTITY CLASSES - DOMAIN MODEL)](#phần-2-phân-tích-chi-tiết-các-lớp-thực-thể-entity-classes---domain-model)
  - [2.1. Nhóm Lớp Người dùng, Phân quyền & Nhân sự](#21-nhóm-lớp-người-dùng-phân-quyền--nhân-sự)
  - [2.2. Nhóm Lớp Hồ sơ Học sinh & Năng lực Gia sư](#22-nhóm-lớp-hồ-sơ-học-sinh--năng-lực-gia-sư)
  - [2.3. Nhóm Lớp Nhu cầu, Ứng tuyển & Ghép lớp](#23-nhóm-lớp-nhu-cầu-ứng-tuyển--ghép-lớp)
  - [2.4. Nhóm Lớp Vận hành Lớp học, Điểm danh & Báo nghỉ](#24-nhóm-lớp-vận-hành-lớp-học-điểm-danh--báo-nghỉ)
  - [2.5. Nhóm Lớp Tài chính Ký quỹ (Escrow) & Tranh chấp](#25-nhóm-lớp-tài-chính-ký-quỹ-escrow--tranh-chấp)
  - [2.6. Định nghĩa các Kiểu Liệt Kê (Enumerations)](#26-định-nghĩa-các-kiểu-liệt-kê-enumerations)
- [PHẦN 3: PHÂN TÍCH CHI TIẾT CÁC LỚP ĐIỀU KHIỂN (CONTROL / SERVICE CLASSES)](#phần-3-phân-tích-chi-tiết-các-lớp-điều-khiển-control--service-classes)
- [PHẦN 4: PHÂN TÍCH CHI TIẾT CÁC LỚP BIÊN (BOUNDARY CLASSES - CONTROLLERS & DTOS)](#phần-4-phân-tích-chi-tiết-các-lớp-biên-boundary-classes---controllers--dtos)
- [PHẦN 5: TẬP HỢP BIỂU ĐỒ LỚP (CLASS DIAGRAMS)](#phần-5-tập-hợp-biểu-đồ-lớp-class-diagrams)
  - [5.1. Biểu đồ gói kiến trúc phân tầng hệ thống (Package Diagram)](#51-biểu-đồ-gói-kiến-trúc-phân-tầng-hệ-thống-package-diagram)
  - [5.2. Biểu đồ lớp Thực thể Domain toàn diện (Full Domain Entity Class Diagram)](#52-biểu-đồ-lớp-thực-thể-domain-toàn-diện-full-domain-entity-class-diagram)
  - [5.3. Biểu đồ lớp BCE Phân hệ Phụ huynh (Parent Subsystem BCE Diagram)](#53-biểu-đồ-lớp-bce-phân-hệ-phụ-huynh-parent-subsystem-bce-diagram)
  - [5.4. Biểu đồ lớp BCE Phân hệ Gia sư & Tài chính Escrow (Tutor & Escrow BCE Diagram)](#54-biểu-đồ-lớp-bce-phân-hệ-gia-sư--tài-chính-escrow-tutor--escrow-bce-diagram)
  - [5.5. Biểu đồ lớp BCE Phân hệ Quản trị Admin & Trọng tài (Admin & Dispute Resolution BCE Diagram)](#55-biểu-đồ-lớp-bce-phân-hệ-quản-trị-admin--trọng-tài-admin--dispute-resolution-bce-diagram)

---

# PHẦN 1: TỔNG QUAN KIẾN TRÚC PHÂN TÍCH THEO MÔ HÌNH BCE

Hệ thống CRM Quản lý và Điều phối Gia sư được thiết kế dựa trên phương pháp phân tích hướng đối tượng với mô hình 3 thành phần **Boundary - Control - Entity (BCE)**, tương thích với kiến trúc ứng dụng web hiện đại (React SPA + NestJS Modular Monolith + PostgreSQL/Prisma):

```
       [ Actor ]
           │
           ▼
    ┌──────────────┐
    │   BOUNDARY   │   (UI Views, React Components, REST API Controllers, DTOs)
    └──────┬───────┘
           │ (calls)
           ▼
    ┌──────────────┐
    │   CONTROL    │   (NestJS Services, Domain Logic, Matching Engine, Escrow Rules)
    └──────┬───────┘
           │ (reads/writes)
           ▼
    ┌──────────────┐
    │    ENTITY    │   (Domain Models, Prisma Schemas, Relational DB Tables)
    └──────────────┘
```

1. **Boundary (Lớp Biên):**
   - Đóng vai trò là điểm tiếp xúc giữa Tác nhân bên ngoài (Người dùng, Cổng thanh toán VietQR, Cổng SMS) và Hệ thống.
   - Bao gồm các Giao diện tương tác React (`ClientPortal`, `TutorPortal`, `AdminCRM`, `MyChildren`, `TutorJobs`...), các REST Controllers tiếp nhận HTTP requests (`AuthController`, `MatchingController`, `FinanceController`...) và các lớp truyền dữ liệu (`DTOs`).
2. **Control (Lớp Điều khiển / Dịch vụ):**
   - Chứa toàn bộ quy tắc nghiệp vụ (Business Rules), điều phối luồng thực thi dữ liệu, thực hiện kiểm tra tính toàn vẹn và quản lý các giao dịch cơ sở dữ liệu phân tán (`prisma.$transaction`).
   - Độc lập với giao diện, không phụ thuộc vào cách hiển thị dữ liệu ra ngoài.
3. **Entity (Lớp Thực thể):**
   - Đại diện cho các đối tượng thông tin bền vững được lưu trữ trong cơ sở dữ liệu PostgreSQL.
   - Quản lý các thuộc tính, mối quan hệ thực thể (1-1, 1-N, N-N) và tính toàn vẹn tham chiếu.

---

# PHẦN 2: PHÂN TÍCH CHI TIẾT CÁC LỚP THỰC THỂ (ENTITY CLASSES - DOMAIN MODEL)

## 2.1. Nhóm Lớp Người dùng, Phân quyền & Nhân sự

### 1. Thực thể `User` (Tài khoản người dùng)
* **Mô tả:** Thực thể gốc quản lý danh tính, tài khoản xác thực cho tất cả các vai trò trong hệ thống.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính định danh tài khoản duy nhất |
| `phone` | `String (VarChar 20)` | `+` | Số điện thoại duy nhất dùng để đăng nhập và nhận OTP |
| `email` | `String? (VarChar 255)` | `+` | Email liên hệ (có thể null) |
| `fullName` | `String? (VarChar 100)` | `+` | Họ và tên hiển thị chung |
| `passwordHash` | `String (VarChar 255)` | `-` | Mật khẩu đã băm một chiều qua bcrypt |
| `role` | `UserRole` (Enum) | `+` | Vai trò hệ thống: `ADMIN`, `SALES`, `ACADEMIC`, `ACCOUNTANT`, `PARENT`, `TUTOR` |
| `isActive` | `Boolean` | `+` | Trạng thái tài khoản (true: hoạt động, false: bị khóa) |
| `lockReason` | `String? (Text)` | `+` | Lý do bắt buộc khi Admin khóa tài khoản (Quy tắc BR-ADM-01) |
| `lastLoginAt` | `DateTime?` | `+` | Dấu thời gian đăng nhập lần cuối |
| `createdAt` | `DateTime` | `+` | Thời gian tạo tài khoản |
| `deletedAt` | `DateTime?` | `-` | Thời gian xóa mềm (Soft delete) |

### 2. Thực thể `Staff` (Nhân sự vận hành CRM)
* **Mô tả:** Hồ sơ chi tiết của nhân viên nội bộ thuộc các phòng ban CRM.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính đồng thời là Khóa ngoại tham chiếu đến `User.id` (Quan hệ 1-1) |
| `fullName` | `String (VarChar 100)` | `+` | Họ tên nhân viên |
| `department` | `String (VarChar 50)` | `+` | Phòng ban: `SALES`, `ACADEMIC`, `ACCOUNTANT`, `ADMIN` |
| `branch` | `String? (VarChar 100)` | `+` | Chi nhánh phụ trách |
| `supervisorId` | `UUID?` | `-` | Khóa ngoại trỏ đến quản lý trực tiếp (Self-relation) |
| `isActive` | `Boolean` | `+` | Trạng thái nhân sự đang làm việc |

### 3. Thực thể `AuditLog` (Nhật ký kiểm toán hệ thống)
* **Mô tả:** Lưu vết toàn bộ các hành động nhạy cảm của Admin/Nhân viên (Khóa tài khoản, Duyệt hồ sơ, Can thiệp cọc).
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính |
| `userId` | `UUID?` | `-` | Khóa ngoại người thực hiện hành động |
| `action` | `String (VarChar 100)` | `+` | Mã hành động: `LOCK_USER`, `APPROVE_KYC`, `ARBITRATE_DISPUTE`... |
| `entityType` | `String (VarChar 50)` | `+` | Tên thực thể bị tác động: `User`, `Tutor`, `Session`, `RefundSlip` |
| `entityId` | `UUID` | `+` | ID của bản ghi bị tác động |
| `oldValue` | `Json?` | `+` | Trạng thái dữ liệu cũ |
| `newValue` | `Json?` | `+` | Trạng thái dữ liệu mới (chứa `lockReason`, verdict...) |
| `ipAddress` | `String?` | `+` | Địa chỉ IP của máy khách |
| `createdAt` | `DateTime` | `+` | Dấu thời gian ghi log |

---

## 2.2. Nhóm Lớp Hồ sơ Học sinh & Năng lực Gia sư

### 4. Thực thể `Parent` (Hồ sơ Phụ huynh)
* **Mô tả:** Lưu thông tin hành chính, địa chỉ và tiêu chí liên hệ của khách hàng phụ huynh.
* **Quan hệ:** 1-1 với `User`; 1-N với `Student`; 1-N với `TutorRequest`; 1-N với `Class`.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính trỏ đến `User.id` |
| `fullName` | `String (VarChar 100)` | `+` | Họ và tên phụ huynh |
| `address` | `String (VarChar 255)` | `+` | Địa chỉ nhà (được bảo mật, chỉ mở khóa khi gia sư nộp cọc) |
| `district` | `String (VarChar 50)` | `+` | Quận / Huyện (phục vụ lọc khoảng cách Smart Matching) |
| `province` | `String (VarChar 50)` | `+` | Tỉnh / Thành phố |
| `occupation` | `String? (VarChar 100)` | `+` | Nghề nghiệp phụ huynh |
| `contactTimePref` | `String? (VarChar 50)` | `+` | Khung giờ tiện liên hệ: `MORNING`, `AFTERNOON`, `EVENING` |
| `preferredContactMethod`| `String? (VarChar 50)` | `+` | Hình thức liên hệ: `CALL`, `ZALO`, `EMAIL` |
| `familyNotes` | `String? (Text)` | `+` | Ghi chú hoàn cảnh gia đình |

### 5. Thực thể `Student` (Hồ sơ Học sinh / Con)
* **Mô tả:** Thông tin con em được quản lý bởi phụ huynh.
* **Quan hệ:** N-1 với `Parent`; 1-N với `TutorRequest`; 1-N với `Class`; 1-N với `StudentLeave`.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính duy nhất của học sinh |
| `parentId` | `UUID` | `-` | Khóa ngoại phụ huynh quản lý |
| `fullName` | `String (VarChar 100)` | `+` | Họ và tên học sinh |
| `gender` | `String (VarChar 10)` | `+` | Giới tính: `MALE`, `FEMALE` |
| `dateOfBirth` | `DateTime (Date)` | `+` | Ngày tháng năm sinh |
| `school` | `String? (VarChar 150)` | `+` | Trường đang theo học |
| `grade` | `String? (VarChar 20)` | `+` | Khối lớp hiện tại: `Lớp 1` -> `Lớp 12` |
| `academicLevel` | `String? (VarChar 50)` | `+` | Học lực: `WEAK`, `AVERAGE`, `GOOD`, `EXCELLENT` |
| `targetGoal` | `String? (VarChar 255)` | `+` | Mục tiêu phấn đấu (Ôn thi chuyển cấp, Lấy lại gốc...) |
| `learningStyle` | `String? (VarChar 255)` | `+` | Phương pháp tiếp thu: Thị giác, Thực hành... |
| `personalityTraits` | `String? (VarChar 255)` | `+` | Tính cách của bé: Nhút nhát, Hiếu động... |
| `deletedAt` | `DateTime?` | `-` | Cờ xóa mềm |

### 6. Thực thể `Tutor` (Hồ sơ Gia sư & Điểm uy tín)
* **Mô tả:** Lưu thông tin bằng cấp, trạng thái xác thực KYC, số dư ví và điểm tín nhiệm Karma.
* **Quan hệ:** 1-1 với `User`; 1-N với `TutorSubject`, `TutorSchedule`, `TutorBankAccount`, `RefundSlip`, `Class`.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính trỏ đến `User.id` |
| `fullName` | `String (VarChar 100)` | `+` | Họ tên gia sư |
| `gender` | `String (VarChar 10)` | `+` | Giới tính |
| `dateOfBirth` | `DateTime (Date)` | `+` | Ngày sinh |
| `identityNumber` | `String (VarChar 255)` | `-` | Số CCCD/CMND mã hóa an toàn |
| `identityNumberHash` | `String (VarChar 64)` | `-` | Mã băm sha256 chống trùng lặp CCCD |
| `occupation` | `String (VarChar 100)` | `+` | Nghề nghiệp hiện tại: Sinh viên, Giáo viên tự do |
| `qualification` | `String (VarChar 255)` | `+` | Trình độ: ĐH Bách Khoa, Sư phạm... |
| `certificatesJson` | `Json?` | `+` | Chứa danh sách URL ảnh CCCD 2 mặt, Thẻ SV, Bằng cấp |
| `ratingAvg` | `Decimal(3,2)` | `+` | Điểm đánh giá trung bình (Mặc định 5.00★) |
| `walletBalance` | `Decimal(12,2)` | `+` | Số dư ví thù lao tích lũy từ các ca dạy |
| `approvalStatus` | `String (VarChar 20)` | `+` | Trạng thái KYC: `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `NEED_UPDATE` |
| `approvalNotes` | `String? (Text)` | `+` | Ghi chú phản hồi của Admin khi yêu cầu bổ sung/từ chối |
| `karmaScore` | `Int` | `+` | Điểm tín nhiệm (Khởi tạo 100; bị trừ khi vi phạm/bùng lớp) |
| `tutorType` | `TutorType` (Enum) | `+` | Phân loại gia sư: `STUDENT` (Sinh viên) hoặc `TEACHER` (Giáo viên) |

### 7. Thực thể `TutorSubject` & `TutorSchedule`
* `TutorSubject`: Lưu môn và khối lớp gia sư giảng dạy (`tutorId`, `subject`, `grade`, `isVerified`).
* `TutorSchedule`: Lưu các khung giờ rảnh trong tuần của gia sư (`tutorId`, `dayOfWeek`, `slotStart`, `slotEnd`, `isActive`).

---

## 2.3. Nhóm Lớp Nhu cầu, Ứng tuyển & Ghép lớp

### 8. Thực thể `TutorRequest` (Yêu cầu tìm gia sư)
* **Mô tả:** Đơn đặt hàng tìm gia sư của phụ huynh, quản lý toàn bộ vòng đời từ Đăng tin -> Ghép lớp -> Dạy thử -> Chốt lớp.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính đơn yêu cầu |
| `parentId` | `UUID` | `-` | Khóa ngoại phụ huynh đăng tin |
| `studentId` | `UUID` | `-` | Khóa ngoại học sinh thụ hưởng |
| `proposedTutorId` | `UUID?` | `-` | Khóa ngoại gia sư được Admin đề xuất |
| `subject` | `String (VarChar 100)` | `+` | Môn học cần dạy |
| `grade` | `String (VarChar 20)` | `+` | Khối lớp |
| `sessionsPerWeek` | `Int` | `+` | Số buổi học dự kiến mỗi tuần (N) |
| `budgetPerSession` | `Decimal(10,2)` | `+` | Mức học phí chi trả cho mỗi buổi dạy (H) |
| `depositAmount` | `Decimal(10,2)?`| `+` | Số tiền cọc cam kết gia sư phải nộp (`N * H * 1.5`) |
| `depositPaid` | `Boolean` | `+` | Cờ trạng thái gia sư đã nộp cọc thành công |
| `depositPaidAt` | `DateTime?` | `+` | Thời điểm nộp cọc |
| `trialDate` | `DateTime?` | `+` | Thời gian hẹn ca dạy thử |
| `trialCompleted` | `Boolean` | `+` | Đánh dấu đã kết thúc buổi dạy thử |
| `clientTrialPassed` | `Boolean?` | `+` | Nghiệm thu của Phụ huynh: `true` (ĐẠT), `false` (KHÔNG ĐẠT) |
| `clientTrialFeedback`| `String? (Text)` | `+` | Nhận xét chi tiết của phụ huynh sau buổi dạy thử |
| `tutorTrialNotes` | `String? (Text)` | `+` | Nhận xét của gia sư về học lực của học sinh |
| `adminTrialVerdict` | `String? (VarChar 30)`| `+` | Phán quyết của Admin: `SUCCESS`, `REFUND_100`, `SCALE_DOWN`, `FORFEIT` |
| `status` | `RequestStatus` (Enum)| `+` | Trạng thái: `NEW`, `CONSULTING`, `PUBLISHED`, `MATCHED`, `CANCELLED` |

### 9. Thực thể `ClassApplication` (Ứng tuyển nhận lớp)
* **Mô tả:** Hồ sơ nhận lớp của gia sư với đơn yêu cầu (`tutorRequestId`, `tutorId`, `status: PENDING/SHORTLISTED/REJECTED`, `coverLetter`).

---

## 2.4. Nhóm Lớp Vận hành Lớp học, Điểm danh & Báo nghỉ

### 10. Thực thể `Class` (Lớp học chính thức)
* **Mô tả:** Đại diện cho hợp đồng lớp học đang vận hành giữa Gia sư và Phụ huynh.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính lớp học |
| `tutorRequestId` | `UUID` | `-` | Khóa ngoại đơn yêu cầu gốc |
| `tutorId` | `UUID?` | `-` | Khóa ngoại gia sư phụ trách |
| `parentId` | `UUID` | `-` | Khóa ngoại phụ huynh |
| `studentId` | `UUID` | `-` | Khóa ngoại học sinh |
| `hourlyRate` | `Decimal(10,2)` | `+` | Mức học phí/buổi phụ huynh trả |
| `tutorWageRate` | `Decimal(10,2)` | `+` | Mức thù lao gia sư được hưởng sau khấu trừ |
| `remainingSessions` | `Int` | `+` | Số buổi học còn lại |
| `status` | `ClassStatus` (Enum) | `+` | Trạng thái: `OPEN`, `DEPOSIT`, `TRIAL`, `TEACHING`, `CLOSED` |

### 11. Thực thể `Session` (Ca học chi tiết / Buổi học thực tế)
* **Mô tả:** Đại diện cho từng buổi học cụ thể trong lịch trình.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính ca học |
| `classId` | `UUID` | `-` | Khóa ngoại thuộc lớp học |
| `scheduledTime` | `DateTime` | `+` | Thời gian bắt đầu theo lịch |
| `actualStart` | `DateTime?` | `+` | Thời điểm gia sư thực tế bấm điểm danh |
| `actualEnd` | `DateTime?` | `+` | Thời điểm thực tế kết thúc ca học |
| `status` | `SessionStatus` (Enum)| `+` | `SCHEDULED`, `ATTENDED`, `CONFIRMED`, `CANCELLED_BY_TUTOR`, `CANCELLED_BY_STUDENT`, `DISPUTED` |
| `tutorNotes` | `String? (Text)` | `+` | Nhật ký bài giảng & tiến độ do gia sư ghi chép |
| `parentRating` | `Int?` | `+` | Chấm sao của phụ huynh (1-5 sao) |
| `disputeReason` | `String? (Text)` | `+` | Lý do tranh chấp nếu phụ huynh khiếu nại |
| `disputeResolution` | `DisputeResolution?` | `+` | Phán quyết của Admin: `RESOLVED_CONFIRM`, `RESOLVED_CANCEL`, `RESOLVED_PARTIAL` |

### 12. Thực thể `TutorLeave`, `StudentLeave` & `DisputeEvidence`
* `TutorLeave`: Đơn xin vắng / dời lịch của gia sư (`reason`, `rescheduleSuggested`, `isLateLeave`, `status`).
* `StudentLeave`: Đơn xin nghỉ có phép của học sinh (`reason`, `parentApproved`, `isLateLeave`, `rescheduledTo`, `status`).
* `DisputeEvidence`: Tệp ảnh bằng chứng chứng minh vi phạm ca dạy do Phụ huynh/Gia sư tải lên (`sessionId`, `fileUrl`, `uploadedBy`).

---

## 2.5. Nhóm Lớp Tài chính Ký quỹ (Escrow) & Tranh chấp

### 13. Thực thể `RefundSlip` (Phiếu hoàn cọc cho Gia sư)
* **Mô tả:** Quản lý quy trình Admin giải ngân hoàn trả tiền cọc cho gia sư kèm ảnh biên lai ngân hàng minh bạch.
* **Bảng thuộc tính:**

| Thuộc tính | Kiểu dữ liệu | Phạm vi | Mô tả ý nghĩa |
| :--- | :--- | :---: | :--- |
| `id` | `UUID` | `-` | Khóa chính phiếu hoàn cọc |
| `tutorId` | `UUID` | `-` | Khóa ngoại gia sư được hoàn tiền |
| `tutorRequestId` | `UUID?` | `-` | Khóa ngoại lớp học liên quan |
| `amount` | `Decimal(12,2)` | `+` | Số tiền hoàn trả |
| `reasonType` | `String (VarChar 50)` | `+` | `TRIAL_FAIL_NO_FAULT` (Dạy thử trượt khách quan), `REDUCE_SESSIONS` (Giảm số buổi), `ADMIN_MANUAL` |
| `status` | `RefundStatus` (Enum) | `+` | `PENDING_TRANSFER`, `TRANSFERRED`, `COMPLETED`, `DISPUTED` |
| `transferTxCode` | `String?` | `+` | Mã giao dịch ngân hàng / FT code |
| `receiptImageUrl`| `String? (VarChar 500)`| `+` | URL ảnh chụp biên lai chuyển tiền từ Admin |
| `autoCompleteDeadline` | `DateTime?` | `+` | Hạn chót tự động đóng sau 72h nếu gia sư không khiếu nại |

### 14. Thực thể `Transaction` (Giao dịch tài chính hệ thống)
* **Mô tả:** Bản ghi kế toán dòng tiền 3 chiều (Tiền cọc giữ, Tiền hoàn cọc, Phí môi giới chuyển doanh thu, Tịch thu cọc).
* **Bảng thuộc tính:** `id`, `parentId`, `tutorId`, `classId`, `sessionId`, `type: TransactionType`, `amount`, `status: TransactionStatus`, `reference`, `createdAt`.

### 15. Thực thể `Review` (Đánh giá dịch vụ & Khiếu nại)
* **Mô tả:** Quản lý nhận xét của Phụ huynh về Gia sư, cờ vi phạm khiếu nại và phản hồi của Trung tâm (`rating`, `comment`, `status: VISIBLE/HIDDEN`, `adminResponse`, `isComplaint`, `complaintStatus`).

---

## 2.6. Định nghĩa các Kiểu Liệt Kê (Enumerations)

```mermaid
classDiagram
    class UserRole {
        <<enumeration>>
        ADMIN
        SALES
        ACADEMIC
        ACCOUNTANT
        PARENT
        TUTOR
    }
    class RequestStatus {
        <<enumeration>>
        NEW
        CONSULTING
        PUBLISHED
        MATCHED
        CANCELLED
    }
    class ClassStatus {
        <<enumeration>>
        OPEN
        DEPOSIT
        TRIAL
        TEACHING
        CLOSED
    }
    class SessionStatus {
        <<enumeration>>
        SCHEDULED
        ATTENDED
        CONFIRMED
        CANCELLED_BY_TUTOR
        CANCELLED_BY_STUDENT
        DISPUTED
    }
    class RefundStatus {
        <<enumeration>>
        PENDING_TRANSFER
        TRANSFERRED
        COMPLETED
        DISPUTED
    }
    class TransactionType {
        <<enumeration>>
        DEPOSIT_HELD
        DEPOSIT_REFUNDED
        FEE_CONFIRMED
        FORFEITED
        TUTOR_SALARY
        SALARY_WITHDRAWAL
    }
```

---

# PHẦN 3: PHÂN TÍCH CHI TIẾT CÁC LỚP ĐIỀU KHIỂN (CONTROL / SERVICE CLASSES)

Các lớp Điều khiển đóng vai trò hạt nhân trong việc hiện thực hóa 85 Use Case con nguyên tử của hệ thống CRM.

```mermaid
classDiagram
    class AuthService {
        +register(phone, pass, role) : User
        +verifyOtp(phone, otp) : boolean
        +login(phone, pass) : JwtTokenDto
        +forgotPassword(phone) : void
        +resetPassword(phone, otp, newPass) : boolean
        +changePassword(userId, oldPass, newPass) : boolean
        +logout(userId) : void
    }

    class StudentsService {
        +getStudentsByParentId(parentId) : Student[]
        +createStudent(parentId, dto) : Student
        +updateStudent(id, parentId, dto) : Student
        +deleteStudent(id, parentId) : boolean
    }

    class MatchingService {
        +createRequest(parentId, dto) : TutorRequest
        +cancelRequest(id, parentId) : boolean
        +runSmartMatching(requestId) : TutorMatchDto[]
        +assignProposedTutor(requestId, tutorId) : void
        +acceptProposedTutor(requestId, parentId) : void
        +rejectProposedTutor(requestId, parentId, reason) : void
        +scheduleTrial(requestId, parentId, dto) : void
        +confirmTrialSchedule(requestId, tutorId) : void
        +submitTrialFeedback(requestId, tutorId, notes) : void
        +evaluateTrial(requestId, parentId, dto) : void
        +finalizeClass(requestId, parentId, dto) : Class
    }

    class SessionService {
        +getSessionsByClass(classId, userId) : Session[]
        +markAttendance(sessionId, tutorId, dto) : Session
        +rateSession(sessionId, parentId, rating, feedback) : void
        +disputeSession(sessionId, parentId, dto) : void
        +getDisputedSessions() : Session[]
        +resolveDispute(sessionId, adminId, resolution) : void
    }

    class LeaveService {
        +requestStudentLeave(parentId, dto) : StudentLeave
        +requestTutorLeave(tutorId, dto) : TutorLeave
        +approveStudentLeave(leaveId, tutorId) : void
        +proposeReschedule(sessionId, dto) : void
    }

    class FinanceService {
        +createDepositIntent(requestId, tutorId) : VietQrDto
        +handleDepositSuccess(txData) : void
        +createRefundSlip(requestId, amount, reasonType) : RefundSlip
        +completeAdminTransfer(slipId, adminId, receiptUrl, txCode) : void
        +confirmRefundSlip(slipId, tutorId) : void
        +disputeRefundSlip(slipId, tutorId, note) : void
        +getEscrowReport(from, to) : EscrowReportDto
        +generateEscrowCsv(from, to) : Buffer
    }

    class CrmService {
        +searchUsers(query) : User[]
        +lockUser(userId, adminId, lockReason) : User
        +unlockUser(userId, adminId) : User
        +getPendingKycTutors() : Tutor[]
        +verifyTutor(tutorId, adminId, status, notes) : Tutor
        +getClass360(classId) : Class360Dto
    }
```

---

# PHẦN 4: PHÂN TÍCH CHI TIẾT CÁC LỚP BIÊN (BOUNDARY CLASSES - CONTROLLERS & DTOS)

## 4.1. Danh mục các REST API Controllers

| Tên Lớp Controller | Tuyến đường cơ sở (Base Route) | Bảo vệ phân quyền (Guards) | Nhóm chức năng phụ trách |
| :--- | :--- | :--- | :--- |
| `AuthController` | `/api/auth` | Public / `JwtAuthGuard` | Đăng ký, Đăng nhập, OTP, Quên mật khẩu, Đăng xuất |
| `StudentsController` | `/api/students` | `JwtAuthGuard`, `Roles(PARENT)` | Quản lý hồ sơ con (CRUD học sinh) |
| `MatchingController` | `/api/matching` | `JwtAuthGuard`, `Roles(PARENT, TUTOR, ADMIN)` | Yêu cầu tìm gia sư, Smart Matching, Lịch dạy thử, Chốt lớp |
| `SessionController` | `/api/sessions` | `JwtAuthGuard` | Quản lý ca học, Điểm danh, Đánh giá sao, Phân xử khiếu nại |
| `LeaveController` | `/api/leave` | `JwtAuthGuard` | Báo nghỉ học có phép, Đề xuất học bù |
| `FinanceController` | `/api/finance` | `JwtAuthGuard`, `Roles(ADMIN, TUTOR)` | Nộp cọc VietQR, Phiếu hoàn cọc, Báo cáo Escrow 3 chiều, Xuất CSV |
| `CrmController` | `/api/crm` | `JwtAuthGuard`, `Roles(ADMIN, SALES, ACADEMIC)`| Quản lý tài khoản, Khóa BR-ADM-01, Duyệt KYC, Hồ sơ 360° |

## 4.2. Danh mục các Lớp Truyền Dữ Liệu (DTOs)

```mermaid
classDiagram
    class RegisterDto {
        +String phone
        +String password
        +UserRole role
    }
    class CreateStudentDto {
        +String fullName
        +String gender
        +Date dateOfBirth
        +String school
        +String grade
        +String academicLevel
        +String targetGoal
    }
    class CreateTutorRequestDto {
        +UUID studentId
        +String subject
        +String grade
        +Int sessionsPerWeek
        +Decimal budgetPerSession
        +String tutorGenderPref
        +String learningMode
    }
    class LockUserDto {
        +String lockReason
    }
    class MarkAttendanceDto {
        +DateTime actualStart
        +DateTime actualEnd
        +String tutorNotes
        +String proofPhotoUrl
    }
    class DisputeSessionDto {
        +String disputeReason
        +String evidenceUrl
    }
    class AdminTransferRefundDto {
        +String transferTxCode
        +String receiptImageUrl
    }
```

---

# PHẦN 5: TẬP HỢP BIỂU ĐỒ LỚP (CLASS DIAGRAMS)

## 5.1. Biểu đồ gói kiến trúc phân tầng hệ thống (Package Diagram)

```mermaid
classDiagram
    direction TB

    package Presentation_Boundary {
        class React_Client_Portal
        class React_Tutor_Portal
        class React_Admin_CRM
        class REST_Controllers {
            AuthController
            StudentsController
            MatchingController
            SessionController
            LeaveController
            FinanceController
            CrmController
        }
    }

    package Application_Control {
        class AuthService
        class StudentsService
        class MatchingService
        class SessionService
        class LeaveService
        class FinanceService
        class CrmService
    }

    package Domain_Entity {
        class User
        class Parent
        class Student
        class Tutor
        class TutorSubject
        class TutorRequest
        class Class
        class Session
        class RefundSlip
        class Transaction
        class Review
        class AuditLog
    }

    package Infrastructure {
        class PrismaClient
        class PostgreSQL_Database
        class VietQR_Gateway
        class SMS_Gateway
    }

    Presentation_Boundary ..> Application_Control : HTTP Invocations (DTOs)
    Application_Control --> Domain_Entity : Orchestrates & Modifies
    Application_Control ..> Infrastructure : Prisma Queries & External APIs
```

---

## 5.2. Biểu đồ lớp Thực thể Domain toàn diện (Full Domain Entity Class Diagram)

```mermaid
classDiagram
    direction TB

    class User {
        -UUID id
        +String phone
        +String email
        +String fullName
        -String passwordHash
        +UserRole role
        +Boolean isActive
        +String lockReason
        +DateTime lastLoginAt
        +DateTime createdAt
    }

    class Parent {
        -UUID id
        +String fullName
        +String address
        +String district
        +String province
        +String occupation
        +String contactTimePref
    }

    class Student {
        -UUID id
        -UUID parentId
        +String fullName
        +String gender
        +Date dateOfBirth
        +String grade
        +String academicLevel
        +String targetGoal
    }

    class Tutor {
        -UUID id
        +String fullName
        +String gender
        +Date dateOfBirth
        -String identityNumberHash
        +String occupation
        +String qualification
        +Json certificatesJson
        +Decimal ratingAvg
        +Decimal walletBalance
        +String approvalStatus
        +Int karmaScore
    }

    class TutorSubject {
        -UUID id
        -UUID tutorId
        +String subject
        +String grade
        +Boolean isVerified
    }

    class TutorRequest {
        -UUID id
        -UUID parentId
        -UUID studentId
        -UUID proposedTutorId
        +String subject
        +String grade
        +Int sessionsPerWeek
        +Decimal budgetPerSession
        +Decimal depositAmount
        +Boolean depositPaid
        +DateTime trialDate
        +Boolean clientTrialPassed
        +RequestStatus status
    }

    class Class {
        -UUID id
        -UUID tutorRequestId
        -UUID tutorId
        -UUID parentId
        -UUID studentId
        +Decimal hourlyRate
        +Decimal tutorWageRate
        +Int remainingSessions
        +ClassStatus status
    }

    class Session {
        -UUID id
        -UUID classId
        +DateTime scheduledTime
        +DateTime actualStart
        +DateTime actualEnd
        +SessionStatus status
        +String tutorNotes
        +Int parentRating
        +String disputeReason
    }

    class TutorLeave {
        -UUID id
        -UUID sessionId
        -UUID tutorId
        +String reason
        +LeaveStatus status
        +Boolean isLateLeave
    }

    class StudentLeave {
        -UUID id
        -UUID sessionId
        -UUID studentId
        +String reason
        +LeaveStatus status
        +DateTime rescheduledTo
    }

    class RefundSlip {
        -UUID id
        -UUID tutorId
        -UUID tutorRequestId
        +Decimal amount
        +String reasonType
        +RefundStatus status
        +String transferTxCode
        +String receiptImageUrl
        +DateTime transferredAt
    }

    class Transaction {
        -UUID id
        -UUID parentId
        -UUID tutorId
        -UUID classId
        +TransactionType type
        +Decimal amount
        +TransactionStatus status
        +DateTime createdAt
    }

    class Review {
        -UUID id
        -UUID classId
        -UUID tutorId
        -UUID parentId
        +Int rating
        +String comment
        +String status
        +String adminResponse
    }

    class AuditLog {
        -UUID id
        -UUID userId
        +String action
        +String entityType
        +UUID entityId
        +Json newValue
        +DateTime createdAt
    }

    %% Relationships & Cardinalities
    User "1" -- "0..1" Parent : Profile
    User "1" -- "0..1" Tutor : Profile
    User "1" -- "0..*" AuditLog : Triggers
    Parent "1" -- "0..*" Student : Manages
    Parent "1" -- "0..*" TutorRequest : Creates
    Parent "1" -- "0..*" Class : Enrolls
    Parent "1" -- "0..*" Review : Submits

    Tutor "1" -- "0..*" TutorSubject : Has
    Tutor "1" -- "0..*" Class : Teaches
    Tutor "1" -- "0..*" RefundSlip : Receives
    Tutor "1" -- "0..*" Review : Evaluated

    Student "1" -- "0..*" TutorRequest : Belongs
    Student "1" -- "0..*" Class : Studies
    Student "1" -- "0..*" StudentLeave : Requests

    TutorRequest "1" -- "0..1" Tutor : Proposed
    TutorRequest "1" -- "0..1" Class : Transitions to
    TutorRequest "1" -- "0..*" RefundSlip : Triggers

    Class "1" *-- "0..*" Session : Composed of
    Class "1" -- "0..*" Review : Receives

    Session "1" -- "0..*" TutorLeave : Applies
    Session "1" -- "0..*" StudentLeave : Applies
    Session "1" -- "0..*" Transaction : Settles
```

---

## 5.3. Biểu đồ lớp BCE Phân hệ Phụ huynh (Parent Subsystem BCE Diagram)

```mermaid
classDiagram
    direction LR

    class ParentBoundary {
        <<boundary>>
        MyChildren_UI
        RequestTutor_UI
        ParentAttendance_UI
        StudentsController
        MatchingController
        SessionController
    }

    class ParentControl {
        <<control>>
        StudentsService
        MatchingService
        SessionService
        LeaveService
    }

    class ParentEntities {
        <<entity>>
        Parent
        Student
        TutorRequest
        Class
        Session
        StudentLeave
    }

    ParentBoundary --> ParentControl : HTTP Request DTOs
    ParentControl --> ParentEntities : Queries & Updates via Prisma
```

---

## 5.4. Biểu đồ lớp BCE Phân hệ Gia sư & Tài chính Escrow (Tutor & Escrow BCE Diagram)

```mermaid
classDiagram
    direction LR

    class TutorBoundary {
        <<boundary>>
        TutorProfile_UI
        TutorJobs_UI
        TutorAttendance_UI
        TutorTransactions_UI
        FinanceController
        SessionController
    }

    class TutorControl {
        <<control>>
        FinanceService
        SessionService
        MatchingService
        VietQR_Service
    }

    class TutorEntities {
        <<entity>>
        Tutor
        TutorSubject
        TutorBankAccount
        TutorRequest
        Class
        Session
        RefundSlip
        Transaction
    }

    TutorBoundary --> TutorControl : Submits Claims, Attendance, Escrow Confirm
    TutorControl --> TutorEntities : Manages Escrow Holds, Refunds & Karma
```

---

## 5.5. Biểu đồ lớp BCE Phân hệ Quản trị Admin & Trọng tài (Admin & Dispute Resolution BCE Diagram)

```mermaid
classDiagram
    direction LR

    class AdminBoundary {
        <<boundary>>
        AdminCRM_UI
        SalesMatching_UI
        AcademicDisputes_UI
        CrmController
        MatchingController
        FinanceController
        SessionController
    }

    class AdminControl {
        <<control>>
        CrmService
        MatchingService
        FinanceService
        SessionService
        AuditLogService
    }

    class AdminEntities {
        <<entity>>
        User
        AuditLog
        Tutor (KYC)
        TutorRequest (Kanban)
        RefundSlip (Bill Upload)
        Session (Disputed)
        Review
    }

    AdminBoundary --> AdminControl : Invokes BR-ADM-01, Smart Matching, Arbitrations
    AdminControl --> AdminEntities : Applies Verdicts, Logs Audits, Exports CSV BOM
```
