# SƠ ĐỒ THỰC THỂ LIÊN KẾT (ERD CHÂN CHIM) VÀ ĐẶC TẢ THIẾT KẾ CSDL
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (POSTGRESQL / PRISMA)

> **Nguồn sự thật duy nhất:** Trích xuất tự động 100% từ `crm-gia-su/backend/prisma/schema.prisma` (**24 bảng vật lý**, **17 kiểu Enum**, **38 quan hệ khóa ngoại FK**).  
> **File draw.io tổng hợp 6 trang (Chân chim đen trắng học thuật):** [CRM_ERD_Tong_Hop_6_Trang.drawio](drawio/erd/CRM_ERD_Tong_Hop_6_Trang.drawio)  
> **Chuẩn hóa từ mã nguồn thực tế:** Toàn bộ 24 bảng, 17 Enum và các khóa ngoại đều đang được sử dụng thực tế trong hệ thống (không còn bảng/cột thừa hoặc quan hệ tự nối không dùng). Hệ thống vận hành theo mô hình thanh toán học phí trực tiếp giữa Phụ huynh – Gia sư và ký quỹ cọc 40% qua trung tâm (đối soát hoàn cọc qua `refund_slips`).

---

## PHẦN 1: DANH MỤC 6 SƠ ĐỒ ERD CHÂN CHIM (DRAW.IO)

| STT | Tên Sơ đồ ERD | Số bảng | Phạm vi hiển thị | File draw.io |
| :-: | :--- | :-: | :--- | :--- |
| 1 | SƠ ĐỒ ERD TỔNG THỂ HỆ THỐNG CRM QUẢN LÝ GIA SƯ (24 BẢNG ĐẦY ĐỦ CỘT — CHÂN CHIM) | 24 | Toàn bộ 24 bảng — đầy đủ 100% cột & kiểu PostgreSQL | [ERD_01_Tong_The_He_Thong_24_Bang.drawio](drawio/erd/ERD_01_Tong_The_He_Thong_24_Bang.drawio) |
| 2 | TÀI KHOẢN, HỒ SƠ NGƯỜI DÙNG, HỌC SINH VÀ KYC (8 BẢNG) | 8 | Đầy đủ 100% cột & kiểu PostgreSQL | [ERD_02_Tai_Khoan_Ho_So_Va_KYC.drawio](drawio/erd/ERD_02_Tai_Khoan_Ho_So_Va_KYC.drawio) |
| 3 | TUYỂN CHỌN, GHÉP LỚP SMART MATCHING VÀ DẠY THỬ (7 BẢNG) | 7 | Đầy đủ 100% cột & kiểu PostgreSQL | [ERD_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/erd/ERD_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio) |
| 4 | LỚP HỌC, THỜI KHÓA BIỂU, ĐIỂM DANH VÀ NGHỈ BÙ (7 BẢNG) | 7 | Đầy đủ 100% cột & kiểu PostgreSQL | [ERD_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/erd/ERD_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio) |
| 5 | BẢO HÀNH LỚP, ĐÁNH GIÁ, KARMA, KÝ QUỸ VÀ HOÀN CỌC (9 BẢNG) | 9 | Đầy đủ 100% cột & kiểu PostgreSQL | [ERD_05_Bao_Hanh_Danh_Gia_Va_Tai_Chinh.drawio](drawio/erd/ERD_05_Bao_Hanh_Danh_Gia_Va_Tai_Chinh.drawio) |
| 6 | THÔNG BÁO, NHẬT KÝ KIỂM TOÁN VÀ CẤU HÌNH HỆ THỐNG (4 BẢNG) | 4 | Đầy đủ 100% cột & kiểu PostgreSQL | [ERD_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio](drawio/erd/ERD_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio) |

### Quy ước ký hiệu Chân chim (Crow's Foot) trên draw.io
| Ký hiệu | Ý nghĩa | Ví dụ trong hệ thống |
| :---: | :--- | :--- |
| `||` — `o|` | Quan hệ **1 – 0..1** (tùy chọn một) | `users` 1 — 0..1 `parents`, `users` 1 — 0..1 `tutors` |
| `||` — `o<` | Quan hệ **1 – 0..N** (bắt buộc cha, nhiều con) | `parents` 1 — 0..N `students`, `parents` 1 — 0..N `warranty_claims`, `classes` 1 — 0..N `sessions` |
| `o|` — `o<` | Quan hệ **0..1 – 0..N** (FK cho phép NULL) | `tutors` 0..1 — 0..N `tutor_requests` (`proposed_tutor_id`), `classes` 0..1 — 0..N `transactions` (`class_id`) |

---

## PHẦN 2: SƠ ĐỒ ERD TỔNG THỂ VÀ 5 CỤM CHUYÊN ĐỀ (MERMAID)

### 2.1. SƠ ĐỒ ERD TỔNG THỂ HỆ THỐNG CRM QUẢN LÝ GIA SƯ (24 BẢNG ĐẦY ĐỦ CỘT — CHÂN CHIM)

- **File draw.io:** [ERD_01_Tong_The_He_Thong_24_Bang.drawio](drawio/erd/ERD_01_Tong_The_He_Thong_24_Bang.drawio)

```mermaid
erDiagram
    users {
        UUID id PK
        VARCHAR_20 phone UK
        VARCHAR_255 email UK
        VARCHAR_100 full_name
        VARCHAR_255 password_hash
        ENUM_UserRole role
        BOOLEAN is_active
        TEXT lock_reason
        TIMESTAMP last_login_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    notifications {
        UUID id PK
        UUID user_id FK
        ENUM_NotificationType type
        VARCHAR_200 title
        TEXT content
        BOOLEAN is_read
        VARCHAR_500 deep_link
        TIMESTAMP created_at
    }
    audit_logs {
        UUID id PK
        UUID user_id FK
        VARCHAR_100 action
        VARCHAR_50 entity_type
        UUID entity_id
        JSONB old_value
        JSONB new_value
        VARCHAR_45 ip_address
        TIMESTAMP created_at
    }
    system_settings {
        VARCHAR_100 key PK
        JSONB value
        TIMESTAMP updated_at
    }
    tutor_leaves {
        UUID id PK
        UUID session_id FK
        UUID tutor_id FK
        TIMESTAMP request_time
        TEXT reason
        ENUM_LeaveStatus status
        TIMESTAMP reschedule_suggested
        TIMESTAMP parent_approved_at
        BOOLEAN is_late_leave
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    class_schedules {
        UUID id PK
        UUID class_id FK
        INT day_of_week
        VARCHAR_10 slot_start
        VARCHAR_10 slot_end
        BOOLEAN is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    parents {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_255 address
        VARCHAR_50 district
        VARCHAR_50 province
        VARCHAR_100 occupation
        VARCHAR_50 contact_time_pref
        VARCHAR_50 preferred_contact_method
        TEXT family_notes
    }
    students {
        UUID id PK
        UUID parent_id FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_150 school
        VARCHAR_20 grade
        VARCHAR_255 subjects_needed
        VARCHAR_255 learning_style
        VARCHAR_50 academic_level
        VARCHAR_255 target_goal
        VARCHAR_255 personality_traits
        TEXT notes
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
        UUID deleted_by
    }
    student_leaves {
        UUID id PK
        UUID session_id FK
        UUID student_id FK
        TIMESTAMP request_time
        TEXT reason
        ENUM_LeaveStatus status
        TIMESTAMP parent_approved_at
        BOOLEAN is_late_leave
        TIMESTAMP rescheduled_to
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    sessions {
        UUID id PK
        UUID class_id FK
        TIMESTAMP scheduled_time
        TIMESTAMP actual_start
        TIMESTAMP actual_end
        ENUM_SessionStatus status
        ENUM_DisputeResolution dispute_resolution
        TEXT dispute_reason
        TEXT tutor_notes
        INT parent_rating
        TEXT parent_feedback
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    classes {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        UUID parent_id FK
        UUID student_id FK
        DECIMAL_10_2 hourly_rate
        DECIMAL_10_2 tutor_wage_rate
        INT remaining_sessions
        ENUM_ClassStatus status
        TEXT cancel_reason
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    reviews {
        UUID id PK
        UUID class_id FK
        UUID tutor_id FK
        UUID parent_id FK
        INT rating
        TEXT comment
        ENUM_ReviewStatus status
        BOOLEAN is_featured
        TEXT admin_response
        JSONB edit_history
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    tutor_requests {
        UUID id PK
        UUID parent_id FK
        UUID student_id FK
        UUID proposed_tutor_id FK
        TIMESTAMP client_approved_at
        VARCHAR_100 subject
        VARCHAR_20 grade
        TEXT schedule_notes
        INT sessions_per_week
        DECIMAL_10_2 budget_per_session
        DECIMAL_10_2 deposit_amount
        BOOLEAN deposit_paid
        TIMESTAMP deposit_paid_at
        VARCHAR_500 deposit_receipt_url
        TIMESTAMP deposit_submitted_at
        TEXT deposit_reject_reason
        VARCHAR_10 tutor_gender_pref
        VARCHAR_20 learning_mode
        VARCHAR_50 province
        VARCHAR_50 district
        VARCHAR_255 address
        VARCHAR_20 tutor_type_pref
        TEXT requirements
        TEXT trial_schedule_client
        TEXT trial_schedule_tutor
        TIMESTAMP trial_date
        VARCHAR_10 trial_start_time
        VARCHAR_10 trial_end_time
        BOOLEAN trial_completed
        TIMESTAMP trial_completed_at
        TEXT tutor_trial_notes
        BOOLEAN client_trial_passed
        TEXT client_trial_feedback
        JSONB proposed_official_schedules
        TIMESTAMP proposed_start_date
        BOOLEAN tutor_official_accepted
        TEXT tutor_official_note
        TIMESTAMP published_at
        VARCHAR_30 admin_trial_verdict
        TEXT admin_trial_note
        INT final_sessions_per_week
        ENUM_RequestStatus status
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    class_applications {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        TEXT cover_letter
        ENUM_ApplicationStatus status
        TEXT note
        TIMESTAMP applied_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    trial_assignments {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        DECIMAL_10_2 deposit_amount
        BOOLEAN deposit_paid
        TIMESTAMP deposit_paid_at
        TIMESTAMP trial_date
        BOOLEAN trial_completed
        BOOLEAN client_passed
        TEXT client_feedback
        TEXT tutor_notes
        VARCHAR_30 admin_verdict
        TEXT admin_note
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    warranty_claims {
        UUID id PK
        UUID class_id FK
        UUID parent_id FK
        UUID old_tutor_id FK
        TEXT reason
        TEXT notes
        ENUM_WarrantyStatus status
        TEXT resolution_note
        UUID resolved_by
        TIMESTAMP resolved_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    transactions {
        UUID id PK
        UUID tutor_id FK
        UUID class_id FK
        ENUM_TransactionType type
        DECIMAL_12_2 amount
        ENUM_TransactionStatus status
        VARCHAR_255 reference
        TIMESTAMP created_at
    }
    refund_slips {
        UUID id PK
        UUID tutor_id FK
        UUID tutor_request_id FK
        UUID class_id FK
        DECIMAL_12_2 amount
        VARCHAR_50 reason_type
        TEXT reason_note
        ENUM_RefundStatus status
        VARCHAR_100 bank_name
        VARCHAR_100 account_holder
        VARCHAR_100 account_number
        VARCHAR_100 transfer_tx_code
        VARCHAR_500 receipt_image_url
        TIMESTAMP transferred_at
        TIMESTAMP confirmed_at
        TIMESTAMP disputed_at
        TEXT dispute_note
        TIMESTAMP auto_complete_deadline
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    tutor_bank_accounts {
        UUID id PK
        UUID tutor_id FK
        VARCHAR_100 bank_name
        VARCHAR_100 account_holder
        TEXT account_number_encrypted
        BOOLEAN is_default
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
        UUID deleted_by
    }
    tutor_subjects {
        UUID id PK
        UUID tutor_id FK
        VARCHAR_100 subject
        VARCHAR_20 grade
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutor_schedules {
        UUID id PK
        UUID tutor_id FK
        INT day_of_week
        VARCHAR_10 slot_start
        VARCHAR_10 slot_end
        BOOLEAN is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutors {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_255 identity_number
        VARCHAR_64 identity_number_hash UK
        VARCHAR_100 occupation
        VARCHAR_255 qualification
        JSONB certificates_json
        JSONB public_profile
        DECIMAL_3_2 rating_avg
        ENUM_TutorStatus status
        ENUM_ApprovalStatus approval_status
        TEXT approval_notes
        INT karma_score
        ENUM_TutorType tutor_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    karma_logs {
        UUID id PK
        UUID tutor_id FK
        INT delta
        VARCHAR_255 reason
        VARCHAR_50 ref_type
        UUID ref_id
        TIMESTAMP created_at
    }
    tutor_profile_change_requests {
        UUID id PK
        UUID tutor_id FK
        INT version
        ENUM_ProfileChangeStatus status
        TEXT changed_fields
        JSONB old_snapshot
        JSONB new_snapshot
        TEXT review_note
        UUID reviewed_by_id
        TIMESTAMP created_at
        TIMESTAMP reviewed_at
    }
    users ||--o{ notifications : "user_id"
    users |o--o{ audit_logs : "user_id"
    sessions ||--o{ tutor_leaves : "session_id"
    tutors ||--o{ tutor_leaves : "tutor_id"
    classes ||--o{ class_schedules : "class_id"
    users ||--o| parents : "id"
    parents ||--o{ students : "parent_id"
    sessions ||--o{ student_leaves : "session_id"
    students ||--o{ student_leaves : "student_id"
    classes ||--o{ sessions : "class_id"
    tutor_requests ||--o{ classes : "tutor_request_id"
    tutors |o--o{ classes : "tutor_id"
    parents ||--o{ classes : "parent_id"
    students ||--o{ classes : "student_id"
    classes ||--o{ reviews : "class_id"
    tutors ||--o{ reviews : "tutor_id"
    parents ||--o{ reviews : "parent_id"
    parents ||--o{ tutor_requests : "parent_id"
    students ||--o{ tutor_requests : "student_id"
    tutors |o--o{ tutor_requests : "proposed_tutor_id"
    tutor_requests ||--o{ class_applications : "tutor_request_id"
    tutors ||--o{ class_applications : "tutor_id"
    tutor_requests ||--o{ trial_assignments : "tutor_request_id"
    tutors ||--o{ trial_assignments : "tutor_id"
    classes ||--o{ warranty_claims : "class_id"
    parents ||--o{ warranty_claims : "parent_id"
    tutors |o--o{ warranty_claims : "old_tutor_id"
    tutors |o--o{ transactions : "tutor_id"
    classes |o--o{ transactions : "class_id"
    tutors ||--o{ refund_slips : "tutor_id"
    tutor_requests |o--o{ refund_slips : "tutor_request_id"
    classes |o--o{ refund_slips : "class_id"
    tutors ||--o{ tutor_bank_accounts : "tutor_id"
    tutors ||--o{ tutor_subjects : "tutor_id"
    tutors ||--o{ tutor_schedules : "tutor_id"
    users ||--o| tutors : "id"
    tutors ||--o{ karma_logs : "tutor_id"
    tutors ||--o{ tutor_profile_change_requests : "tutor_id"
```

### 2.2. SƠ ĐỒ ERD CỤM 1: TÀI KHOẢN, HỒ SƠ NGƯỜI DÙNG, HỌC SINH VÀ KYC (8 BẢNG)

- **File draw.io:** [ERD_02_Tai_Khoan_Ho_So_Va_KYC.drawio](drawio/erd/ERD_02_Tai_Khoan_Ho_So_Va_KYC.drawio)

```mermaid
erDiagram
    users {
        UUID id PK
        VARCHAR_20 phone UK
        VARCHAR_255 email UK
        VARCHAR_100 full_name
        VARCHAR_255 password_hash
        ENUM_UserRole role
        BOOLEAN is_active
        TEXT lock_reason
        TIMESTAMP last_login_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    parents {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_255 address
        VARCHAR_50 district
        VARCHAR_50 province
        VARCHAR_100 occupation
        VARCHAR_50 contact_time_pref
        VARCHAR_50 preferred_contact_method
        TEXT family_notes
    }
    students {
        UUID id PK
        UUID parent_id FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_150 school
        VARCHAR_20 grade
        VARCHAR_255 subjects_needed
        VARCHAR_255 learning_style
        VARCHAR_50 academic_level
        VARCHAR_255 target_goal
        VARCHAR_255 personality_traits
        TEXT notes
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
        UUID deleted_by
    }
    tutor_bank_accounts {
        UUID id PK
        UUID tutor_id FK
        VARCHAR_100 bank_name
        VARCHAR_100 account_holder
        TEXT account_number_encrypted
        BOOLEAN is_default
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
        UUID deleted_by
    }
    tutors {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_255 identity_number
        VARCHAR_64 identity_number_hash UK
        VARCHAR_100 occupation
        VARCHAR_255 qualification
        JSONB certificates_json
        JSONB public_profile
        DECIMAL_3_2 rating_avg
        ENUM_TutorStatus status
        ENUM_ApprovalStatus approval_status
        TEXT approval_notes
        INT karma_score
        ENUM_TutorType tutor_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutor_profile_change_requests {
        UUID id PK
        UUID tutor_id FK
        INT version
        ENUM_ProfileChangeStatus status
        TEXT changed_fields
        JSONB old_snapshot
        JSONB new_snapshot
        TEXT review_note
        UUID reviewed_by_id
        TIMESTAMP created_at
        TIMESTAMP reviewed_at
    }
    tutor_subjects {
        UUID id PK
        UUID tutor_id FK
        VARCHAR_100 subject
        VARCHAR_20 grade
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutor_schedules {
        UUID id PK
        UUID tutor_id FK
        INT day_of_week
        VARCHAR_10 slot_start
        VARCHAR_10 slot_end
        BOOLEAN is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    users ||--o| parents : "id"
    parents ||--o{ students : "parent_id"
    tutors ||--o{ tutor_bank_accounts : "tutor_id"
    users ||--o| tutors : "id"
    tutors ||--o{ tutor_profile_change_requests : "tutor_id"
    tutors ||--o{ tutor_subjects : "tutor_id"
    tutors ||--o{ tutor_schedules : "tutor_id"
```

### 2.3. SƠ ĐỒ ERD CỤM 2: TUYỂN CHỌN, GHÉP LỚP SMART MATCHING VÀ DẠY THỬ (7 BẢNG)

- **File draw.io:** [ERD_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/erd/ERD_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio)

```mermaid
erDiagram
    parents {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_255 address
        VARCHAR_50 district
        VARCHAR_50 province
        VARCHAR_100 occupation
        VARCHAR_50 contact_time_pref
        VARCHAR_50 preferred_contact_method
        TEXT family_notes
    }
    tutor_requests {
        UUID id PK
        UUID parent_id FK
        UUID student_id FK
        UUID proposed_tutor_id FK
        TIMESTAMP client_approved_at
        VARCHAR_100 subject
        VARCHAR_20 grade
        TEXT schedule_notes
        INT sessions_per_week
        DECIMAL_10_2 budget_per_session
        DECIMAL_10_2 deposit_amount
        BOOLEAN deposit_paid
        TIMESTAMP deposit_paid_at
        VARCHAR_500 deposit_receipt_url
        TIMESTAMP deposit_submitted_at
        TEXT deposit_reject_reason
        VARCHAR_10 tutor_gender_pref
        VARCHAR_20 learning_mode
        VARCHAR_50 province
        VARCHAR_50 district
        VARCHAR_255 address
        VARCHAR_20 tutor_type_pref
        TEXT requirements
        TEXT trial_schedule_client
        TEXT trial_schedule_tutor
        TIMESTAMP trial_date
        VARCHAR_10 trial_start_time
        VARCHAR_10 trial_end_time
        BOOLEAN trial_completed
        TIMESTAMP trial_completed_at
        TEXT tutor_trial_notes
        BOOLEAN client_trial_passed
        TEXT client_trial_feedback
        JSONB proposed_official_schedules
        TIMESTAMP proposed_start_date
        BOOLEAN tutor_official_accepted
        TEXT tutor_official_note
        TIMESTAMP published_at
        VARCHAR_30 admin_trial_verdict
        TEXT admin_trial_note
        INT final_sessions_per_week
        ENUM_RequestStatus status
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    students {
        UUID id PK
        UUID parent_id FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_150 school
        VARCHAR_20 grade
        VARCHAR_255 subjects_needed
        VARCHAR_255 learning_style
        VARCHAR_50 academic_level
        VARCHAR_255 target_goal
        VARCHAR_255 personality_traits
        TEXT notes
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
        UUID deleted_by
    }
    class_applications {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        TEXT cover_letter
        ENUM_ApplicationStatus status
        TEXT note
        TIMESTAMP applied_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    trial_assignments {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        DECIMAL_10_2 deposit_amount
        BOOLEAN deposit_paid
        TIMESTAMP deposit_paid_at
        TIMESTAMP trial_date
        BOOLEAN trial_completed
        BOOLEAN client_passed
        TEXT client_feedback
        TEXT tutor_notes
        VARCHAR_30 admin_verdict
        TEXT admin_note
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    classes {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        UUID parent_id FK
        UUID student_id FK
        DECIMAL_10_2 hourly_rate
        DECIMAL_10_2 tutor_wage_rate
        INT remaining_sessions
        ENUM_ClassStatus status
        TEXT cancel_reason
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutors {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_255 identity_number
        VARCHAR_64 identity_number_hash UK
        VARCHAR_100 occupation
        VARCHAR_255 qualification
        JSONB certificates_json
        JSONB public_profile
        DECIMAL_3_2 rating_avg
        ENUM_TutorStatus status
        ENUM_ApprovalStatus approval_status
        TEXT approval_notes
        INT karma_score
        ENUM_TutorType tutor_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    parents ||--o{ tutor_requests : "parent_id"
    students ||--o{ tutor_requests : "student_id"
    tutors |o--o{ tutor_requests : "proposed_tutor_id"
    parents ||--o{ students : "parent_id"
    tutor_requests ||--o{ class_applications : "tutor_request_id"
    tutors ||--o{ class_applications : "tutor_id"
    tutor_requests ||--o{ trial_assignments : "tutor_request_id"
    tutors ||--o{ trial_assignments : "tutor_id"
    tutor_requests ||--o{ classes : "tutor_request_id"
    tutors |o--o{ classes : "tutor_id"
    parents ||--o{ classes : "parent_id"
    students ||--o{ classes : "student_id"
```

### 2.4. SƠ ĐỒ ERD CỤM 3: LỚP HỌC, THỜI KHÓA BIỂU, ĐIỂM DANH VÀ NGHỈ BÙ (7 BẢNG)

- **File draw.io:** [ERD_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/erd/ERD_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio)

```mermaid
erDiagram
    class_schedules {
        UUID id PK
        UUID class_id FK
        INT day_of_week
        VARCHAR_10 slot_start
        VARCHAR_10 slot_end
        BOOLEAN is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    classes {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        UUID parent_id FK
        UUID student_id FK
        DECIMAL_10_2 hourly_rate
        DECIMAL_10_2 tutor_wage_rate
        INT remaining_sessions
        ENUM_ClassStatus status
        TEXT cancel_reason
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    students {
        UUID id PK
        UUID parent_id FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_150 school
        VARCHAR_20 grade
        VARCHAR_255 subjects_needed
        VARCHAR_255 learning_style
        VARCHAR_50 academic_level
        VARCHAR_255 target_goal
        VARCHAR_255 personality_traits
        TEXT notes
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
        UUID deleted_by
    }
    tutors {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_255 identity_number
        VARCHAR_64 identity_number_hash UK
        VARCHAR_100 occupation
        VARCHAR_255 qualification
        JSONB certificates_json
        JSONB public_profile
        DECIMAL_3_2 rating_avg
        ENUM_TutorStatus status
        ENUM_ApprovalStatus approval_status
        TEXT approval_notes
        INT karma_score
        ENUM_TutorType tutor_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    sessions {
        UUID id PK
        UUID class_id FK
        TIMESTAMP scheduled_time
        TIMESTAMP actual_start
        TIMESTAMP actual_end
        ENUM_SessionStatus status
        ENUM_DisputeResolution dispute_resolution
        TEXT dispute_reason
        TEXT tutor_notes
        INT parent_rating
        TEXT parent_feedback
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    student_leaves {
        UUID id PK
        UUID session_id FK
        UUID student_id FK
        TIMESTAMP request_time
        TEXT reason
        ENUM_LeaveStatus status
        TIMESTAMP parent_approved_at
        BOOLEAN is_late_leave
        TIMESTAMP rescheduled_to
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutor_leaves {
        UUID id PK
        UUID session_id FK
        UUID tutor_id FK
        TIMESTAMP request_time
        TEXT reason
        ENUM_LeaveStatus status
        TIMESTAMP reschedule_suggested
        TIMESTAMP parent_approved_at
        BOOLEAN is_late_leave
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    classes ||--o{ class_schedules : "class_id"
    tutors |o--o{ classes : "tutor_id"
    students ||--o{ classes : "student_id"
    classes ||--o{ sessions : "class_id"
    sessions ||--o{ student_leaves : "session_id"
    students ||--o{ student_leaves : "student_id"
    sessions ||--o{ tutor_leaves : "session_id"
    tutors ||--o{ tutor_leaves : "tutor_id"
```

### 2.5. SƠ ĐỒ ERD CỤM 4: BẢO HÀNH LỚP, ĐÁNH GIÁ, KARMA, KÝ QUỸ VÀ HOÀN CỌC (9 BẢNG)

- **File draw.io:** [ERD_05_Bao_Hanh_Danh_Gia_Va_Tai_Chinh.drawio](drawio/erd/ERD_05_Bao_Hanh_Danh_Gia_Va_Tai_Chinh.drawio)

```mermaid
erDiagram
    parents {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_255 address
        VARCHAR_50 district
        VARCHAR_50 province
        VARCHAR_100 occupation
        VARCHAR_50 contact_time_pref
        VARCHAR_50 preferred_contact_method
        TEXT family_notes
    }
    classes {
        UUID id PK
        UUID tutor_request_id FK
        UUID tutor_id FK
        UUID parent_id FK
        UUID student_id FK
        DECIMAL_10_2 hourly_rate
        DECIMAL_10_2 tutor_wage_rate
        INT remaining_sessions
        ENUM_ClassStatus status
        TEXT cancel_reason
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    tutor_requests {
        UUID id PK
        UUID parent_id FK
        UUID student_id FK
        UUID proposed_tutor_id FK
        TIMESTAMP client_approved_at
        VARCHAR_100 subject
        VARCHAR_20 grade
        TEXT schedule_notes
        INT sessions_per_week
        DECIMAL_10_2 budget_per_session
        DECIMAL_10_2 deposit_amount
        BOOLEAN deposit_paid
        TIMESTAMP deposit_paid_at
        VARCHAR_500 deposit_receipt_url
        TIMESTAMP deposit_submitted_at
        TEXT deposit_reject_reason
        VARCHAR_10 tutor_gender_pref
        VARCHAR_20 learning_mode
        VARCHAR_50 province
        VARCHAR_50 district
        VARCHAR_255 address
        VARCHAR_20 tutor_type_pref
        TEXT requirements
        TEXT trial_schedule_client
        TEXT trial_schedule_tutor
        TIMESTAMP trial_date
        VARCHAR_10 trial_start_time
        VARCHAR_10 trial_end_time
        BOOLEAN trial_completed
        TIMESTAMP trial_completed_at
        TEXT tutor_trial_notes
        BOOLEAN client_trial_passed
        TEXT client_trial_feedback
        JSONB proposed_official_schedules
        TIMESTAMP proposed_start_date
        BOOLEAN tutor_official_accepted
        TEXT tutor_official_note
        TIMESTAMP published_at
        VARCHAR_30 admin_trial_verdict
        TEXT admin_trial_note
        INT final_sessions_per_week
        ENUM_RequestStatus status
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    reviews {
        UUID id PK
        UUID class_id FK
        UUID tutor_id FK
        UUID parent_id FK
        INT rating
        TEXT comment
        ENUM_ReviewStatus status
        BOOLEAN is_featured
        TEXT admin_response
        JSONB edit_history
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    warranty_claims {
        UUID id PK
        UUID class_id FK
        UUID parent_id FK
        UUID old_tutor_id FK
        TEXT reason
        TEXT notes
        ENUM_WarrantyStatus status
        TEXT resolution_note
        UUID resolved_by
        TIMESTAMP resolved_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    refund_slips {
        UUID id PK
        UUID tutor_id FK
        UUID tutor_request_id FK
        UUID class_id FK
        DECIMAL_12_2 amount
        VARCHAR_50 reason_type
        TEXT reason_note
        ENUM_RefundStatus status
        VARCHAR_100 bank_name
        VARCHAR_100 account_holder
        VARCHAR_100 account_number
        VARCHAR_100 transfer_tx_code
        VARCHAR_500 receipt_image_url
        TIMESTAMP transferred_at
        TIMESTAMP confirmed_at
        TIMESTAMP disputed_at
        TEXT dispute_note
        TIMESTAMP auto_complete_deadline
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    tutors {
        UUID id PK,FK
        VARCHAR_100 full_name
        VARCHAR_10 gender
        DATE date_of_birth
        VARCHAR_255 identity_number
        VARCHAR_64 identity_number_hash UK
        VARCHAR_100 occupation
        VARCHAR_255 qualification
        JSONB certificates_json
        JSONB public_profile
        DECIMAL_3_2 rating_avg
        ENUM_TutorStatus status
        ENUM_ApprovalStatus approval_status
        TEXT approval_notes
        INT karma_score
        ENUM_TutorType tutor_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    karma_logs {
        UUID id PK
        UUID tutor_id FK
        INT delta
        VARCHAR_255 reason
        VARCHAR_50 ref_type
        UUID ref_id
        TIMESTAMP created_at
    }
    transactions {
        UUID id PK
        UUID tutor_id FK
        UUID class_id FK
        ENUM_TransactionType type
        DECIMAL_12_2 amount
        ENUM_TransactionStatus status
        VARCHAR_255 reference
        TIMESTAMP created_at
    }
    tutor_requests ||--o{ classes : "tutor_request_id"
    tutors |o--o{ classes : "tutor_id"
    parents ||--o{ classes : "parent_id"
    parents ||--o{ tutor_requests : "parent_id"
    tutors |o--o{ tutor_requests : "proposed_tutor_id"
    classes ||--o{ reviews : "class_id"
    tutors ||--o{ reviews : "tutor_id"
    parents ||--o{ reviews : "parent_id"
    classes ||--o{ warranty_claims : "class_id"
    parents ||--o{ warranty_claims : "parent_id"
    tutors |o--o{ warranty_claims : "old_tutor_id"
    tutors ||--o{ refund_slips : "tutor_id"
    tutor_requests |o--o{ refund_slips : "tutor_request_id"
    classes |o--o{ refund_slips : "class_id"
    tutors ||--o{ karma_logs : "tutor_id"
    tutors |o--o{ transactions : "tutor_id"
    classes |o--o{ transactions : "class_id"
```

### 2.6. SƠ ĐỒ ERD CỤM 5: THÔNG BÁO, NHẬT KÝ KIỂM TOÁN VÀ CẤU HÌNH HỆ THỐNG (4 BẢNG)

- **File draw.io:** [ERD_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio](drawio/erd/ERD_06_Thong_Bao_Audit_Log_Va_Cau_Hinh.drawio)

```mermaid
erDiagram
    users {
        UUID id PK
        VARCHAR_20 phone UK
        VARCHAR_255 email UK
        VARCHAR_100 full_name
        VARCHAR_255 password_hash
        ENUM_UserRole role
        BOOLEAN is_active
        TEXT lock_reason
        TIMESTAMP last_login_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }
    notifications {
        UUID id PK
        UUID user_id FK
        ENUM_NotificationType type
        VARCHAR_200 title
        TEXT content
        BOOLEAN is_read
        VARCHAR_500 deep_link
        TIMESTAMP created_at
    }
    system_settings {
        VARCHAR_100 key PK
        JSONB value
        TIMESTAMP updated_at
    }
    audit_logs {
        UUID id PK
        UUID user_id FK
        VARCHAR_100 action
        VARCHAR_50 entity_type
        UUID entity_id
        JSONB old_value
        JSONB new_value
        VARCHAR_45 ip_address
        TIMESTAMP created_at
    }
    users ||--o{ notifications : "user_id"
    users |o--o{ audit_logs : "user_id"
```

---

## PHẦN 3: DANH MỤC 17 KIỂU DỮ LIỆU LIỆT KÊ (ENUM POSTGRESQL)

| STT | Tên Enum | Tập giá trị hợp lệ |
| :-: | :--- | :--- |
| 1 | `UserRole` | `ADMIN`, `PARENT`, `TUTOR` |
| 2 | `RequestStatus` | `DRAFT`, `NEW`, `CONSULTING`, `PUBLISHED`, `MATCHED`, `CANCELLED` |
| 3 | `ApplicationStatus` | `PENDING`, `SHORTLISTED`, `SELECTED_FOR_TRIAL`, `REJECTED` |
| 4 | `ClassStatus` | `DEPOSIT`, `TRIAL`, `TEACHING`, `PAUSED`, `CLOSED` |
| 5 | `TutorStatus` | `ACTIVE`, `PENDING_REVIEW`, `BANNED` |
| 6 | `ApprovalStatus` | `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `NEED_UPDATE` |
| 7 | `ProfileChangeStatus` | `PENDING`, `APPROVED`, `REJECTED`, `APPLIED` |
| 8 | `ReviewStatus` | `VISIBLE`, `HIDDEN` |
| 9 | `WarrantyStatus` | `PENDING`, `APPROVED_REPLACE`, `DISMISSED` |
| 10 | `SessionStatus` | `SCHEDULED`, `ATTENDED`, `CONFIRMED`, `CANCELLED_BY_TUTOR`, `CANCELLED_BY_STUDENT`, `DISPUTED` |
| 11 | `DisputeResolution` | `RESOLVED_CONFIRM`, `RESOLVED_CANCEL` |
| 12 | `LeaveStatus` | `PENDING`, `APPROVED`, `REJECTED` |
| 13 | `RefundStatus` | `PENDING_TRANSFER`, `TRANSFERRED`, `COMPLETED`, `DISPUTED` |
| 14 | `TransactionType` | `DEPOSIT_HELD`, `DEPOSIT_REFUNDED`, `FEE_CONFIRMED`, `FORFEITED` |
| 15 | `TransactionStatus` | `PENDING`, `SUCCESSFUL`, `FAILED` |
| 16 | `NotificationType` | `SESSION_CONFIRM_REQUEST`, `LEAVE_APPROVAL`, `CLASS_UPDATE`, `WALLET_UPDATE`, `DISPUTE_ALERT`, `SYSTEM` |
| 17 | `TutorType` | `TEACHER`, `STUDENT` |

---

## PHẦN 4: TỪ ĐIỂN DỮ LIỆU CHI TIẾT 24 BẢNG CƠ SỞ DỮ LIỆU

| STT | Tên bảng SQL | Model Prisma | Cụm nghiệp vụ | Số cột | Số FK | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :--- | :-: | :-: | :--- |
| 1 | `users` | `User` | 01. Tài khoản & Hồ sơ | 12 | 0 | Tài khoản đăng nhập & phân quyền (ADMIN, PARENT, TUTOR) |
| 2 | `parents` | `Parent` | 01. Tài khoản & Hồ sơ | 9 | 1 | Hồ sơ gia đình Phụ huynh & thông tin liên hệ |
| 3 | `students` | `Student` | 01. Tài khoản & Hồ sơ | 17 | 1 | Hồ sơ học sinh (con của Phụ huynh, hỗ trợ xóa mềm) |
| 4 | `tutors` | `Tutor` | 01. Tài khoản & Hồ sơ | 19 | 1 | Hồ sơ năng lực Gia sư, trạng thái KYC, điểm Karma & uy tín |
| 5 | `tutor_profile_change_requests` | `TutorProfileChangeRequest` | 01. Tài khoản & Hồ sơ | 11 | 1 | Yêu cầu chỉnh sửa hồ sơ hậu KYC theo cơ chế Maker-Checker |
| 6 | `tutor_subjects` | `TutorSubject` | 01. Tài khoản & Hồ sơ | 7 | 1 | Danh sách môn học & khối lớp giảng dạy của Gia sư |
| 7 | `tutor_schedules` | `TutorSchedule` | 01. Tài khoản & Hồ sơ | 9 | 1 | Khung giờ rảnh hàng tuần của Gia sư phục vụ Smart Matching |
| 8 | `tutor_requests` | `TutorRequest` | 02. Tuyển chọn & Ghép lớp | 45 | 3 | Yêu cầu tìm gia sư, thông tin cọc 40%, dạy thử & chốt lớp 2 chiều |
| 9 | `class_applications` | `ClassApplication` | 02. Tuyển chọn & Ghép lớp | 10 | 2 | Đơn ứng tuyển của Gia sư vào yêu cầu tuyển lớp |
| 10 | `classes` | `Class` | 03. Lớp học & Điểm danh | 13 | 4 | Lớp học chính thức sau chốt 2 chiều (học phí, trạng thái, bảo hành) |
| 11 | `class_schedules` | `ClassSchedule` | 03. Lớp học & Điểm danh | 9 | 1 | Thời khóa biểu cố định hàng tuần của lớp học |
| 12 | `sessions` | `Session` | 03. Lớp học & Điểm danh | 14 | 1 | Từng buổi học thực tế, điểm danh, xác nhận SLA 48h & khiếu nại ca dạy |
| 13 | `tutor_leaves` | `TutorLeave` | 03. Lớp học & Điểm danh | 12 | 2 | Đơn báo nghỉ dạy & đề xuất dạy bù của Gia sư (mốc 24h) |
| 14 | `student_leaves` | `StudentLeave` | 03. Lớp học & Điểm danh | 12 | 2 | Đơn báo nghỉ học & đề xuất học bù của Học sinh / Phụ huynh (mốc 4h) |
| 15 | `tutor_bank_accounts` | `TutorBankAccount` | 01. Tài khoản & Hồ sơ | 10 | 1 | Tài khoản ngân hàng nhận hoàn cọc của Gia sư (mã hóa, tối đa 3 TK) |
| 16 | `transactions` | `Transaction` | 04. Bảo hành, Đánh giá & Tài chính | 8 | 2 | Sổ giao dịch ký quỹ, hoàn cọc và tịch thu cọc |
| 17 | `notifications` | `Notification` | 05. Hệ thống & Kiểm toán | 8 | 1 | Thông báo nghiệp vụ gửi tới từng tài khoản người dùng |
| 18 | `audit_logs` | `AuditLog` | 05. Hệ thống & Kiểm toán | 9 | 1 | Nhật ký kiểm toán bất biến ghi nhận giá trị trước – sau thao tác |
| 19 | `reviews` | `Review` | 04. Bảo hành, Đánh giá & Tài chính | 12 | 3 | Đánh giá chất lượng gia sư (1–5 sao, kiểm duyệt, ghim trang chủ) |
| 20 | `refund_slips` | `RefundSlip` | 04. Bảo hành, Đánh giá & Tài chính | 20 | 3 | Phiếu hoàn cọc qua VietQR, chứng từ chuyển khoản & SLA 72h |
| 21 | `trial_assignments` | `TrialAssignment` | 02. Tuyển chọn & Ghép lớp | 15 | 2 | Lịch sử từng lần ghép gia sư & dạy thử của yêu cầu |
| 22 | `warranty_claims` | `WarrantyClaim` | 04. Bảo hành, Đánh giá & Tài chính | 12 | 3 | Yêu cầu bảo hành đổi gia sư hoặc hủy lớp (đối chứng 3 bước) |
| 23 | `karma_logs` | `KarmaLog` | 04. Bảo hành, Đánh giá & Tài chính | 7 | 1 | Nhật ký biến động điểm tín nhiệm Karma [0–150] của Gia sư |
| 24 | `system_settings` | `SystemSetting` | 05. Hệ thống & Kiểm toán | 3 | 0 | Cấu hình hệ thống key-value (tài khoản ngân hàng VietQR nhận cọc...) |

### 4.1. Bảng `users` *(Model `User`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Tài khoản đăng nhập & phân quyền (ADMIN, PARENT, TUTOR)

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `phone` | `VARCHAR(20)` | UNIQUE | NOT NULL | — | Số điện thoại liên hệ (duy nhất) |
| 3 | `email` | `VARCHAR(255)` | UNIQUE | NULL | — | Địa chỉ email (duy nhất) |
| 4 | `full_name` | `VARCHAR(100)` | — | NULL | — | Họ và tên đầy đủ |
| 5 | `password_hash` | `VARCHAR(255)` | — | NOT NULL | — | Mật khẩu đã băm bảo mật |
| 6 | `role` | `ENUM(UserRole)` | — | NOT NULL | — | Vai trò tài khoản (ADMIN / PARENT / TUTOR) |
| 7 | `is_active` | `BOOLEAN` | — | NOT NULL | `true` | Cờ trạng thái đang hoạt động |
| 8 | `lock_reason` | `TEXT` | — | NULL | — | Lý do khóa tài khoản |
| 9 | `last_login_at` | `TIMESTAMP` | — | NULL | — | Thời điểm đăng nhập gần nhất |
| 10 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 11 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 12 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.2. Bảng `parents` *(Model `Parent`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Hồ sơ gia đình Phụ huynh & thông tin liên hệ

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK**, **FK** → `User.id` | NOT NULL | — | Khóa chính định danh duy nhất (UUID) |
| 2 | `full_name` | `VARCHAR(100)` | — | NOT NULL | — | Họ và tên đầy đủ |
| 3 | `address` | `VARCHAR(255)` | — | NOT NULL | — | Địa chỉ chi tiết |
| 4 | `district` | `VARCHAR(50)` | — | NOT NULL | — | Quận / Huyện |
| 5 | `province` | `VARCHAR(50)` | — | NOT NULL | — | Tỉnh / Thành phố |
| 6 | `occupation` | `VARCHAR(100)` | — | NULL | — | Nghề nghiệp |
| 7 | `contact_time_pref` | `VARCHAR(50)` | — | NULL | — | Khung giờ ưu tiên liên hệ phụ huynh |
| 8 | `preferred_contact_method` | `VARCHAR(50)` | — | NULL | — | Kênh liên hệ ưu tiên (CALL / ZALO / EMAIL) |
| 9 | `family_notes` | `TEXT` | — | NULL | — | Ghi chú chung của gia đình |

### 4.3. Bảng `students` *(Model `Student`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Hồ sơ học sinh (con của Phụ huynh, hỗ trợ xóa mềm)
- **Chỉ mục tối ưu truy vấn:** `@@index([parentId, deletedAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `parent_id` | `UUID` | **FK** → `Parent.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Phụ huynh (parents.id) |
| 3 | `full_name` | `VARCHAR(100)` | — | NOT NULL | — | Họ và tên đầy đủ |
| 4 | `gender` | `VARCHAR(10)` | — | NOT NULL | — | Giới tính |
| 5 | `date_of_birth` | `DATE` | — | NOT NULL | — | Ngày sinh |
| 6 | `school` | `VARCHAR(150)` | — | NULL | — | Tên trường học của học sinh |
| 7 | `grade` | `VARCHAR(20)` | — | NULL | — | Khối lớp học |
| 8 | `subjects_needed` | `VARCHAR(255)` | — | NULL | — | Các môn học học sinh cần gia sư |
| 9 | `learning_style` | `VARCHAR(255)` | — | NULL | — | Phong cách tiếp thu của học sinh |
| 10 | `academic_level` | `VARCHAR(50)` | — | NULL | — | Học lực hiện tại (WEAK / AVERAGE / GOOD / EXCELLENT) |
| 11 | `target_goal` | `VARCHAR(255)` | — | NULL | — | Mục tiêu học tập |
| 12 | `personality_traits` | `VARCHAR(255)` | — | NULL | — | Đặc điểm tính cách học sinh |
| 13 | `notes` | `TEXT` | — | NULL | — | Ghi chú chi tiết / siêu dữ liệu đối chứng |
| 14 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 15 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 16 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |
| 17 | `deleted_by` | `UUID` | — | NULL | — | Mã người dùng thực hiện xóa mềm |

### 4.4. Bảng `tutors` *(Model `Tutor`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Hồ sơ năng lực Gia sư, trạng thái KYC, điểm Karma & uy tín
- **Chỉ mục tối ưu truy vấn:** `@@index([status, approvalStatus, deletedAt])`; `@@index([karmaScore])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK**, **FK** → `User.id` | NOT NULL | — | Khóa chính định danh duy nhất (UUID) |
| 2 | `full_name` | `VARCHAR(100)` | — | NOT NULL | — | Họ và tên đầy đủ |
| 3 | `gender` | `VARCHAR(10)` | — | NOT NULL | — | Giới tính |
| 4 | `date_of_birth` | `DATE` | — | NOT NULL | — | Ngày sinh |
| 5 | `identity_number` | `VARCHAR(255)` | — | NOT NULL | — | Số CCCD/CMND đã mã hóa |
| 6 | `identity_number_hash` | `VARCHAR(64)` | UNIQUE | NOT NULL | — | Mã băm CCCD phục vụ chống trùng (duy nhất) |
| 7 | `occupation` | `VARCHAR(100)` | — | NOT NULL | — | Nghề nghiệp |
| 8 | `qualification` | `VARCHAR(255)` | — | NOT NULL | — | Trình độ học vấn / trường đại học |
| 9 | `certificates_json` | `JSONB` | — | NULL | — | Danh sách ảnh minh chứng KYC & bằng cấp (JSON) |
| 10 | `public_profile` | `JSONB` | — | NULL | — | Thông tin hồ sơ hiển thị công khai (JSON) |
| 11 | `rating_avg` | `DECIMAL(3,2)` | — | NOT NULL | `5.00` | Điểm đánh giá sao trung bình (1.00–5.00) |
| 12 | `status` | `ENUM(TutorStatus)` | — | NOT NULL | `PENDING_REVIEW` | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 13 | `approval_status` | `ENUM(ApprovalStatus)` | — | NOT NULL | `PENDING_REVIEW` | Trạng thái thẩm định KYC |
| 14 | `approval_notes` | `TEXT` | — | NULL | — | Ghi chú thẩm định / yêu cầu bổ sung KYC |
| 15 | `karma_score` | `INT` | — | NOT NULL | `100` | Điểm tín nhiệm Karma [0–150], khởi điểm 100 |
| 16 | `tutor_type` | `ENUM(TutorType)` | — | NOT NULL | `STUDENT` | Loại gia sư (TEACHER / STUDENT) |
| 17 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 18 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 19 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.5. Bảng `tutor_profile_change_requests` *(Model `TutorProfileChangeRequest`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Yêu cầu chỉnh sửa hồ sơ hậu KYC theo cơ chế Maker-Checker
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorId, status])`; `@@index([tutorId, version])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `version` | `INT` | — | NOT NULL | — | Số thứ tự phiên bản chỉnh sửa hồ sơ Maker-Checker |
| 4 | `status` | `ENUM(ProfileChangeStatus)` | — | NOT NULL | `PENDING` | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 5 | `changed_fields` | `TEXT[]` | — | NOT NULL | — | Danh sách tên trường bị chỉnh sửa |
| 6 | `old_snapshot` | `JSONB` | — | NOT NULL | — | Bản chụp dữ liệu hồ sơ cũ trước chỉnh sửa (JSON) |
| 7 | `new_snapshot` | `JSONB` | — | NOT NULL | — | Bản chụp dữ liệu hồ sơ mới đề xuất (JSON) |
| 8 | `review_note` | `TEXT` | — | NULL | — | Ghi chú duyệt / từ chối của Quản trị viên |
| 9 | `reviewed_by_id` | `UUID` | — | NULL | — | Mã Quản trị viên thẩm định |
| 10 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 11 | `reviewed_at` | `TIMESTAMP` | — | NULL | — | Thời điểm hoàn tất thẩm định |

### 4.6. Bảng `tutor_subjects` *(Model `TutorSubject`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Danh sách môn học & khối lớp giảng dạy của Gia sư
- **Ràng buộc duy nhất kết hợp:** `@@unique([tutorId, subject, grade])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `subject` | `VARCHAR(100)` | — | NOT NULL | — | Tên môn học |
| 4 | `grade` | `VARCHAR(20)` | — | NOT NULL | — | Khối lớp học |
| 5 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 6 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 7 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.7. Bảng `tutor_schedules` *(Model `TutorSchedule`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Khung giờ rảnh hàng tuần của Gia sư phục vụ Smart Matching

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `day_of_week` | `INT` | — | NOT NULL | — | Thứ trong tuần (2=Thứ 2 .. 7=Thứ 7, 8=Chủ Nhật) |
| 4 | `slot_start` | `VARCHAR(10)` | — | NOT NULL | — | Giờ bắt đầu khung lịch (HH:mm) |
| 5 | `slot_end` | `VARCHAR(10)` | — | NOT NULL | — | Giờ kết thúc khung lịch (HH:mm) |
| 6 | `is_active` | `BOOLEAN` | — | NOT NULL | `true` | Cờ trạng thái đang hoạt động |
| 7 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 8 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 9 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.8. Bảng `tutor_requests` *(Model `TutorRequest`)*

- **Cụm nghiệp vụ:** 02. Tuyển chọn & Ghép lớp
- **Mô tả:** Yêu cầu tìm gia sư, thông tin cọc 40%, dạy thử & chốt lớp 2 chiều
- **Chỉ mục tối ưu truy vấn:** `@@index([parentId, status, deletedAt])`; `@@index([proposedTutorId, deletedAt])`; `@@index([status, deletedAt, createdAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `parent_id` | `UUID` | **FK** → `Parent.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Phụ huynh (parents.id) |
| 3 | `student_id` | `UUID` | **FK** → `Student.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Học sinh (students.id) |
| 4 | `proposed_tutor_id` | `UUID` | **FK** → `Tutor.id` | NULL | — | Khóa ngoại trỏ tới Gia sư được đề xuất ghép (tutors.id) |
| 5 | `client_approved_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Phụ huynh đồng ý chọn gia sư |
| 6 | `subject` | `VARCHAR(100)` | — | NOT NULL | — | Tên môn học |
| 7 | `grade` | `VARCHAR(20)` | — | NOT NULL | — | Khối lớp học |
| 8 | `schedule_notes` | `TEXT` | — | NOT NULL | — | Ghi chú lịch học dự kiến của Phụ huynh |
| 9 | `sessions_per_week` | `INT` | — | NOT NULL | — | Số buổi học mỗi tuần dự kiến |
| 10 | `budget_per_session` | `DECIMAL(10,2)` | — | NOT NULL | — | Mức học phí mỗi buổi (VNĐ) |
| 11 | `deposit_amount` | `DECIMAL(10,2)` | — | NULL | — | Tiền cọc cam kết 40% học phí tháng đầu (VNĐ) |
| 12 | `deposit_paid` | `BOOLEAN` | — | NOT NULL | `false` | Cờ đã xác nhận nhận đủ tiền cọc |
| 13 | `deposit_paid_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Quản trị viên xác nhận nhận cọc |
| 14 | `deposit_receipt_url` | `VARCHAR(500)` | — | NULL | — | Đường dẫn ảnh biên lai chuyển khoản cọc |
| 15 | `deposit_submitted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Gia sư tải biên lai cọc |
| 16 | `deposit_reject_reason` | `TEXT` | — | NULL | — | Lý do từ chối biên lai cọc |
| 17 | `tutor_gender_pref` | `VARCHAR(10)` | — | NOT NULL | — | Yêu cầu ưu tiên giới tính gia sư |
| 18 | `learning_mode` | `VARCHAR(20)` | — | NULL | `"OFFLINE"` | Hình thức học (OFFLINE / ONLINE) |
| 19 | `province` | `VARCHAR(50)` | — | NULL | — | Tỉnh / Thành phố |
| 20 | `district` | `VARCHAR(50)` | — | NULL | — | Quận / Huyện |
| 21 | `address` | `VARCHAR(255)` | — | NULL | — | Địa chỉ chi tiết |
| 22 | `tutor_type_pref` | `VARCHAR(20)` | — | NULL | `"ANY"` | Yêu cầu loại gia sư (ANY / TEACHER / STUDENT) |
| 23 | `requirements` | `TEXT` | — | NULL | — | Yêu cầu chi tiết khác của phụ huynh |
| 24 | `trial_schedule_client` | `TEXT` | — | NULL | — | Lịch dạy thử do Phụ huynh đề xuất |
| 25 | `trial_schedule_tutor` | `TEXT` | — | NULL | — | Lịch dạy thử do Gia sư đề xuất đổi |
| 26 | `trial_date` | `TIMESTAMP` | — | NULL | — | Ngày dạy thử đã thống nhất |
| 27 | `trial_start_time` | `VARCHAR(10)` | — | NULL | — | Giờ bắt đầu buổi dạy thử |
| 28 | `trial_end_time` | `VARCHAR(10)` | — | NULL | — | Giờ kết thúc buổi dạy thử |
| 29 | `trial_completed` | `BOOLEAN` | — | NOT NULL | `false` | Cờ Gia sư xác nhận đã hoàn thành dạy thử |
| 30 | `trial_completed_at` | `TIMESTAMP` | — | NULL | — | Thời điểm hoàn thành dạy thử |
| 31 | `tutor_trial_notes` | `TEXT` | — | NULL | — | Nhận xét của Gia sư sau buổi dạy thử |
| 32 | `client_trial_passed` | `BOOLEAN` | — | NULL | — | Kết quả Phụ huynh đánh giá dạy thử (ĐẠT / KHÔNG ĐẠT) |
| 33 | `client_trial_feedback` | `TEXT` | — | NULL | — | Nhận xét / lý do đánh giá dạy thử của Phụ huynh |
| 34 | `proposed_official_schedules` | `JSONB` | — | NULL | — | Khung thời khóa biểu chính thức PH đề xuất (JSON) |
| 35 | `proposed_start_date` | `TIMESTAMP` | — | NULL | — | Ngày bắt đầu học chính thức dự kiến |
| 36 | `tutor_official_accepted` | `BOOLEAN` | — | NULL | — | Cờ Gia sư xác nhận mở lớp 2 chiều |
| 37 | `tutor_official_note` | `TEXT` | — | NULL | — | Ghi chú phản hồi khi chốt lớp chính thức |
| 38 | `published_at` | `TIMESTAMP` | — | NULL | — | Thời điểm duyệt đăng lên bảng tin tuyển |
| 39 | `admin_trial_verdict` | `VARCHAR(30)` | — | NULL | — | Phán quyết phân xử dạy thử của Quản trị viên |
| 40 | `admin_trial_note` | `TEXT` | — | NULL | — | Kết luận phân xử dạy thử |
| 41 | `final_sessions_per_week` | `INT` | — | NULL | — | Số buổi/tuần chốt chính thức sau dạy thử |
| 42 | `status` | `ENUM(RequestStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 43 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 44 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 45 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.9. Bảng `class_applications` *(Model `ClassApplication`)*

- **Cụm nghiệp vụ:** 02. Tuyển chọn & Ghép lớp
- **Mô tả:** Đơn ứng tuyển của Gia sư vào yêu cầu tuyển lớp
- **Ràng buộc duy nhất kết hợp:** `@@unique([tutorRequestId, tutorId])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_request_id` | `UUID` | **FK** → `TutorRequest.id` | NOT NULL | — | Khóa ngoại trỏ tới Yêu cầu tìm gia sư (tutor_requests.id) |
| 3 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 4 | `cover_letter` | `TEXT` | — | NULL | — | Lời giới thiệu ứng tuyển của Gia sư |
| 5 | `status` | `ENUM(ApplicationStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 6 | `note` | `TEXT` | — | NULL | — | Ghi chú bổ sung |
| 7 | `applied_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm nộp đơn ứng tuyển |
| 8 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 9 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 10 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.10. Bảng `classes` *(Model `Class`)*

- **Cụm nghiệp vụ:** 03. Lớp học & Điểm danh
- **Mô tả:** Lớp học chính thức sau chốt 2 chiều (học phí, trạng thái, bảo hành)
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorId, status, deletedAt])`; `@@index([parentId, status, deletedAt])`; `@@index([studentId, status, deletedAt])`; `@@index([tutorRequestId])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_request_id` | `UUID` | **FK** → `TutorRequest.id` | NOT NULL | — | Khóa ngoại trỏ tới Yêu cầu tìm gia sư (tutor_requests.id) |
| 3 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 4 | `parent_id` | `UUID` | **FK** → `Parent.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Phụ huynh (parents.id) |
| 5 | `student_id` | `UUID` | **FK** → `Student.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Học sinh (students.id) |
| 6 | `hourly_rate` | `DECIMAL(10,2)` | — | NOT NULL | — | Mức học phí mỗi buổi của lớp (VNĐ) |
| 7 | `tutor_wage_rate` | `DECIMAL(10,2)` | — | NOT NULL | — | Mức thù lao mỗi buổi của Gia sư (VNĐ) |
| 8 | `remaining_sessions` | `INT` | — | NOT NULL | `0` | Số buổi học còn lại (theo dõi định mức) |
| 9 | `status` | `ENUM(ClassStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 10 | `cancel_reason` | `TEXT` | — | NULL | — | Lý do đóng / hủy lớp |
| 11 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 12 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 13 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.11. Bảng `class_schedules` *(Model `ClassSchedule`)*

- **Cụm nghiệp vụ:** 03. Lớp học & Điểm danh
- **Mô tả:** Thời khóa biểu cố định hàng tuần của lớp học
- **Chỉ mục tối ưu truy vấn:** `@@index([classId, isActive, deletedAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `class_id` | `UUID` | **FK** → `Class.id` | NOT NULL | — | Khóa ngoại trỏ tới Lớp học (classes.id) |
| 3 | `day_of_week` | `INT` | — | NOT NULL | — | Thứ trong tuần (2=Thứ 2 .. 7=Thứ 7, 8=Chủ Nhật) |
| 4 | `slot_start` | `VARCHAR(10)` | — | NOT NULL | — | Giờ bắt đầu khung lịch (HH:mm) |
| 5 | `slot_end` | `VARCHAR(10)` | — | NOT NULL | — | Giờ kết thúc khung lịch (HH:mm) |
| 6 | `is_active` | `BOOLEAN` | — | NOT NULL | `true` | Cờ trạng thái đang hoạt động |
| 7 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 8 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 9 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.12. Bảng `sessions` *(Model `Session`)*

- **Cụm nghiệp vụ:** 03. Lớp học & Điểm danh
- **Mô tả:** Từng buổi học thực tế, điểm danh, xác nhận SLA 48h & khiếu nại ca dạy
- **Chỉ mục tối ưu truy vấn:** `@@index([classId, status, scheduledTime])`; `@@index([status, actualEnd])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `class_id` | `UUID` | **FK** → `Class.id` | NOT NULL | — | Khóa ngoại trỏ tới Lớp học (classes.id) |
| 3 | `scheduled_time` | `TIMESTAMP` | — | NOT NULL | — | Thời gian dự kiến của buổi học |
| 4 | `actual_start` | `TIMESTAMP` | — | NULL | — | Giờ bắt đầu điểm danh thực tế |
| 5 | `actual_end` | `TIMESTAMP` | — | NULL | — | Giờ kết thúc điểm danh thực tế |
| 6 | `status` | `ENUM(SessionStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 7 | `dispute_resolution` | `ENUM(DisputeResolution)` | — | NULL | — | Kết quả phân xử tranh chấp buổi học |
| 8 | `dispute_reason` | `TEXT` | — | NULL | — | Lý do Phụ huynh khiếu nại buổi học |
| 9 | `tutor_notes` | `TEXT` | — | NULL | — | Nhật ký nội dung giảng dạy của Gia sư |
| 10 | `parent_rating` | `INT` | — | NULL | — | Điểm chấm sao buổi học của Phụ huynh (1–5) |
| 11 | `parent_feedback` | `TEXT` | — | NULL | — | Nhận xét của Phụ huynh cho buổi học |
| 12 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 13 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 14 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.13. Bảng `tutor_leaves` *(Model `TutorLeave`)*

- **Cụm nghiệp vụ:** 03. Lớp học & Điểm danh
- **Mô tả:** Đơn báo nghỉ dạy & đề xuất dạy bù của Gia sư (mốc 24h)
- **Chỉ mục tối ưu truy vấn:** `@@index([sessionId, status])`; `@@index([tutorId, status])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `session_id` | `UUID` | **FK** → `Session.id` | NOT NULL | — | Khóa ngoại trỏ tới Buổi học (sessions.id) |
| 3 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 4 | `request_time` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm gửi đơn báo nghỉ |
| 5 | `reason` | `TEXT` | — | NOT NULL | — | Lý do nghiệp vụ |
| 6 | `status` | `ENUM(LeaveStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 7 | `reschedule_suggested` | `TIMESTAMP` | — | NULL | — | Thời gian dạy bù Gia sư đề xuất |
| 8 | `parent_approved_at` | `TIMESTAMP` | — | NULL | — | Thời điểm duyệt đơn báo nghỉ |
| 9 | `is_late_leave` | `BOOLEAN` | — | NOT NULL | `false` | Cờ báo nghỉ muộn (< 24h GS hoặc < 4h PH) |
| 10 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 11 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 12 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.14. Bảng `student_leaves` *(Model `StudentLeave`)*

- **Cụm nghiệp vụ:** 03. Lớp học & Điểm danh
- **Mô tả:** Đơn báo nghỉ học & đề xuất học bù của Học sinh / Phụ huynh (mốc 4h)
- **Chỉ mục tối ưu truy vấn:** `@@index([sessionId, status])`; `@@index([studentId, status])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `session_id` | `UUID` | **FK** → `Session.id` | NOT NULL | — | Khóa ngoại trỏ tới Buổi học (sessions.id) |
| 3 | `student_id` | `UUID` | **FK** → `Student.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Học sinh (students.id) |
| 4 | `request_time` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm gửi đơn báo nghỉ |
| 5 | `reason` | `TEXT` | — | NOT NULL | — | Lý do nghiệp vụ |
| 6 | `status` | `ENUM(LeaveStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 7 | `parent_approved_at` | `TIMESTAMP` | — | NULL | — | Thời điểm duyệt đơn báo nghỉ |
| 8 | `is_late_leave` | `BOOLEAN` | — | NOT NULL | `false` | Cờ báo nghỉ muộn (< 24h GS hoặc < 4h PH) |
| 9 | `rescheduled_to` | `TIMESTAMP` | — | NULL | — | Thời gian học bù Học sinh đề xuất |
| 10 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 11 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 12 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |

### 4.15. Bảng `tutor_bank_accounts` *(Model `TutorBankAccount`)*

- **Cụm nghiệp vụ:** 01. Tài khoản & Hồ sơ
- **Mô tả:** Tài khoản ngân hàng nhận hoàn cọc của Gia sư (mã hóa, tối đa 3 TK)

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `bank_name` | `VARCHAR(100)` | — | NOT NULL | — | Tên / mã ngân hàng |
| 4 | `account_holder` | `VARCHAR(100)` | — | NOT NULL | — | Tên chủ tài khoản ngân hàng |
| 5 | `account_number_encrypted` | `TEXT` | — | NOT NULL | — | Số tài khoản ngân hàng đã mã hóa bảo mật |
| 6 | `is_default` | `BOOLEAN` | — | NOT NULL | `false` | Cờ tài khoản ngân hàng mặc định |
| 7 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 8 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |
| 9 | `deleted_at` | `TIMESTAMP` | — | NULL | — | Thời điểm xóa mềm (NULL nếu còn hiệu lực) |
| 10 | `deleted_by` | `UUID` | — | NULL | — | Mã người dùng thực hiện xóa mềm |

### 4.16. Bảng `transactions` *(Model `Transaction`)*

- **Cụm nghiệp vụ:** 04. Bảo hành, Đánh giá & Tài chính
- **Mô tả:** Sổ giao dịch ký quỹ, hoàn cọc và tịch thu cọc
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorId, type, createdAt])`; `@@index([classId, createdAt])`; `@@index([type, status, createdAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `class_id` | `UUID` | **FK** → `Class.id` | NULL | — | Khóa ngoại trỏ tới Lớp học (classes.id) |
| 4 | `type` | `ENUM(TransactionType)` | — | NOT NULL | — | Phân loại nghiệp vụ (giao dịch / thông báo) |
| 5 | `amount` | `DECIMAL(12,2)` | — | NOT NULL | — | Số tiền giao dịch / hoàn cọc (VNĐ) |
| 6 | `status` | `ENUM(TransactionStatus)` | — | NOT NULL | — | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 7 | `reference` | `VARCHAR(255)` | — | NULL | — | Nội dung tham chiếu giao dịch |
| 8 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |

### 4.17. Bảng `notifications` *(Model `Notification`)*

- **Cụm nghiệp vụ:** 05. Hệ thống & Kiểm toán
- **Mô tả:** Thông báo nghiệp vụ gửi tới từng tài khoản người dùng
- **Chỉ mục tối ưu truy vấn:** `@@index([userId, isRead, createdAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `user_id` | `UUID` | **FK** → `User.id` | NOT NULL | — | Khóa ngoại trỏ tới Tài khoản (users.id) |
| 3 | `type` | `ENUM(NotificationType)` | — | NOT NULL | — | Phân loại nghiệp vụ (giao dịch / thông báo) |
| 4 | `title` | `VARCHAR(200)` | — | NOT NULL | — | Tiêu đề thông báo |
| 5 | `content` | `TEXT` | — | NOT NULL | — | Nội dung chi tiết thông báo |
| 6 | `is_read` | `BOOLEAN` | — | NOT NULL | `false` | Cờ đánh dấu đã đọc thông báo |
| 7 | `deep_link` | `VARCHAR(500)` | — | NULL | — | Đường dẫn điều hướng nhanh tới màn hình nghiệp vụ |
| 8 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |

### 4.18. Bảng `audit_logs` *(Model `AuditLog`)*

- **Cụm nghiệp vụ:** 05. Hệ thống & Kiểm toán
- **Mô tả:** Nhật ký kiểm toán bất biến ghi nhận giá trị trước – sau thao tác
- **Chỉ mục tối ưu truy vấn:** `@@index([entityType, entityId])`; `@@index([userId, createdAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `user_id` | `UUID` | **FK** → `User.id` | NULL | — | Khóa ngoại trỏ tới Tài khoản (users.id) |
| 3 | `action` | `VARCHAR(100)` | — | NOT NULL | — | Tên hành động nghiệp vụ được kiểm toán |
| 4 | `entity_type` | `VARCHAR(50)` | — | NOT NULL | — | Tên đối tượng / phân hệ bị tác động |
| 5 | `entity_id` | `UUID` | — | NOT NULL | — | Mã định danh bản ghi bị tác động |
| 6 | `old_value` | `JSONB` | — | NULL | — | Giá trị dữ liệu trước khi thay đổi (JSON) |
| 7 | `new_value` | `JSONB` | — | NULL | — | Giá trị dữ liệu sau khi thay đổi (JSON) |
| 8 | `ip_address` | `VARCHAR(45)` | — | NULL | — | Địa chỉ IP thực hiện thao tác |
| 9 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |

### 4.19. Bảng `reviews` *(Model `Review`)*

- **Cụm nghiệp vụ:** 04. Bảo hành, Đánh giá & Tài chính
- **Mô tả:** Đánh giá chất lượng gia sư (1–5 sao, kiểm duyệt, ghim trang chủ)
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorId, status])`; `@@index([classId])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `class_id` | `UUID` | **FK** → `Class.id` | NOT NULL | — | Khóa ngoại trỏ tới Lớp học (classes.id) |
| 3 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 4 | `parent_id` | `UUID` | **FK** → `Parent.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Phụ huynh (parents.id) |
| 5 | `rating` | `INT` | — | NOT NULL | `5` | Số sao đánh giá (1–5) |
| 6 | `comment` | `TEXT` | — | NULL | — | Nội dung nhận xét đánh giá |
| 7 | `status` | `ENUM(ReviewStatus)` | — | NOT NULL | `VISIBLE` | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 8 | `is_featured` | `BOOLEAN` | — | NOT NULL | `false` | Cờ ghim đánh giá nổi bật lên trang chủ |
| 9 | `admin_response` | `TEXT` | — | NULL | — | Nội dung phản hồi chính thức của trung tâm |
| 10 | `edit_history` | `JSONB` | — | NULL | — | Lịch sử các lần chỉnh sửa đánh giá (JSON) |
| 11 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 12 | `updated_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm cập nhật gần nhất |

### 4.20. Bảng `refund_slips` *(Model `RefundSlip`)*

- **Cụm nghiệp vụ:** 04. Bảo hành, Đánh giá & Tài chính
- **Mô tả:** Phiếu hoàn cọc qua VietQR, chứng từ chuyển khoản & SLA 72h
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorId, status])`; `@@index([status, autoCompleteDeadline])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `tutor_request_id` | `UUID` | **FK** → `TutorRequest.id` | NULL | — | Khóa ngoại trỏ tới Yêu cầu tìm gia sư (tutor_requests.id) |
| 4 | `class_id` | `UUID` | **FK** → `Class.id` | NULL | — | Khóa ngoại trỏ tới Lớp học (classes.id) |
| 5 | `amount` | `DECIMAL(12,2)` | — | NOT NULL | — | Số tiền giao dịch / hoàn cọc (VNĐ) |
| 6 | `reason_type` | `VARCHAR(50)` | — | NOT NULL | — | Mã nhóm lý do hoàn cọc |
| 7 | `reason_note` | `TEXT` | — | NULL | — | Ghi chú chi tiết lý do hoàn cọc |
| 8 | `status` | `ENUM(RefundStatus)` | — | NOT NULL | `PENDING_TRANSFER` | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 9 | `bank_name` | `VARCHAR(100)` | — | NULL | — | Tên / mã ngân hàng |
| 10 | `account_holder` | `VARCHAR(100)` | — | NULL | — | Tên chủ tài khoản ngân hàng |
| 11 | `account_number` | `VARCHAR(100)` | — | NULL | — | Số tài khoản nhận tiền hoàn cọc |
| 12 | `transfer_tx_code` | `VARCHAR(100)` | — | NULL | — | Mã giao dịch chuyển khoản ngân hàng |
| 13 | `receipt_image_url` | `VARCHAR(500)` | — | NULL | — | Đường dẫn ảnh biên lai chuyển khoản hoàn cọc |
| 14 | `transferred_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Admin xác nhận chuyển khoản hoàn cọc |
| 15 | `confirmed_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Gia sư xác nhận đã nhận tiền hoàn |
| 16 | `disputed_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Gia sư khiếu nại chưa nhận tiền hoàn |
| 17 | `dispute_note` | `TEXT` | — | NULL | — | Nội dung khiếu nại chưa nhận tiền hoàn |
| 18 | `auto_complete_deadline` | `TIMESTAMP` | — | NULL | — | Mốc hạn tự động hoàn tất phiếu sau SLA 72 giờ |
| 19 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 20 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |

### 4.21. Bảng `trial_assignments` *(Model `TrialAssignment`)*

- **Cụm nghiệp vụ:** 02. Tuyển chọn & Ghép lớp
- **Mô tả:** Lịch sử từng lần ghép gia sư & dạy thử của yêu cầu
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorRequestId, createdAt])`; `@@index([tutorId, adminVerdict])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_request_id` | `UUID` | **FK** → `TutorRequest.id` | NOT NULL | — | Khóa ngoại trỏ tới Yêu cầu tìm gia sư (tutor_requests.id) |
| 3 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 4 | `deposit_amount` | `DECIMAL(10,2)` | — | NULL | — | Tiền cọc cam kết 40% học phí tháng đầu (VNĐ) |
| 5 | `deposit_paid` | `BOOLEAN` | — | NOT NULL | `false` | Cờ đã xác nhận nhận đủ tiền cọc |
| 6 | `deposit_paid_at` | `TIMESTAMP` | — | NULL | — | Thời điểm Quản trị viên xác nhận nhận cọc |
| 7 | `trial_date` | `TIMESTAMP` | — | NULL | — | Ngày dạy thử đã thống nhất |
| 8 | `trial_completed` | `BOOLEAN` | — | NOT NULL | `false` | Cờ Gia sư xác nhận đã hoàn thành dạy thử |
| 9 | `client_passed` | `BOOLEAN` | — | NULL | — | Kết quả Phụ huynh đánh giá lượt dạy thử (ĐẠT / KHÔNG ĐẠT) |
| 10 | `client_feedback` | `TEXT` | — | NULL | — | Nhận xét / lý do của Phụ huynh cho lượt dạy thử |
| 11 | `tutor_notes` | `TEXT` | — | NULL | — | Nhật ký nội dung giảng dạy của Gia sư |
| 12 | `admin_verdict` | `VARCHAR(30)` | — | NULL | — | Phán quyết phân xử của Quản trị viên cho lượt dạy thử |
| 13 | `admin_note` | `TEXT` | — | NULL | — | Ghi chú kết luận phân xử của Quản trị viên |
| 14 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 15 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |

### 4.22. Bảng `warranty_claims` *(Model `WarrantyClaim`)*

- **Cụm nghiệp vụ:** 04. Bảo hành, Đánh giá & Tài chính
- **Mô tả:** Yêu cầu bảo hành đổi gia sư hoặc hủy lớp (đối chứng 3 bước)
- **Chỉ mục tối ưu truy vấn:** `@@index([classId, status])`; `@@index([parentId, status])`; `@@index([status, createdAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `class_id` | `UUID` | **FK** → `Class.id` | NOT NULL | — | Khóa ngoại trỏ tới Lớp học (classes.id) |
| 3 | `parent_id` | `UUID` | **FK** → `Parent.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Phụ huynh (parents.id) |
| 4 | `old_tutor_id` | `UUID` | **FK** → `Tutor.id` | NULL | — | Khóa ngoại trỏ tới Gia sư cũ trước khi đổi (tutors.id) |
| 5 | `reason` | `TEXT` | — | NOT NULL | — | Lý do nghiệp vụ |
| 6 | `notes` | `TEXT` | — | NULL | — | Ghi chú chi tiết / siêu dữ liệu đối chứng |
| 7 | `status` | `ENUM(WarrantyStatus)` | — | NOT NULL | `PENDING` | Trạng thái nghiệp vụ hiện tại của bản ghi |
| 8 | `resolution_note` | `TEXT` | — | NULL | — | Ghi chú kết luận xử lý bảo hành của Admin |
| 9 | `resolved_by` | `UUID` | — | NULL | — | Mã Quản trị viên xử lý bảo hành |
| 10 | `resolved_at` | `TIMESTAMP` | — | NULL | — | Thời điểm hoàn tất xử lý bảo hành |
| 11 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |
| 12 | `updated_at` | `TIMESTAMP` | — | NOT NULL | — | Thời điểm cập nhật gần nhất |

### 4.23. Bảng `karma_logs` *(Model `KarmaLog`)*

- **Cụm nghiệp vụ:** 04. Bảo hành, Đánh giá & Tài chính
- **Mô tả:** Nhật ký biến động điểm tín nhiệm Karma [0–150] của Gia sư
- **Chỉ mục tối ưu truy vấn:** `@@index([tutorId, createdAt])`

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `id` | `UUID` | **PK** | NOT NULL | `uuid(` | Khóa chính định danh duy nhất (UUID) |
| 2 | `tutor_id` | `UUID` | **FK** → `Tutor.id` | NOT NULL | — | Khóa ngoại trỏ tới hồ sơ Gia sư (tutors.id) |
| 3 | `delta` | `INT` | — | NOT NULL | — | Số điểm Karma cộng (+) hoặc trừ (-) |
| 4 | `reason` | `VARCHAR(255)` | — | NOT NULL | — | Lý do nghiệp vụ |
| 5 | `ref_type` | `VARCHAR(50)` | — | NULL | — | Loại nguồn phát sinh biến động Karma (TRIAL/LEAVE/DISPUTE/REVIEW) |
| 6 | `ref_id` | `UUID` | — | NULL | — | Mã bản ghi gốc phát sinh biến động Karma |
| 7 | `created_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm khởi tạo bản ghi |

### 4.24. Bảng `system_settings` *(Model `SystemSetting`)*

- **Cụm nghiệp vụ:** 05. Hệ thống & Kiểm toán
- **Mô tả:** Cấu hình hệ thống key-value (tài khoản ngân hàng VietQR nhận cọc...)

| STT | Tên cột SQL | Kiểu dữ liệu | Ràng buộc | Null | Mặc định | Mô tả |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `key` | `VARCHAR(100)` | **PK** | NOT NULL | — | Khóa cấu hình hệ thống duy nhất |
| 2 | `value` | `JSONB` | — | NOT NULL | — | Giá trị cấu hình hệ thống (JSON) |
| 3 | `updated_at` | `TIMESTAMP` | — | NOT NULL | `now(` | Thời điểm cập nhật gần nhất |
