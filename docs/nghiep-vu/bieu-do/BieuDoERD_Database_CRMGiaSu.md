# 📑 BÁO CÁO THIẾT KẾ CƠ SỞ DỮ LIỆU & BIỂU ĐỒ QUAN HỆ THỰC THỂ (ERD)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (TUTORING CRM SYSTEM)

> **Căn cứ thiết kế:**  
> - Mô hình dữ liệu Prisma: [schema.prisma](file:///f:/DO%20AN%20TOT%20NGHIEP%202026/DATN_CRM_GIA_SU/crm-gia-su/backend/prisma/schema.prisma)  
> - Báo cáo đặc tả Use Case: [BieuDoVaDacTaChiTietUseCase_3Cong.md](BieuDoVaDacTaChiTietUseCase_3Cong.md) (56 Use Cases con nguyên tử)  
> - Báo cáo phân tích hệ thống: [Chuong2_PhanTichVaThietKeHeThong_NoiDungChinh.md](../Chuong2_PhanTichVaThietKeHeThong_NoiDungChinh.md)  
> **Hệ quản trị CSDL:** PostgreSQL 16 kết hợp Prisma ORM.  
> **Mục tiêu tài liệu:** Cung cấp biểu đồ ERD chuẩn quốc tế, chi tiết hóa tất cả các bảng dữ liệu, khóa chính (PK), khóa ngoại (FK), kiểu dữ liệu, các ràng buộc toàn vẹn và kèm theo bảng dữ liệu mẫu minh họa thực tế cho từng bảng.

---

# MỤC LỤC TỔNG THỂ

- [PHẦN 1: TỔNG QUAN KIẾN TRÚC DỮ LIỆU VÀ CÁC QUY ƯỚC](#phần-1-tổng-quan-kiến-trúc-dữ-liệu-và-các-quy-ước)
- [PHẦN 2: BIỂU ĐỒ ERD TỔNG THỂ TOÀN HỆ THỐNG (FULL SYSTEM ERD)](#phần-2-biểu-đồ-erd-tổng-thể-toàn-hệ-thống-full-system-erd)
- [PHẦN 3: CÁC BIỂU ĐỒ ERD PHÂN HỆ NGHIỆP VỤ (SUBSYSTEM ERD)](#phần-3-các-biểu-đồ-erd-phân-hệ-nghiệp-vụ-subsystem-erd)
  - [3.1. Phân hệ Người dùng, Xác thực & Phân quyền](#31-phân-hệ-người-dùng-xác-thực--phân-quyền)
  - [3.2. Phân hệ Nhu cầu, Ứng tuyển & Ghép lớp](#32-phân-hệ-nhu-cầu-ứng-tuyển--ghép-lớp)
  - [3.3. Phân hệ Lớp học, Điểm danh & Nghỉ bù](#33-phân-hệ-lớp-học-điểm-danh--nghỉ-bù)
  - [3.4. Phân hệ Tài chính, Tiền cọc & Hoàn cọc (Escrow & Refund)](#34-phân-hệ-tài-chính-tiền-cọc--hoàn-cọc-escrow--refund)
- [PHẦN 4: TỪ ĐIỂN DỮ LIỆU CHI TIẾT 21 BẢNG & DỮ LIỆU MẪU (DATA DICTIONARY)](#phần-4-từ-điển-dữ-liệu-chi-tiết-21-bảng--dữ-liệu-mẫu-data-dictionary)
- [PHẦN 5: RÀNG BUỘC TOÀN VẸN VÀ CÁC KIỂU LIỆT KÊ (ENUMERATIONS)](#phần-5-ràng-buộc-toàn-vẹn-và-các-kiểu-liệt-kê-enumerations)

---

# PHẦN 1: TỔNG QUAN KIẾN TRÚC DỮ LIỆU VÀ CÁC QUY ƯỚC

### 1.1. Quy chuẩn đặt tên (Naming Conventions)
* **Tên bảng vật lý trong PostgreSQL:** Sử dụng chữ thường, số nhiều, nối từ bằng dấu gạch dưới (`snake_case`), ví dụ: `users`, `parents`, `tutors`, `tutor_requests`, `class_schedules`, `refund_slips`.
* **Tên trường/cột (Columns):** Sử dụng `snake_case`, ví dụ: `full_name`, `password_hash`, `deposit_amount`, `is_active`.
* **Khóa chính (Primary Key - PK):** Toàn bộ các bảng sử dụng kiểu định danh duy nhất toàn cầu **UUID v4** (`id UUID PRIMARY KEY`) để đảm bảo an toàn, bảo mật tuyệt đối, chống tấn công đoán định ID liên tục (Enumeration Attacks).
* **Khóa ngoại (Foreign Key - FK):** Đặt theo quy tắc `<tên_thực_thể_số_ít>_id`, ví dụ: `parent_id`, `tutor_id`, `class_id`, `session_id`.
* **Trường kiểm toán (Audit Columns):** Hầu hết các bảng dữ liệu đều có sẵn 4 trường chuẩn:
  - `created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()`
  - `updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()`
  - `deleted_at TIMESTAMP WITH TIME ZONE NULL` (Phục vụ xóa mềm - Soft Delete)
  - `deleted_by UUID NULL` (Truy vết người thực hiện xóa)

### 1.2. Phân loại 21 bảng trong Cơ sở dữ liệu
Hệ thống bao gồm 21 bảng thực thể được phân thành 5 phân nhóm nghiệp vụ:
1. **Nhóm Người dùng & Phân quyền (5 bảng):** `users`, `parents`, `students`, `tutors`, `staff`.
2. **Nhóm Năng lực Gia sư & Sẵn sàng (3 bảng):** `tutor_subjects`, `tutor_schedules`, `tutor_bank_accounts`.
3. **Nhóm Nhu cầu & Điều phối Ghép lớp (2 bảng):** `tutor_requests`, `class_applications`.
4. **Nhóm Vận hành Lớp học & Điểm danh (5 bảng):** `classes`, `class_schedules`, `sessions`, `tutor_leaves`, `student_leaves`.
5. **Nhóm Tài chính, Đối soát, Khiếu nại & Giám sát (6 bảng):** `refund_slips`, `transactions`, `dispute_evidence`, `reviews`, `notifications`, `audit_logs`.

---

# PHẦN 2: BIỂU ĐỒ ERD TỔNG THỂ TOÀN HỆ THỐNG (FULL SYSTEM ERD)

Biểu đồ dưới đây thể hiện toàn bộ 21 bảng dữ liệu, cấu trúc trường, khóa chính (PK), khóa ngoại (FK) và mối quan hệ liên kết dữ liệu giữa các thực thể:

```mermaid
erDiagram
    %% ==========================================
    %% 1. NHÓM NGƯỜI DÙNG & PHÂN QUYỀN
    %% ==========================================
    USERS {
        uuid id PK "Khóa chính"
        varchar phone UK "SĐT đăng nhập"
        varchar email UK "Email liên hệ"
        varchar full_name "Họ và tên"
        varchar password_hash "Mật khẩu băm bcrypt"
        varchar role "ADMIN | PARENT | TUTOR..."
        boolean is_active "Trạng thái kích hoạt"
        text lock_reason "Lý do khóa tài khoản"
        timestamp last_login_at "Đăng nhập gần nhất"
        timestamp created_at "Thời gian tạo"
    }

    PARENTS {
        uuid id PK,FK "Trỏ về users.id (1-1)"
        varchar full_name "Họ tên phụ huynh"
        varchar address "Địa chỉ thường trú"
        varchar district "Quận / Huyện"
        varchar province "Tỉnh / Thành phố"
        varchar occupation "Nghề nghiệp"
        varchar preferred_contact_method "CALL | ZALO | EMAIL"
        text family_notes "Ghi chú gia cảnh"
    }

    STUDENTS {
        uuid id PK "Khóa chính con/học sinh"
        uuid parent_id FK "Trỏ về parents.id"
        varchar full_name "Họ tên học sinh"
        varchar gender "Nam / Nữ"
        date date_of_birth "Ngày sinh"
        varchar school "Trường đang học"
        varchar grade "Khối lớp (1-12)"
        varchar academic_level "Học lực (Yếu, TB, Khá, Giỏi)"
        varchar personality_traits "Tính cách học sinh"
        varchar target_goal "Mục tiêu học tập"
        varchar student_pin "Mã PIN con (4 số)"
    }

    TUTORS {
        uuid id PK,FK "Trỏ về users.id (1-1)"
        varchar full_name "Họ tên gia sư"
        varchar gender "Nam / Nữ"
        date date_of_birth "Ngày sinh"
        varchar identity_number "Số CCCD (mã hóa)"
        varchar identity_number_hash UK "Băm SHA-256 CCCD"
        varchar qualification "Trình độ / Bằng cấp"
        varchar tutor_type "TEACHER | STUDENT"
        decimal rating_avg "Điểm đánh giá (1.00-5.00)"
        decimal wallet_balance "Số dư ví thu nhập"
        varchar approval_status "PENDING | APPROVED | REJECTED"
        text approval_notes "Ghi chú thẩm định KYC"
        int karma_score "Điểm tín nhiệm (mặc định 100)"
    }

    STAFF {
        uuid id PK,FK "Trỏ về users.id (1-1)"
        varchar full_name "Họ tên nhân viên"
        varchar department "ADMIN | SALES | ACADEMIC | ACCOUNTANT"
        varchar branch "Chi nhánh làm việc"
        uuid supervisor_id FK "Người quản lý trực tiếp"
        boolean is_active "Đang công tác"
    }

    %% ==========================================
    %% 2. NĂNG LỰC GIA SƯ & THỜI KHÓA BIỂU
    %% ==========================================
    TUTOR_SUBJECTS {
        uuid id PK "Khóa chính"
        uuid tutor_id FK "Trỏ về tutors.id"
        varchar subject "Môn dạy (Toán, Lý, Anh...)"
        varchar grade "Khối lớp dạy (1-12)"
        boolean is_verified "Admin đã kiểm duyệt"
    }

    TUTOR_SCHEDULES {
        uuid id PK "Khóa chính"
        uuid tutor_id FK "Trỏ về tutors.id"
        int day_of_week "Thứ (2-8, 8=Chủ nhật)"
        varchar slot_start "Giờ bắt đầu (HH:mm)"
        varchar slot_end "Giờ kết thúc (HH:mm)"
        boolean is_active "Đang rảnh"
    }

    TUTOR_BANK_ACCOUNTS {
        uuid id PK "Khóa chính"
        uuid tutor_id FK "Trỏ về tutors.id"
        varchar bank_name "Tên ngân hàng"
        varchar account_holder "Chủ tài khoản"
        text account_number_encrypted "Số tài khoản (mã hóa AES)"
        boolean is_default "Tài khoản mặc định nhận tiền"
    }

    %% ==========================================
    %% 3. NHU CẦU & ĐIỀU PHỐI GHÉP LỚP
    %% ==========================================
    TUTOR_REQUESTS {
        uuid id PK "Khóa chính yêu cầu"
        uuid parent_id FK "Trỏ về parents.id"
        uuid student_id FK "Trỏ về students.id"
        uuid proposed_tutor_id FK "Gia sư được ghép"
        varchar subject "Môn học"
        varchar grade "Khối lớp"
        int sessions_per_week "Số buổi/tuần"
        decimal budget_per_session "Học phí đề xuất/buổi"
        decimal deposit_amount "Tiền cọc yêu cầu"
        boolean deposit_paid "Gia sư đã cọc VietQR"
        timestamp deposit_paid_at "Thời điểm nộp cọc"
        varchar learning_mode "OFFLINE | ONLINE"
        varchar address "Địa chỉ dạy (ẩn trước cọc)"
        boolean trial_completed "Đã dạy thử xong"
        boolean client_trial_passed "Phụ huynh đánh giá Đạt"
        text client_trial_feedback "Nhận xét của phụ huynh"
        varchar admin_trial_verdict "Phán quyết cọc của Admin"
        int final_sessions_per_week "Số buổi chốt chính thức"
        varchar status "NEW | PUBLISHED | MATCHED | CANCELLED"
    }

    CLASS_APPLICATIONS {
        uuid id PK "Khóa chính"
        uuid tutor_request_id FK "Trỏ về tutor_requests.id"
        uuid tutor_id FK "Trỏ về tutors.id"
        text coverLetter "Thư ngỏ nhận lớp"
        varchar status "PENDING | SHORTLISTED | SELECTED"
        timestamp applied_at "Thời điểm ứng tuyển"
    }

    %% ==========================================
    %% 4. VẬN HÀNH LỚP HỌC & ĐIỂM DANH
    %% ==========================================
    CLASSES {
        uuid id PK "Khóa chính lớp học"
        uuid tutor_request_id FK "Trỏ về tutor_requests.id"
        uuid tutor_id FK "Gia sư chính thức"
        uuid parent_id FK "Phụ huynh"
        uuid student_id FK "Học sinh"
        decimal hourly_rate "Học phí PH trả/buổi"
        decimal tutor_wage_rate "Lương gia sư nhận/buổi"
        int remaining_sessions "Số buổi học còn lại"
        varchar status "OPEN | DEPOSIT | TRIAL | TEACHING | CLOSED"
        text cancel_reason "Lý do đóng lớp"
    }

    CLASS_SCHEDULES {
        uuid id PK "Khóa chính"
        uuid class_id FK "Trỏ về classes.id"
        int day_of_week "Thứ dạy cố định (2-8)"
        varchar slot_start "Giờ bắt đầu (HH:mm)"
        varchar slot_end "Giờ kết thúc (HH:mm)"
        boolean is_active "Đang áp dụng"
    }

    SESSIONS {
        uuid id PK "Khóa chính ca học"
        uuid class_id FK "Trỏ về classes.id"
        timestamp scheduled_time "Thời gian dự kiến"
        timestamp actual_start "Giờ thực tế bắt đầu"
        timestamp actual_end "Giờ thực tế kết thúc"
        varchar status "SCHEDULED | ATTENDED | CONFIRMED | DISPUTED"
        text tutor_notes "Nhật ký giảng dạy của GS"
        int parent_rating "PH chấm sao (1-5)"
        text parent_feedback "PH nhận xét sau ca"
    }

    TUTOR_LEAVES {
        uuid id PK "Khóa chính"
        uuid session_id FK "Trỏ về sessions.id"
        uuid tutor_id FK "Trỏ về tutors.id"
        timestamp request_time "Thời điểm xin nghỉ"
        text reason "Lý do xin dời lịch"
        varchar status "PENDING | APPROVED | REJECTED"
        timestamp reschedule_suggested "Giờ đề xuất dạy bù"
        boolean is_late_leave "Báo trễ (<24h)"
    }

    STUDENT_LEAVES {
        uuid id PK "Khóa chính"
        uuid session_id FK "Trỏ về sessions.id"
        uuid student_id FK "Trỏ về students.id"
        timestamp request_time "Thời điểm báo nghỉ"
        text reason "Lý do nghỉ"
        varchar status "PENDING | APPROVED"
        timestamp rescheduled_to "Lịch bù đã chốt"
    }

    DISPUTE_EVIDENCE {
        uuid id PK "Khóa chính minh chứng"
        uuid session_id FK "Trỏ về sessions.id"
        varchar file_url "Đường dẫn ảnh/tài liệu"
        uuid uploaded_by FK "Trỏ về users.id"
        timestamp created_at "Thời gian nộp"
    }

    %% ==========================================
    %% 5. TÀI CHÍNH, ĐỐI SOÁT & GIÁM SÁT
    %% ==========================================
    REFUND_SLIPS {
        uuid id PK "Khóa chính phiếu hoàn cọc"
        uuid tutor_id FK "Trỏ về tutors.id"
        uuid tutor_request_id FK "Yêu cầu lớp tương ứng"
        uuid class_id FK "Lớp học tương ứng"
        decimal amount "Số tiền hoàn (VNĐ)"
        varchar reason_type "TRIAL_FAIL_NO_FAULT | REDUCE_SESSIONS"
        text reason_note "Lý do chi tiết hoàn tiền"
        varchar status "PENDING_TRANSFER | TRANSFERRED | COMPLETED"
        varchar transfer_tx_code "Mã GD ngân hàng Admin chuyển"
        varchar receipt_image_url "Ảnh chụp biên lai chuyển tiền"
        timestamp transferred_at "Admin chuyển lúc"
        timestamp confirmed_at "Gia sư bấm nhận lúc"
        timestamp auto_complete_deadline "Hạn tự động chốt (72h)"
    }

    TRANSACTIONS {
        uuid id PK "Khóa chính giao dịch"
        uuid parent_id FK "Phụ huynh liên quan"
        uuid tutor_id FK "Gia sư liên quan"
        uuid class_id FK "Lớp học liên quan"
        uuid session_id FK "Ca dạy liên quan"
        varchar type "DEPOSIT_HELD | DEPOSIT_REFUNDED | FEE_CONFIRMED"
        decimal amount "Số tiền giao dịch"
        varchar status "PENDING | SUCCESSFUL | FAILED"
        varchar reference "Mã tham chiếu ngân hàng"
        timestamp created_at "Thời gian giao dịch"
    }

    REVIEWS {
        uuid id PK "Khóa chính đánh giá"
        uuid class_id FK "Trỏ về classes.id"
        uuid tutor_id FK "Trỏ về tutors.id"
        uuid parent_id FK "Trỏ về parents.id"
        int rating "Chấm điểm sao (1-5)"
        text comment "Nội dung nhận xét"
        boolean is_complaint "Có phải khiếu nại"
        varchar complaint_status "NONE | PENDING | RESOLVED"
        text complaint_resolution "Hướng giải quyết của Admin"
    }

    NOTIFICATIONS {
        uuid id PK "Khóa chính"
        uuid user_id FK "Trỏ về users.id"
        varchar type "SESSION_CONFIRM | WALLET | DISPUTE"
        varchar title "Tiêu đề thông báo"
        text content "Nội dung thông báo"
        boolean is_read "Đã xem"
        varchar deep_link "Đường dẫn điều hướng"
    }

    AUDIT_LOGS {
        uuid id PK "Khóa chính"
        uuid user_id FK "Người thực hiện"
        varchar action "CREATE | UPDATE | DELETE | LOCK"
        varchar entity_type "Tên bảng tác động"
        uuid entity_id "ID bản ghi tác động"
        json old_value "Giá trị trước khi sửa"
        json new_value "Giá trị sau khi sửa"
        varchar ip_address "Địa chỉ IP người dùng"
    }

    %% ==========================================
    %% MỐI QUAN HỆ LIÊN THỰC THỂ (RELATIONSHIPS)
    %% ==========================================
    USERS ||--o| PARENTS : "1-1 (Kế thừa vai trò)"
    USERS ||--o| TUTORS : "1-1 (Kế thừa vai trò)"
    USERS ||--o| STAFF : "1-1 (Kế thừa vai trò)"
    USERS ||--o{ NOTIFICATIONS : "1-N (Nhận thông báo)"
    USERS ||--o{ AUDIT_LOGS : "1-N (Ghi vết kiểm toán)"
    USERS ||--o{ DISPUTE_EVIDENCE : "1-N (Tải minh chứng)"
    STAFF ||--o{ STAFF : "1-N (Cấp trên - Cấp dưới)"

    PARENTS ||--|{ STUDENTS : "1-N (Có các con)"
    PARENTS ||--o{ TUTOR_REQUESTS : "1-N (Đăng yêu cầu)"
    PARENTS ||--o{ CLASSES : "1-N (Ký hợp đồng lớp)"
    PARENTS ||--o{ REVIEWS : "1-N (Đánh giá gia sư)"
    PARENTS ||--o{ TRANSACTIONS : "1-N (Thực hiện giao dịch)"

    STUDENTS ||--o{ TUTOR_REQUESTS : "1-N (Được tìm gia sư)"
    STUDENTS ||--o{ CLASSES : "1-N (Tham gia học)"
    STUDENTS ||--o{ STUDENT_LEAVES : "1-N (Gửi đơn báo nghỉ)"

    TUTORS ||--o{ TUTOR_SUBJECTS : "1-N (Khai báo môn dạy)"
    TUTORS ||--o{ TUTOR_SCHEDULES : "1-N (Đăng ký lịch rảnh)"
    TUTORS ||--o{ TUTOR_BANK_ACCOUNTS : "1-N (Khai báo số tài khoản)"
    TUTORS ||--o{ CLASS_APPLICATIONS : "1-N (Nộp đơn ứng tuyển)"
    TUTORS ||--o{ TUTOR_REQUESTS : "0..1-N (Được chỉ định ghép)"
    TUTORS ||--o{ CLASSES : "1-N (Phụ trách giảng dạy)"
    TUTORS ||--o{ TUTOR_LEAVES : "1-N (Báo dời lịch dạy)"
    TUTORS ||--o{ REFUND_SLIPS : "1-N (Nhận phiếu hoàn cọc)"
    TUTORS ||--o{ TRANSACTIONS : "1-N (Biến động ví cọc)"
    TUTORS ||--o{ REVIEWS : "1-N (Được đánh giá)"

    TUTOR_REQUESTS ||--o{ CLASS_APPLICATIONS : "1-N (Nhận hồ sơ ứng tuyển)"
    TUTOR_REQUESTS ||--o{ CLASSES : "1-1 (Chuyển thành lớp)"
    TUTOR_REQUESTS ||--o{ REFUND_SLIPS : "0..1-N (Sinh phiếu hoàn cọc)"

    CLASSES ||--|{ CLASS_SCHEDULES : "1-N (Lịch học định kỳ)"
    CLASSES ||--|{ SESSIONS : "1-N (Các ca học cụ thể)"
    CLASSES ||--o{ REVIEWS : "1-N (Đánh giá theo lớp)"
    CLASSES ||--o{ TRANSACTIONS : "1-N (Giao dịch liên quan)"
    CLASSES ||--o{ REFUND_SLIPS : "0..1-N (Phiếu hoàn liên quan)"

    SESSIONS ||--o{ TUTOR_LEAVES : "1-N (Đơn dời lịch ca này)"
    SESSIONS ||--o{ STUDENT_LEAVES : "1-N (Đơn báo nghỉ ca này)"
    SESSIONS ||--o{ DISPUTE_EVIDENCE : "1-N (Minh chứng tranh chấp ca)"
    SESSIONS ||--o{ TRANSACTIONS : "1-N (Giao dịch ca học)"
```

---

# PHẦN 3: CÁC BIỂU ĐỒ ERD PHÂN HỆ NGHIỆP VỤ (SUBSYSTEM ERD)

Nhằm phục vụ việc trình bày chi tiết trong báo cáo chuyên đề và luận văn tốt nghiệp, hệ thống được bóc tách thành 4 phân hệ ERD nghiệp vụ trọng tâm:

### 3.1. Phân hệ Người dùng, Xác thực & Phân quyền
Mô hình mở rộng từ thực thể trung tâm `USERS` sang 3 thực thể hồ sơ con (`PARENTS`, `TUTORS`, `STAFF`) theo cấu trúc phân quyền chuyên biệt:

```mermaid
erDiagram
    USERS ||--o| PARENTS : "1-1 (Role = PARENT)"
    USERS ||--o| TUTORS : "1-1 (Role = TUTOR)"
    USERS ||--o| STAFF : "1-1 (Role = ADMIN / SALES / ACADEMIC / ACCOUNTANT)"
    PARENTS ||--|{ STUDENTS : "1-N (Quản lý hồ sơ các con)"
    STAFF ||--o{ STAFF : "1-N (Supervisor - Subordinates)"
```

### 3.2. Phân hệ Nhu cầu, Ứng tuyển & Ghép lớp
Mô hình hóa quy trình phụ huynh tạo yêu cầu tìm gia sư cho con, gia sư ứng tuyển trên sàn lớp và quản trị viên chỉ định ghép lớp:

```mermaid
erDiagram
    PARENTS ||--o{ TUTOR_REQUESTS : "Tạo yêu cầu"
    STUDENTS ||--o{ TUTOR_REQUESTS : "Được đăng tin"
    TUTORS ||--o{ CLASS_APPLICATIONS : "Ứng tuyển nhận lớp"
    TUTOR_REQUESTS ||--o{ CLASS_APPLICATIONS : "Chứa danh sách ứng tuyển"
    TUTORS ||--o{ TUTOR_REQUESTS : "Được chỉ định ghép (proposed_tutor_id)"
    TUTORS ||--o{ TUTOR_SUBJECTS : "Môn & khối lớp dạy"
    TUTORS ||--o{ TUTOR_SCHEDULES : "Khung giờ rảnh trong tuần"
```

### 3.3. Phân hệ Lớp học, Điểm danh & Nghỉ bù
Mô hình hóa quá trình lớp học chính thức vận hành, sinh lịch định kỳ, từng buổi dạy và xử lý đơn xin nghỉ/dời lịch của hai bên:

```mermaid
erDiagram
    CLASSES ||--|{ CLASS_SCHEDULES : "1-N (Lịch định kỳ: Thứ, Giờ)"
    CLASSES ||--|{ SESSIONS : "1-N (Từng ca dạy thực tế)"
    SESSIONS ||--o{ TUTOR_LEAVES : "Gia sư báo bận / dời lịch"
    SESSIONS ||--o{ STUDENT_LEAVES : "Học sinh báo nghỉ học"
    SESSIONS ||--o{ DISPUTE_EVIDENCE : "Minh chứng khiếu nại"
    CLASSES ||--o{ REVIEWS : "Đánh giá chất lượng giảng dạy"
```

### 3.4. Phân hệ Tài chính, Tiền cọc & Hoàn cọc (Escrow & Refund)
Mô hình hóa luồng nộp cọc VietQR, chuyển cọc thành doanh thu hoặc tự động sinh phiếu hoàn cọc khi dạy thử không đạt:

```mermaid
erDiagram
    TUTORS ||--o{ REFUND_SLIPS : "Nhận tiền hoàn cọc"
    TUTOR_REQUESTS ||--o{ REFUND_SLIPS : "Căn cứ sinh phiếu hoàn"
    TUTORS ||--o{ TUTOR_BANK_ACCOUNTS : "Số tài khoản nhận hoàn tiền"
    TUTORS ||--o{ TRANSACTIONS : "Sổ cái biến động tiền cọc"
    CLASSES ||--o{ TRANSACTIONS : "Giao dịch cọc gắn với lớp"
    PARENTS ||--o{ TRANSACTIONS : "Đối soát thanh toán"
```

---

# PHẦN 4: TỪ ĐIỂN DỮ LIỆU CHI TIẾT 21 BẢNG & DỮ LIỆU MẪU (DATA DICTIONARY)

Dưới đây là đặc tả chi tiết cấu trúc bảng, kiểu dữ liệu, ràng buộc và bảng dữ liệu mẫu thực tế của từng bảng trong cơ sở dữ liệu:

---

### 1. Bảng `users` (Tài khoản người dùng)
* **Tên bảng vật lý:** `users`
* **Mục đích:** Lưu trữ thông tin đăng nhập, xác thực danh tính và phân quyền chung cho toàn bộ các đối tượng trong hệ thống.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | `gen_random_uuid()` | Khóa chính định danh tài khoản duy nhất |
| 2 | `phone` | `VARCHAR(20)` | **Unique**, Not Null | - | Số điện thoại dùng đăng nhập và nhận OTP |
| 3 | `email` | `VARCHAR(255)` | **Unique**, Nullable | `NULL` | Thư điện tử liên hệ người dùng |
| 4 | `full_name` | `VARCHAR(100)` | Nullable | `NULL` | Họ và tên đầy đủ hiển thị |
| 5 | `password_hash` | `VARCHAR(255)` | Not Null | - | Mật khẩu được mã hóa an toàn bằng Bcrypt |
| 6 | `role` | `VARCHAR(20)` | Not Null | - | Vai trò: `ADMIN`, `SALES`, `PARENT`, `TUTOR` |
| 7 | `is_active` | `BOOLEAN` | Not Null | `TRUE` | Trạng thái hoạt động (False = Bị khóa) |
| 8 | `lock_reason` | `TEXT` | Nullable | `NULL` | Lý do quản trị viên khóa tài khoản |
| 9 | `last_login_at` | `TIMESTAMP` | Nullable | `NULL` | Thời điểm đăng nhập gần nhất |
| 10 | `created_at` | `TIMESTAMP` | Not Null | `NOW()` | Thời điểm khởi tạo tài khoản |

* **Dữ liệu mẫu minh họa trong bảng `users`:**

| id | phone | email | full_name | role | is_active | lock_reason |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `a011...` | `0123456789` | `admin@trungtam.vn` | Trần Văn Quyết | `ADMIN` | `TRUE` | `NULL` |
| `b022...` | `0912345678` | `cha.nguyen@gmail.com` | Nguyễn Văn Cha | `PARENT` | `TRUE` | `NULL` |
| `c033...` | `0868893137` | `tutor.dung@gmail.com` | Phan Thị Thúy Dung | `TUTOR` | `TRUE` | `NULL` |

---

### 2. Bảng `parents` (Hồ sơ phụ huynh)
* **Tên bảng vật lý:** `parents`
* **Mục đích:** Lưu trữ hồ sơ thông tin cá nhân, địa chỉ thường trú và thói quen liên lạc của phụ huynh.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK, FK**, Not Null | - | Trỏ về `users.id` (Mối quan hệ 1-1) |
| 2 | `full_name` | `VARCHAR(100)` | Not Null | - | Họ tên phụ huynh đại diện gia đình |
| 3 | `address` | `VARCHAR(255)` | Not Null | - | Địa chỉ số nhà, ngõ ngách, tên đường |
| 4 | `district` | `VARCHAR(50)` | Not Null | - | Quận / Huyện (ví dụ: Cầu Giấy, Đống Đa) |
| 5 | `province` | `VARCHAR(50)` | Not Null | - | Tỉnh / Thành phố (Hà Nội, TP.HCM) |
| 6 | `occupation` | `VARCHAR(100)` | Nullable | `NULL` | Nghề nghiệp của phụ huynh |
| 7 | `preferred_contact_method`| `VARCHAR(50)` | Nullable | `'CALL'` | Kênh liên hệ ưu tiên: `CALL`, `ZALO`, `EMAIL` |
| 8 | `family_notes` | `TEXT` | Nullable | `NULL` | Ghi chú hoàn cảnh gia đình hoặc lưu ý |

* **Dữ liệu mẫu minh họa trong bảng `parents`:**

| id (FK) | full_name | address | district | province | preferred_contact_method |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `b022...` | Nguyễn Văn Cha | 128 Xuân Thủy | Cầu Giấy | Hà Nội | `ZALO` |
| `b023...` | Lê Thị Mẹ | 45 Nguyễn Trãi | Thanh Xuân | Hà Nội | `CALL` |

---

### 3. Bảng `students` (Hồ sơ học sinh / con)
* **Tên bảng vật lý:** `students`
* **Mục đích:** Quản lý thông tin từng người con trong gia đình phục vụ việc đăng ký tìm gia sư.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | `gen_random_uuid()` | Khóa chính định danh học sinh |
| 2 | `parent_id` | `UUID` | **FK**, Not Null | - | Khóa ngoại trỏ về `parents.id` |
| 3 | `full_name` | `VARCHAR(100)` | Not Null | - | Họ và tên của con |
| 4 | `gender` | `VARCHAR(10)` | Not Null | - | Giới tính: `NAM`, `NỮ` |
| 5 | `date_of_birth` | `DATE` | Not Null | - | Ngày tháng năm sinh của học sinh |
| 6 | `school` | `VARCHAR(150)` | Nullable | `NULL` | Trường học hiện tại của con |
| 7 | `grade` | `VARCHAR(20)` | Not Null | - | Khối lớp: `Lớp 9`, `Lớp 12`,... |
| 8 | `academic_level`| `VARCHAR(50)` | Nullable | `NULL` | Lực học: `YẾU`, `TRUNG_BÌNH`, `KHÁ`, `GIỎI` |
| 9 | `personality_traits`| `VARCHAR(255)`| Nullable | `NULL` | Tính cách: Mất gốc, nhút nhát, hiếu động |
| 10 | `target_goal` | `VARCHAR(255)` | Nullable | `NULL` | Mục tiêu: Thi đỗ Chuyên Sư Phạm, ĐH Bách Khoa |
| 11 | `student_pin` | `VARCHAR(10)` | Nullable | `NULL` | Mã PIN con (dành cho con tự xem lịch) |

* **Dữ liệu mẫu minh họa trong bảng `students`:**

| id | parent_id (FK) | full_name | grade | academic_level | personality_traits | target_goal |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `s101...` | `b022...` | Nguyễn Minh Đức | Lớp 9 | Trung Bình | Mất gốc hình học, nhút nhát | Thi vào 10 THPT Yên Hòa |
| `s102...` | `b022...` | Nguyễn Thùy Chi | Lớp 5 | Khá | Hiếu động, cần rèn chữ | Chuyển cấp C2 Cầu Giấy |

---

### 4. Bảng `tutors` (Hồ sơ năng lực gia sư)
* **Tên bảng vật lý:** `tutors`
* **Mục đích:** Lưu trữ hồ sơ năng lực, chứng thực KYC CCCD, điểm tín nhiệm và ví thu nhập của gia sư.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK, FK**, Not Null | - | Trỏ về `users.id` (Mối quan hệ 1-1) |
| 2 | `full_name` | `VARCHAR(100)` | Not Null | - | Họ tên thật của gia sư |
| 3 | `gender` | `VARCHAR(10)` | Not Null | - | Giới tính: Nam / Nữ |
| 4 | `date_of_birth` | `DATE` | Not Null | - | Ngày sinh |
| 5 | `identity_number` | `VARCHAR(255)` | Not Null | - | Số CCCD (lưu trữ mã hóa bảo mật) |
| 6 | `identity_number_hash`| `VARCHAR(64)` | **Unique**, Not Null| - | Băm SHA-256 CCCD để chống trùng lặp |
| 7 | `qualification` | `VARCHAR(255)` | Not Null | - | Bằng cấp/Trường: ĐH Sư Phạm Hà Nội |
| 8 | `tutor_type` | `VARCHAR(20)` | Not Null | `'STUDENT'` | Loại gia sư: `STUDENT` hoặc `TEACHER` |
| 9 | `rating_avg` | `DECIMAL(3,2)` | Not Null | `5.00` | Điểm đánh giá trung bình sao (1.00 - 5.00) |
| 10 | `wallet_balance` | `DECIMAL(12,2)`| Not Null | `0.00` | Số dư ví thu nhập gia sư (VNĐ) |
| 11 | `approval_status` | `VARCHAR(20)` | Not Null | `'PENDING'` | Trạng thái duyệt KYC: `APPROVED`, `REJECTED` |
| 12 | `approval_notes` | `TEXT` | Nullable | `NULL` | Lời nhắn Admin khi duyệt/yêu cầu bổ sung |
| 13 | `karma_score` | `INT` | Not Null | `100` | Điểm uy tín cam kết (Bỏ dạy bị trừ điểm) |

* **Dữ liệu mẫu minh họa trong bảng `tutors`:**

| id (FK) | full_name | qualification | tutor_type | rating_avg | approval_status | karma_score |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| `c033...` | Phan Thị Thúy Dung | Sư Phạm Toán - ĐHSPHN | `TEACHER` | 4.95 | `APPROVED` | 100 |
| `c034...` | Lê Hữu Trúc | ĐH Bách Khoa Hà Nội | `STUDENT` | 5.00 | `APPROVED` | 95 |

---

### 5. Bảng `staff` (Nhân sự nội bộ trung tâm)
* **Tên bảng vật lý:** `staff`
* **Mục đích:** Quản lý danh sách và phòng ban của nhân viên trung tâm (Admin, Tư vấn, Học vụ, Kế toán).
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK, FK**, Not Null | - | Trỏ về `users.id` (1-1) |
| 2 | `full_name` | `VARCHAR(100)` | Not Null | - | Họ tên cán bộ nhân viên |
| 3 | `department` | `VARCHAR(50)` | Not Null | - | Phòng ban: `ADMIN`, `SALES`, `ACADEMIC`, `ACCOUNTANT` |
| 4 | `branch` | `VARCHAR(100)` | Nullable | `NULL` | Chi nhánh quản lý |
| 5 | `supervisor_id` | `UUID` | **FK**, Nullable | `NULL` | Trỏ về `staff.id` của người quản lý trực tiếp |
| 6 | `is_active` | `BOOLEAN` | Not Null | `TRUE` | Trạng thái đang công tác |

* **Dữ liệu mẫu minh họa trong bảng `staff`:**

| id (FK) | full_name | department | branch | supervisor_id (FK) |
| :--- | :--- | :--- | :--- | :--- |
| `a011...` | Trần Văn Quyết | `ADMIN` | Trụ sở Hà Nội | `NULL` |
| `a012...` | Nguyễn Thị Thảo | `SALES` | Trụ sở Hà Nội | `a011...` |

---

### 6. Bảng `tutor_subjects` (Môn học và khối lớp gia sư nhận dạy)
* **Tên bảng vật lý:** `tutor_subjects`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính bản ghi môn dạy |
| 2 | `tutor_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `tutors.id` |
| 3 | `subject` | `VARCHAR(100)` | Not Null | Tên môn: Toán, Vật lý, Hóa học, Tiếng Anh |
| 4 | `grade` | `VARCHAR(20)` | Not Null | Khối lớp: Lớp 10, Lớp 11, Lớp 12, Luyện thi ĐH |
| 5 | `is_verified` | `BOOLEAN` | Not Null | Trung tâm đã xác minh bằng cấp môn này chưa |

* **Dữ liệu mẫu minh họa trong bảng `tutor_subjects`:**

| id | tutor_id (FK) | subject | grade | is_verified |
| :--- | :--- | :--- | :--- | :---: |
| `ts01...` | `c033...` | Toán | Lớp 12 | `TRUE` |
| `ts02...` | `c033...` | Toán | Luyện thi ĐH | `TRUE` |

---

### 7. Bảng `tutor_schedules` (Lịch rảnh của gia sư)
* **Tên bảng vật lý:** `tutor_schedules`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính khung giờ rảnh |
| 2 | `tutor_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `tutors.id` |
| 3 | `day_of_week` | `INT` | Not Null | Ngày trong tuần: 2 (Thứ 2) đến 8 (Chủ nhật) |
| 4 | `slot_start` | `VARCHAR(10)` | Not Null | Giờ bắt đầu rảnh (ví dụ: "18:00") |
| 5 | `slot_end` | `VARCHAR(10)` | Not Null | Giờ kết thúc rảnh (ví dụ: "20:00") |
| 6 | `is_active` | `BOOLEAN` | Not Null | Khung giờ đang có hiệu lực |

---

### 8. Bảng `tutor_bank_accounts` (Tài khoản ngân hàng gia sư)
* **Tên bảng vật lý:** `tutor_bank_accounts`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính tài khoản ngân hàng |
| 2 | `tutor_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `tutors.id` |
| 3 | `bank_name` | `VARCHAR(100)` | Not Null | Tên ngân hàng (MB Bank, Vietcombank, Techcombank) |
| 4 | `account_holder`| `VARCHAR(100)` | Not Null | Họ tên chủ tài khoản (in hoa không dấu) |
| 5 | `account_number_encrypted`| `TEXT` | Not Null | Số tài khoản ngân hàng (mã hóa an toàn) |
| 6 | `is_default` | `BOOLEAN` | Not Null | Tài khoản chính nhận tiền hoàn cọc |

---

### 9. Bảng `tutor_requests` (Yêu cầu tìm gia sư)
* **Tên bảng vật lý:** `tutor_requests`
* **Mục đích:** Trung tâm điều phối lưu trữ toàn bộ yêu cầu tìm gia sư của phụ huynh, theo dõi quá trình ghép lớp, nộp cọc VietQR và kết quả dạy thử.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | `gen_random_uuid()` | Khóa chính yêu cầu tìm gia sư |
| 2 | `parent_id` | `UUID` | **FK**, Not Null | - | Trỏ về `parents.id` |
| 3 | `student_id` | `UUID` | **FK**, Not Null | - | Trỏ về `students.id` |
| 4 | `proposed_tutor_id`| `UUID` | **FK**, Nullable | `NULL` | Gia sư được Admin chọn ghép |
| 5 | `subject` | `VARCHAR(100)` | Not Null | - | Môn học cần tìm (Toán, Anh, Hóa) |
| 6 | `grade` | `VARCHAR(20)` | Not Null | - | Khối lớp (Lớp 9, Lớp 12) |
| 7 | `sessions_per_week`| `INT` | Not Null | `2` | Số buổi học trên 1 tuần |
| 8 | `budget_per_session`| `DECIMAL(10,2)`| Not Null | - | Mức học phí thỏa thuận/buổi (VNĐ) |
| 9 | `deposit_amount` | `DECIMAL(10,2)`| Nullable | - | Số tiền cọc cam kết gia sư phải nộp |
| 10 | `deposit_paid` | `BOOLEAN` | Not Null | `FALSE` | Đã nhận cọc VietQR thành công chưa |
| 11 | `deposit_paid_at`| `TIMESTAMP` | Nullable | `NULL` | Thời điểm quét mã nộp cọc thành công |
| 12 | `learning_mode` | `VARCHAR(20)` | Nullable | `'OFFLINE'` | Hình thức: `OFFLINE` hoặc `ONLINE` |
| 13 | `address` | `VARCHAR(255)` | Nullable | `NULL` | Địa chỉ nhà (Ẩn trước khi nộp cọc) |
| 14 | `trial_completed`| `BOOLEAN` | Not Null | `FALSE` | Đã hoàn thành buổi dạy thử chưa |
| 15 | `client_trial_passed`| `BOOLEAN` | Nullable | `NULL` | Đánh giá PH: `TRUE` (Đạt), `FALSE` (Trượt) |
| 16 | `client_trial_feedback`| `TEXT` | Nullable | `NULL` | Ý kiến phản hồi của phụ huynh |
| 17 | `admin_trial_verdict`| `VARCHAR(30)` | Nullable | `NULL` | Phán quyết: `CONFIRM_FEE`, `REFUND_100` |
| 18 | `final_sessions_per_week`| `INT` | Nullable | `NULL` | Số buổi chốt thực tế sau dạy thử |
| 19 | `status` | `VARCHAR(20)` | Not Null | `'NEW'` | Trạng thái: `NEW`, `MATCHED`, `CANCELLED` |

* **Dữ liệu mẫu minh họa trong bảng `tutor_requests`:**

| id | parent_id | student_id | subject | grade | sessions_per_week | deposit_amount | deposit_paid | status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `req01...`| `b022...` | `s101...` | Toán | Lớp 9 | 3 | 750,000 | `TRUE` | `MATCHED` |
| `req02...`| `b022...` | `s102...` | Tiếng Anh | Lớp 5 | 2 | 500,000 | `FALSE` | `NEW` |

---

### 10. Bảng `class_applications` (Đơn ứng tuyển nhận lớp)
* **Tên bảng vật lý:** `class_applications`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính đơn ứng tuyển |
| 2 | `tutor_request_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `tutor_requests.id` |
| 3 | `tutor_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `tutors.id` |
| 4 | `cover_letter` | `TEXT` | Nullable | Thư giới thiệu bản thân của gia sư |
| 5 | `status` | `VARCHAR(20)` | Not Null | Trạng thái: `PENDING`, `SHORTLISTED`, `SELECTED` |
| 6 | `applied_at` | `TIMESTAMP` | Not Null | Thời điểm nộp đơn ứng tuyển |

---

### 11. Bảng `classes` (Lớp học chính thức)
* **Tên bảng vật lý:** `classes`
* **Mục đích:** Lưu trữ thông tin hợp đồng lớp học chính thức sau khi buổi dạy thử đạt kết quả tốt.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính lớp học |
| 2 | `tutor_request_id` | `UUID` | **FK**, Not Null | Trỏ về yêu cầu tìm gia sư gốc |
| 3 | `tutor_id` | `UUID` | **FK**, Nullable | Trỏ về gia sư chính thức phụ trách |
| 4 | `parent_id` | `UUID` | **FK**, Not Null | Trỏ về phụ huynh thanh toán học phí |
| 5 | `student_id` | `UUID` | **FK**, Not Null | Trỏ về học sinh theo học |
| 6 | `hourly_rate` | `DECIMAL(10,2)`| Not Null | Mức học phí phụ huynh trả/buổi (VNĐ) |
| 7 | `tutor_wage_rate` | `DECIMAL(10,2)`| Not Null | Lương gia sư nhận/buổi (VNĐ) |
| 8 | `remaining_sessions`| `INT` | Not Null | Số buổi học còn lại trong chu kỳ đóng phí |
| 9 | `status` | `VARCHAR(20)` | Not Null | `OPEN`, `TRIAL`, `TEACHING`, `CLOSED` |
| 10 | `cancel_reason` | `TEXT` | Nullable | Lý do dừng lớp nếu bị hủy giữa chừng |

* **Dữ liệu mẫu minh họa trong bảng `classes`:**

| id | tutor_id | parent_id | student_id | hourly_rate | tutor_wage_rate | status |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `cls01...` | `c033...` | `b022...` | `s101...` | 250,000 | 250,000 | `TEACHING` |

---

### 12. Bảng `class_schedules` (Thời khóa biểu định kỳ lớp học)
* **Tên bảng vật lý:** `class_schedules`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính lịch định kỳ |
| 2 | `class_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `classes.id` |
| 3 | `day_of_week` | `INT` | Not Null | Thứ học cố định: 2, 4, 6 (Thứ 2, 4, 6) |
| 4 | `slot_start` | `VARCHAR(10)` | Not Null | Giờ bắt đầu học (ví dụ: "19:00") |
| 5 | `slot_end` | `VARCHAR(10)` | Not Null | Giờ kết thúc học (ví dụ: "21:00") |
| 6 | `is_active` | `BOOLEAN` | Not Null | Lịch đang được áp dụng |

---

### 13. Bảng `sessions` (Buổi học / Ca dạy chi tiết)
* **Tên bảng vật lý:** `sessions`
* **Mục đích:** Lưu vết từng ca dạy cụ thể trong thực tế, phục vụ việc điểm danh, ghi nhận xét, chấm sao và quyết toán lương.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính buổi học |
| 2 | `class_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `classes.id` |
| 3 | `scheduled_time` | `TIMESTAMP` | Not Null | Thời điểm dự kiến học |
| 4 | `actual_start` | `TIMESTAMP` | Nullable | Thời gian thực tế gia sư bắt đầu dạy |
| 5 | `actual_end` | `TIMESTAMP` | Nullable | Thời gian thực tế gia sư kết thúc dạy |
| 6 | `status` | `VARCHAR(20)` | Not Null | `SCHEDULED`, `ATTENDED`, `CONFIRMED`, `DISPUTED` |
| 7 | `tutor_notes` | `TEXT` | Nullable | Nhật ký: Kiến thức đã dạy, thái độ học tập |
| 8 | `parent_rating` | `INT` | Nullable | Chấm điểm sao của phụ huynh (1-5) |
| 9 | `parent_feedback`| `TEXT` | Nullable | Nhận xét phản hồi của phụ huynh sau ca học |

---

### 14. Bảng `tutor_leaves` (Đơn báo bận / dời lịch dạy của gia sư)
* **Tên bảng vật lý:** `tutor_leaves`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính đơn báo bận |
| 2 | `session_id` | `UUID` | **FK**, Not Null | Buổi học xin nghỉ |
| 3 | `tutor_id` | `UUID` | **FK**, Not Null | Gia sư gửi yêu cầu |
| 4 | `request_time` | `TIMESTAMP` | Not Null | Thời điểm gửi đơn |
| 5 | `reason` | `TEXT` | Not Null | Lý do xin dời lịch (trùng lịch thi, việc bận) |
| 6 | `status` | `VARCHAR(20)` | Not Null | `PENDING`, `APPROVED`, `REJECTED` |
| 7 | `reschedule_suggested`| `TIMESTAMP` | Nullable | Khung giờ đề xuất dạy bù |
| 8 | `is_late_leave` | `BOOLEAN` | Not Null | Báo gấp dưới 24 giờ (bị ghi vết) |

---

### 15. Bảng `student_leaves` (Đơn báo nghỉ học của học sinh)
* **Tên bảng vật lý:** `student_leaves`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính đơn báo nghỉ |
| 2 | `session_id` | `UUID` | **FK**, Not Null | Buổi học xin nghỉ |
| 3 | `student_id` | `UUID` | **FK**, Not Null | Học sinh xin nghỉ |
| 4 | `request_time` | `TIMESTAMP` | Not Null | Thời điểm gửi thông báo |
| 5 | `reason` | `TEXT` | Not Null | Lý do (sốt, bận việc trường) |
| 6 | `status` | `VARCHAR(20)` | Not Null | `PENDING`, `APPROVED` |
| 7 | `rescheduled_to` | `TIMESTAMP` | Nullable | Lịch học bù phụ huynh và gia sư đã thống nhất |

---

### 16. Bảng `dispute_evidence` (Minh chứng khiếu nại ca dạy)
* **Tên bảng vật lý:** `dispute_evidence`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính minh chứng tranh chấp |
| 2 | `session_id` | `UUID` | **FK**, Not Null | Buổi học xảy ra tranh chấp |
| 3 | `file_url` | `VARCHAR(500)` | Not Null | Link ảnh chụp màn hình tin nhắn hoặc biên bản |
| 4 | `uploaded_by` | `UUID` | **FK**, Not Null | Người tải minh chứng lên (trỏ về `users.id`) |
| 5 | `created_at` | `TIMESTAMP` | Not Null | Thời điểm nộp minh chứng |

---

### 17. Bảng `refund_slips` (Phiếu hoàn cọc cho gia sư)
* **Tên bảng vật lý:** `refund_slips`
* **Mục đích:** Quản lý toàn bộ quy trình hoàn cọc cho gia sư khi dạy thử không đạt (không do lỗi gia sư) hoặc phụ huynh giảm số buổi học.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Giá trị mặc định | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | `gen_random_uuid()` | Khóa chính phiếu hoàn cọc |
| 2 | `tutor_id` | `UUID` | **FK**, Not Null | - | Khóa ngoại trỏ về `tutors.id` |
| 3 | `tutor_request_id`| `UUID` | **FK**, Nullable | `NULL` | Trỏ về yêu cầu lớp học gốc |
| 4 | `class_id` | `UUID` | **FK**, Nullable | `NULL` | Trỏ về lớp học tương ứng |
| 5 | `amount` | `DECIMAL(12,2)`| Not Null | - | Số tiền cọc cần hoàn trả (VNĐ) |
| 6 | `reason_type` | `VARCHAR(50)` | Not Null | - | `TRIAL_FAIL_NO_FAULT`, `REDUCE_SESSIONS` |
| 7 | `reason_note` | `TEXT` | Nullable | `NULL` | Diễn giải chi tiết lý do xét duyệt hoàn cọc |
| 8 | `status` | `VARCHAR(20)` | Not Null | `'PENDING'` | `PENDING_TRANSFER`, `TRANSFERRED`, `COMPLETED` |
| 9 | `bank_name` | `VARCHAR(100)` | Nullable | `NULL` | Tên ngân hàng nhận của gia sư |
| 10 | `account_holder`| `VARCHAR(100)` | Nullable | `NULL` | Họ tên chủ tài khoản thụ hưởng |
| 11 | `account_number`| `VARCHAR(100)` | Nullable | `NULL` | Số tài khoản ngân hàng thụ hưởng |
| 12 | `transfer_tx_code`| `VARCHAR(100)`| Nullable | `NULL` | Mã giao dịch ngân hàng Admin thực hiện |
| 13 | `receipt_image_url`| `VARCHAR(500)`| Nullable | `NULL` | Ảnh chụp biên lai chuyển khoản ngân hàng |
| 14 | `transferred_at`| `TIMESTAMP` | Nullable | `NULL` | Thời điểm Kế toán thực hiện chuyển tiền |
| 15 | `confirmed_at` | `TIMESTAMP` | Nullable | `NULL` | Thời điểm gia sư bấm "Xác nhận đã nhận" |
| 16 | `auto_complete_deadline`| `TIMESTAMP`| Nullable| `NULL` | Hạn chót tự động hoàn tất nếu không khiếu nại (72h) |

* **Dữ liệu mẫu minh họa trong bảng `refund_slips`:**

| id | tutor_id | amount | reason_type | status | transfer_tx_code | receipt_image_url |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `ref01...` | `c033...` | 500,000 | `TRIAL_FAIL_NO_FAULT` | `COMPLETED` | `FT261023984712` | `/uploads/receipts/rec01.jpg` |
| `ref02...` | `c034...` | 250,000 | `REDUCE_SESSIONS` | `TRANSFERRED` | `FT261023119823` | `/uploads/receipts/rec02.jpg` |

---

### 18. Bảng `transactions` (Lịch sử giao dịch tài chính & ví cọc)
* **Tên bảng vật lý:** `transactions`
* **Mục đích:** Sổ cái ghi nhận toàn bộ biến động tài chính (nộp cọc, hoàn cọc, ghi nhận doanh thu trung tâm).
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính giao dịch |
| 2 | `parent_id` | `UUID` | **FK**, Nullable | Phụ huynh liên quan (nếu có) |
| 3 | `tutor_id` | `UUID` | **FK**, Nullable | Gia sư nộp cọc hoặc nhận hoàn |
| 4 | `class_id` | `UUID` | **FK**, Nullable | Lớp học liên quan |
| 5 | `type` | `VARCHAR(30)` | Not Null | `DEPOSIT_HELD`, `DEPOSIT_REFUNDED`, `FEE_CONFIRMED` |
| 6 | `amount` | `DECIMAL(12,2)`| Not Null | Số tiền phát sinh giao dịch (VNĐ) |
| 7 | `status` | `VARCHAR(20)` | Not Null | `PENDING`, `SUCCESSFUL`, `FAILED` |
| 8 | `reference` | `VARCHAR(100)` | Nullable | Mã đối soát ngân hàng (VietQR Ref Code) |
| 9 | `created_at` | `TIMESTAMP` | Not Null | Thời điểm phát sinh giao dịch |

---

### 19. Bảng `reviews` (Đánh giá chất lượng và phản hồi)
* **Tên bảng vật lý:** `reviews`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính đánh giá |
| 2 | `class_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `classes.id` |
| 3 | `tutor_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `tutors.id` |
| 4 | `parent_id` | `UUID` | **FK**, Not Null | Khóa ngoại trỏ về `parents.id` |
| 5 | `rating` | `INT` | Not Null | Chấm điểm sao từ 1 đến 5 sao |
| 6 | `comment` | `TEXT` | Nullable | Lời nhận xét chi tiết của phụ huynh |
| 7 | `status` | `VARCHAR(20)` | Not Null | Trạng thái hiển thị: `VISIBLE`, `HIDDEN` |
| 8 | `is_complaint` | `BOOLEAN` | Not Null | Đánh giá này có phải là khiếu nại |
| 9 | `complaint_status`| `VARCHAR(20)` | Not Null | `NONE`, `PENDING`, `RESOLVED` |
| 10 | `complaint_resolution`| `TEXT` | Nullable | Kết luận giải quyết của cán bộ Học vụ |

---

### 20. Bảng `notifications` (Hệ thống thông báo đẩy)
* **Tên bảng vật lý:** `notifications`
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính thông báo |
| 2 | `user_id` | `UUID` | **FK**, Not Null | Người nhận thông báo (trỏ về `users.id`) |
| 3 | `type` | `VARCHAR(50)` | Not Null | Loại thông báo: `SESSION_CONFIRM`, `WALLET`, `CLASS` |
| 4 | `title` | `VARCHAR(200)` | Not Null | Tiêu đề thông báo ngắn gọn |
| 5 | `content` | `TEXT` | Not Null | Nội dung chi tiết thông báo |
| 6 | `is_read` | `BOOLEAN` | Not Null | Đã đọc (`TRUE`) / Chưa đọc (`FALSE`) |
| 7 | `deep_link` | `VARCHAR(500)` | Nullable | Đường dẫn liên kết khi người dùng bấm vào |
| 8 | `created_at` | `TIMESTAMP` | Not Null | Thời điểm gửi thông báo |

---

### 21. Bảng `audit_logs` (Nhật ký kiểm toán truy vết hệ thống)
* **Tên bảng vật lý:** `audit_logs`
* **Mục đích:** Ghi lại mọi hành động nhạy cảm của người dùng và nhân viên phục vụ công tác thanh tra, bảo mật.
* **Cấu trúc trường dữ liệu:**

| STT | Tên cột (Column) | Kiểu dữ liệu | Ràng buộc | Diễn giải nghiệp vụ |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `id` | `UUID` | **PK**, Not Null | Khóa chính nhật ký |
| 2 | `user_id` | `UUID` | **FK**, Nullable | Người thực hiện thao tác (trỏ về `users.id`) |
| 3 | `action` | `VARCHAR(100)` | Not Null | Hành động: `CREATE_REQUEST`, `LOCK_USER`, `REFUND` |
| 4 | `entity_type` | `VARCHAR(50)` | Not Null | Tên bảng dữ liệu bị tác động |
| 5 | `entity_id` | `UUID` | Not Null | ID của bản ghi bị tác động |
| 6 | `old_value` | `JSON` | Nullable | Bản chụp dữ liệu trước khi thay đổi |
| 7 | `new_value` | `JSON` | Nullable | Bản chụp dữ liệu sau khi thay đổi |
| 8 | `ip_address` | `VARCHAR(45)` | Nullable | Địa chỉ IP của máy thực hiện thao tác |
| 9 | `created_at` | `TIMESTAMP` | Not Null | Thời điểm ghi nhận thao tác |

---

# PHẦN 5: RÀNG BUỘC TOÀN VẸN VÀ CÁC KIỂU LIỆT KÊ (ENUMERATIONS)

### 5.1. Định nghĩa các kiểu liệt kê nghiệp vụ (Enums)
Các trường trạng thái trong hệ thống được quản lý thông qua các Enum nghiêm ngặt để đảm bảo tính nhất quán của dữ liệu:
1. **`UserRole`:** `ADMIN`, `SALES`, `ACADEMIC`, `ACCOUNTANT`, `PARENT`, `TUTOR`.
2. **`RequestStatus`:** `NEW` (Mới tạo), `CONSULTING` (Đang tư vấn), `PUBLISHED` (Đã lên sàn), `MATCHED` (Đã ghép), `CANCELLED` (Đã hủy).
3. **`ApplicationStatus`:** `PENDING` (Chờ xét), `SHORTLISTED` (Được chọn danh sách ngắn), `SELECTED_FOR_TRIAL` (Chọn dạy thử), `REJECTED` (Từ chối).
4. **`ClassStatus`:** `OPEN` (Đang tuyển), `DEPOSIT` (Chờ nộp cọc), `TRIAL` (Đang dạy thử), `TEACHING` (Học chính thức), `CLOSED` (Đóng lớp).
5. **`SessionStatus`:** `SCHEDULED` (Lên lịch), `ATTENDED` (Đã dạy), `CONFIRMED` (Đã xác nhận), `CANCELLED_BY_TUTOR`, `CANCELLED_BY_STUDENT`, `DISPUTED` (Khiếu nại).
6. **`RefundStatus`:** `PENDING_TRANSFER` (Chờ Kế toán chuyển), `TRANSFERRED` (Đã chuyển kèm biên lai), `COMPLETED` (Gia sư đã xác nhận), `DISPUTED` (Có khiếu nại).
7. **`TransactionType`:** `DEPOSIT_HELD` (Cọc giữ), `DEPOSIT_REFUNDED` (Hoàn cọc), `FEE_CONFIRMED` (Phí dịch vụ chuyển doanh thu), `FORFEITED` (Tịch thu cọc vi phạm).

### 5.2. Các quy tắc ràng buộc toàn vẹn dữ liệu chính
1. **Ràng buộc khóa chính và khóa ngoại:** Mọi bản ghi tham chiếu đều bắt buộc phải tồn tại trong bảng cha. Khi xóa bản ghi cha có quan hệ mật thiết, hệ thống áp dụng cơ chế `RESTRICT` hoặc `SET NULL` có kiểm soát để tránh hiện tượng bản ghi mồ côi (Orphan Records).
2. **Ràng buộc duy nhất (Unique Constraints):**
   - `users.phone` và `users.email` là duy nhất trên toàn hệ thống.
   - `tutors.identity_number_hash` là duy nhất để ngăn ngừa việc một người dùng tạo nhiều tài khoản gia sư bằng cùng một số CCCD.
   - Cặp `(tutor_request_id, tutor_id)` trong bảng `class_applications` là duy nhất (một gia sư chỉ được nộp đơn 1 lần cho 1 yêu cầu).
   - Bộ ba `(tutor_id, subject, grade)` trong bảng `tutor_subjects` là duy nhất.
3. **Ràng buộc giá trị số học (Check Constraints):**
   - Điểm đánh giá sao `rating` bắt buộc phải là số nguyên nằm trong đoạn từ 1 đến 5.
   - Điểm uy tín `karma_score` không được nhỏ hơn 0.
   - Các trường số tiền (`budget_per_session`, `deposit_amount`, `amount`, `hourly_rate`) bắt buộc phải $\ge 0$.
