# 📑 BÁO CÁO THIẾT KẾ: TẬP HỢP BIỂU ĐỒ TUẦN TỰ (SEQUENCE DIAGRAMS)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (TUTORING CRM SYSTEM)

> **Căn cứ nghiệp vụ:** [BieuDoVaDacTaChiTietUseCase_3Cong.md](BieuDoVaDacTaChiTietUseCase_3Cong.md)  
> **Nguyên tắc thiết kế:** Đối chiếu 1-1 với 53 Use Case con nguyên tử qua kiến trúc phân tầng 4 lớp chuẩn mực:  
> `Actor` ➔ `Boundary (UI Component)` ➔ `Controller (API Endpoint)` ➔ `Service (Business Logic)` ➔ `Database (ORM / PostgreSQL)`  
> **Chuẩn mô hình hóa:** UML 2.5 Sequence Diagram (render tự động bằng Mermaid)

---

# MỤC LỤC TỔNG THỂ

- [PHẦN 1: BẢNG MA TRẬN ĐỐI CHIẾU 1-1: 53 USE CASE VÀ BIỂU ĐỒ SEQUENCE](#phần-1-bảng-ma-trận-đối-chiếu-1-1-53-use-case-và-biểu-đồ-sequence)
- [PHẦN 2: CỔNG ADMIN (QUẢN TRỊ VIÊN) - 18 BIỂU ĐỒ TUẦN TỰ](#phần-2-cổng-admin-quản-trị-viên---18-biểu-đồ-tuần-tự)
  - [2.1. Phân hệ Quản lý người dùng - SEQ-ADM-01 đến 05](#21-phân-hệ-quản-lý-người-dùng---seq-adm-01-đến-05)
  - [2.2. Phân hệ Duyệt hồ sơ gia sư - SEQ-ADM-06 đến 10](#22-phân-hệ-duyệt-hồ-sơ-gia-sư---seq-adm-06-đến-10)
  - [2.3. Phân hệ Điều phối ghép lớp - SEQ-ADM-11 đến 13](#23-phân-hệ-điều-phối-ghép-lớp---seq-adm-11-đến-13)
  - [2.4. Phân hệ Quản lý lớp học - SEQ-ADM-14 đến 15](#24-phân-hệ-quản-lý-lớp-học---seq-adm-14-đến-15)
  - [2.5. Phân hệ Quản lý đánh giá - SEQ-ADM-16](#25-phân-hệ-quản-lý-đánh-giá---seq-adm-16)
  - [2.6. Phân hệ Báo cáo thống kê - SEQ-ADM-17 đến 18](#26-phân-hệ-báo-cáo-thống-kê---seq-adm-17-đến-18)
- [PHẦN 3: CỔNG PHỤ HUYNH (CLIENT PORTAL) - 16 BIỂU ĐỒ TUẦN TỰ](#phần-3-cổng-phụ-huynh-client-portal---16-biểu-đồ-tuần-tự)
  - [3.1. Phân hệ Quản lý hồ sơ con - SEQ-CLI-01 đến 04](#31-phân-hệ-quản-lý-hồ-sơ-con---seq-cli-01-đến-04)
  - [3.2. Phân hệ Yêu cầu tìm gia sư - SEQ-CLI-05 đến 12](#32-phân-hệ-yêu-cầu-tìm-gia-sư---seq-cli-05-đến-12)
  - [3.3. Phân hệ Theo dõi lớp học - SEQ-CLI-13 đến 16](#33-phân-hệ-theo-dõi-lớp-học---seq-cli-13-đến-16)
- [PHẦN 4: CỔNG GIA SƯ (TUTOR PORTAL) - 14 BIỂU ĐỒ TUẦN TỰ](#phần-4-cổng-gia-sư-tutor-portal---14-biểu-đồ-tuần-tự)
  - [4.1. Phân hệ Quản lý hồ sơ - SEQ-TUT-01 đến 05](#41-phân-hệ-quản-lý-hồ-sơ---seq-tut-01-đến-05)
  - [4.2. Phân hệ Danh sách lớp tuyển gia sư - SEQ-TUT-06 đến 07](#42-phân-hệ-danh-sách-lớp-tuyển-gia-sư---seq-tut-06-đến-07)
  - [4.3. Phân hệ Quản lý yêu cầu ứng tuyển - SEQ-TUT-08 đến 10](#43-phân-hệ-quản-lý-yêu-cầu-ứng-tuyển---seq-tut-08-đến-10)
  - [4.4. Phân hệ Quản lý lịch dạy - SEQ-TUT-11 đến 12](#44-phân-hệ-quản-lý-lịch-dạy---seq-tut-11-đến-12)
  - [4.5. Phân hệ Quản lý tiền cọc - SEQ-TUT-13 đến 14](#45-phân-hệ-quản-lý-tiền-cọc---seq-tut-13-đến-14)
- [PHẦN 5: CHỨC NĂNG DÙNG CHUNG (XÁC THỰC & TÀI KHOẢN) - SEQ-COM-01 ĐẾN 05](#phần-5-chức-năng-dùng-chung-xác-thực--tài-khoản---seq-com-01-đến-05)

---

# PHẦN 1: BẢNG MA TRẬN ĐỐI CHIẾU 1-1: 53 USE CASE VÀ BIỂU ĐỒ SEQUENCE

| STT | Phân hệ (Subsystem) | Mã Use Case Con | Tên Chức Năng Nguyên Tử | Mã Sequence Diagram |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Admin CRM** | `UC-ADM-01` | Xem danh sách người dùng | `SEQ-ADM-01` |
| 2 | | `UC-ADM-02` | Tìm kiếm người dùng | `SEQ-ADM-02` |
| 3 | | `UC-ADM-03` | Thêm tài khoản người dùng | `SEQ-ADM-03` |
| 4 | | `UC-ADM-04` | Sửa tài khoản người dùng | `SEQ-ADM-04` |
| 5 | | `UC-ADM-05` | Khóa tài khoản người dùng | `SEQ-ADM-05` |
| 6 | | `UC-ADM-06` | Xem danh sách hồ sơ gia sư | `SEQ-ADM-06` |
| 7 | | `UC-ADM-07` | Xem chi tiết hồ sơ gia sư | `SEQ-ADM-07` |
| 8 | | `UC-ADM-08` | Phê duyệt hồ sơ gia sư | `SEQ-ADM-08` |
| 9 | | `UC-ADM-09` | Từ chối hồ sơ gia sư | `SEQ-ADM-09` |
| 10 | | `UC-ADM-10` | Yêu cầu bổ sung hồ sơ gia sư | `SEQ-ADM-10` |
| 11 | | `UC-ADM-11` | Xem danh sách yêu cầu ghép lớp | `SEQ-ADM-11` |
| 12 | | `UC-ADM-12` | Ghép lớp gia sư | `SEQ-ADM-12` |
| 13 | | `UC-ADM-13` | Xử lý hoàn cọc | `SEQ-ADM-13` |
| 14 | | `UC-ADM-14` | Xem danh sách lớp học | `SEQ-ADM-14` |
| 15 | | `UC-ADM-15` | Xem chi tiết lớp học | `SEQ-ADM-15` |
| 16 | | `UC-ADM-16` | Xem danh sách đánh giá của phụ huynh | `SEQ-ADM-16` |
| 17 | | `UC-ADM-17` | Xem báo cáo thống kê | `SEQ-ADM-17` |
| 18 | | `UC-ADM-18` | Xuất báo cáo (Excel) | `SEQ-ADM-18` |
| 19 | **Phụ huynh (Client)** | `UC-CLI-01` | Xem danh sách hồ sơ con | `SEQ-CLI-01` |
| 20 | | `UC-CLI-02` | Thêm hồ sơ con | `SEQ-CLI-02` |
| 21 | | `UC-CLI-03` | Sửa hồ sơ con | `SEQ-CLI-03` |
| 22 | | `UC-CLI-04` | Xóa hồ sơ con | `SEQ-CLI-04` |
| 23 | | `UC-CLI-05` | Xem danh sách yêu cầu tìm gia sư | `SEQ-CLI-05` |
| 24 | | `UC-CLI-06` | Tạo yêu cầu tìm gia sư | `SEQ-CLI-06` |
| 25 | | `UC-CLI-07` | Sửa yêu cầu tìm gia sư (chưa có ứng tuyển) | `SEQ-CLI-07` |
| 26 | | `UC-CLI-08` | Hủy yêu cầu tìm gia sư | `SEQ-CLI-08` |
| 27 | | `UC-CLI-09` | Xem hồ sơ gia sư đề xuất ghép lớp | `SEQ-CLI-09` |
| 28 | | `UC-CLI-10` | Chấp thuận gia sư (chốt dạy thử) | `SEQ-CLI-10` |
| 29 | | `UC-CLI-11` | Từ chối gia sư | `SEQ-CLI-11` |
| 30 | | `UC-CLI-12` | Đánh giá dạy thử (Chốt lịch / Tìm mới) | `SEQ-CLI-12` |
| 31 | | `UC-CLI-13` | Xem danh sách lớp học | `SEQ-CLI-13` |
| 32 | | `UC-CLI-14` | Xem chi tiết lớp học | `SEQ-CLI-14` |
| 33 | | `UC-CLI-15` | Tạo yêu cầu báo nghỉ dời lịch | `SEQ-CLI-15` |
| 34 | | `UC-CLI-16` | Đánh giá gia sư qua từng buổi học | `SEQ-CLI-16` |
| 35 | **Gia sư (Tutor)** | `UC-TUT-01` | Xem hồ sơ cá nhân | `SEQ-TUT-01` |
| 36 | | `UC-TUT-02` | Thêm thông tin hồ sơ | `SEQ-TUT-02` |
| 37 | | `UC-TUT-03` | Sửa thông tin hồ sơ | `SEQ-TUT-03` |
| 38 | | `UC-TUT-04` | Xóa thông tin hồ sơ | `SEQ-TUT-04` |
| 39 | | `UC-TUT-05` | Gửi yêu cầu duyệt hồ sơ | `SEQ-TUT-05` |
| 40 | | `UC-TUT-06` | Xem danh sách lớp tuyển gia sư | `SEQ-TUT-06` |
| 41 | | `UC-TUT-07` | Ứng tuyển nhận lớp | `SEQ-TUT-07` |
| 42 | | `UC-TUT-08` | Xem danh sách yêu cầu ứng tuyển | `SEQ-TUT-08` |
| 43 | | `UC-TUT-09` | Nộp cọc VietQR | `SEQ-TUT-09` |
| 44 | | `UC-TUT-10` | Xác nhận lịch học chính thức | `SEQ-TUT-10` |
| 45 | | `UC-TUT-11` | Xem lịch dạy tuần/tháng | `SEQ-TUT-11` |
| 46 | | `UC-TUT-12` | Báo dời lịch dạy | `SEQ-TUT-12` |
| 47 | | `UC-TUT-13` | Xem lịch sử tiền cọc | `SEQ-TUT-13` |
| 48 | | `UC-TUT-14` | Xác nhận tiền hoàn cọc | `SEQ-TUT-14` |
| 49 | **Dùng chung** | `UC-COM-01` | Đăng ký tài khoản (OTP SMS) | `SEQ-COM-01` |
| 50 | | `UC-COM-02` | Đăng nhập & Điều hướng vai trò | `SEQ-COM-02` |
| 51 | | `UC-COM-03` | Đổi mật khẩu | `SEQ-COM-03` |
| 52 | | `UC-COM-04` | Quên mật khẩu & Đặt lại qua OTP | `SEQ-COM-04` |
| 53 | | `UC-COM-05` | Đăng xuất an toàn | `SEQ-COM-05` |

---

# PHẦN 2: CỔNG ADMIN (QUẢN TRỊ VIÊN) - 18 BIỂU ĐỒ TUẦN TỰ

## 2.1. Phân hệ Quản lý người dùng - SEQ-ADM-01 đến 05

### SEQ-ADM-01: Xem danh sách người dùng
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ UserManagementView
    participant Ctrl as 🎮 UserController
    participant Svc as ⚙️ UserService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm chọn "Quản lý người dùng"
    UI->>Ctrl: GET /api/v1/users (query: role, status, page)
    Ctrl->>Svc: findAllUsers(query)
    Svc->>DB: SELECT * FROM users ORDER BY createdAt DESC
    DB-->>Svc: usersList, totalCount
    Svc-->>Ctrl: UsersResponseDto
    Ctrl-->>UI: 200 OK (usersList)
    UI-->>Admin: Hiển thị bảng danh sách người dùng
```

### SEQ-ADM-02: Tìm kiếm người dùng
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ UserManagementView
    participant Ctrl as 🎮 UserController
    participant Svc as ⚙️ UserService
    participant DB as 🗄️ Database

    Admin->>UI: Nhập từ khóa (SĐT/Tên) & bấm Tìm kiếm
    UI->>Ctrl: GET /api/v1/users/search?keyword=...
    Ctrl->>Svc: searchUsers(keyword)
    Svc->>DB: SELECT * FROM users WHERE phone LIKE %keyword% OR fullName ILIKE %keyword%
    DB-->>Svc: matchedUsers
    Svc-->>Ctrl: SearchResultDto
    Ctrl-->>UI: 200 OK (matchedUsers)
    UI-->>Admin: Hiển thị kết quả tìm kiếm phù hợp
```

### SEQ-ADM-03: Thêm tài khoản người dùng
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ CreateUserModal
    participant Ctrl as 🎮 UserController
    participant Svc as ⚙️ UserService
    participant DB as 🗄️ Database

    Admin->>UI: Nhập Họ tên, SĐT, Email, Vai trò, Mật khẩu
    Admin->>UI: Bấm "Lưu tài khoản"
    UI->>Ctrl: POST /api/v1/users (CreateUserDto)
    Ctrl->>Svc: createUser(dto)
    Svc->>DB: SELECT id FROM users WHERE phone = dto.phone
    DB-->>Svc: null (chưa tồn tại)
    Svc->>Svc: hashPassword(dto.password)
    Svc->>DB: INSERT INTO users VALUES (...)
    DB-->>Svc: newUser
    Svc-->>Ctrl: UserCreatedDto
    Ctrl-->>UI: 201 Created
    UI-->>Admin: Thông báo "Thêm tài khoản thành công!"
```

### SEQ-ADM-04: Sửa tài khoản người dùng
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ EditUserModal
    participant Ctrl as 🎮 UserController
    participant Svc as ⚙️ UserService
    participant DB as 🗄️ Database

    Admin->>UI: Chỉnh sửa Họ tên, Email, Ghi chú & bấm "Lưu thay đổi"
    UI->>Ctrl: PUT /api/v1/users/:id (UpdateUserDto)
    Ctrl->>Svc: updateUser(id, dto)
    Svc->>DB: UPDATE users SET fullName = dto.fullName, email = dto.email WHERE id = id
    DB-->>Svc: updatedUser
    Svc-->>Ctrl: UserDetailDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Cập nhật tài khoản thành công!"
```

### SEQ-ADM-05: Khóa tài khoản người dùng
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ LockUserModal
    participant Ctrl as 🎮 UserController
    participant Svc as ⚙️ UserService
    participant DB as 🗄️ Database

    Admin->>UI: Nhập lý do khóa, chọn thời hạn & bấm "Xác nhận khóa"
    UI->>Ctrl: POST /api/v1/users/:id/lock (reason, duration)
    Ctrl->>Svc: lockUser(id, reason, duration)
    Svc->>DB: UPDATE users SET isLocked = true, lockReason = reason WHERE id = id
    DB-->>Svc: userLocked
    Svc->>DB: DELETE FROM sessions WHERE userId = id (Hủy phiên)
    DB-->>Svc: ok
    Svc-->>Ctrl: LockSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Đã khóa tài khoản thành công!"
```

---

## 2.2. Phân hệ Duyệt hồ sơ gia sư - SEQ-ADM-06 đến 10

### SEQ-ADM-06: Xem danh sách hồ sơ gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ TutorApprovalListView
    participant Ctrl as 🎮 TutorVerificationController
    participant Svc as ⚙️ TutorVerificationService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm chọn "Duyệt hồ sơ gia sư"
    UI->>Ctrl: GET /api/v1/tutor-profiles/pending
    Ctrl->>Svc: getPendingTutorProfiles()
    Svc->>DB: SELECT * FROM tutor_profiles WHERE kycStatus = 'PENDING'
    DB-->>Svc: profilesList
    Svc-->>Ctrl: List<TutorProfileSummaryDto>
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Hiển thị danh sách hồ sơ chờ duyệt
```

### SEQ-ADM-07: Xem chi tiết hồ sơ gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ TutorDetailKycModal
    participant Ctrl as 🎮 TutorVerificationController
    participant Svc as ⚙️ TutorVerificationService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm xem chi tiết hồ sơ gia sư
    UI->>Ctrl: GET /api/v1/tutor-profiles/:id/details
    Ctrl->>Svc: getTutorDetailForKyc(id)
    Svc->>DB: SELECT * FROM tutor_profiles JOIN tutor_documents ON ... WHERE id = id
    DB-->>Svc: profileDetails, documents
    Svc-->>Ctrl: TutorFullKycDto
    Ctrl-->>UI: 200 OK (ảnh CCCD, bằng cấp, môn dạy)
    UI-->>Admin: Hiển thị toàn bộ giấy tờ xác thực kèm công cụ phóng to ảnh
```

### SEQ-ADM-08: Phê duyệt hồ sơ gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ TutorDetailKycModal
    participant Ctrl as 🎮 TutorVerificationController
    participant Svc as ⚙️ TutorVerificationService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Admin->>UI: Bấm "Phê duyệt hồ sơ"
    UI->>Ctrl: POST /api/v1/tutor-profiles/:id/approve
    Ctrl->>Svc: approveTutorKyc(id, adminId)
    Svc->>DB: UPDATE tutor_profiles SET kycStatus = 'APPROVED', verifiedAt = NOW() WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: sendKycResultNotification(tutorId, "APPROVED")
    Noti-->>Svc: sent
    Svc-->>Ctrl: ApprovalResultDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Phê duyệt hồ sơ thành công, cấp tích xanh!"
```

### SEQ-ADM-09: Từ chối hồ sơ gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ RejectKycModal
    participant Ctrl as 🎮 TutorVerificationController
    participant Svc as ⚙️ TutorVerificationService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Admin->>UI: Nhập lý do từ chối & bấm "Xác nhận từ chối"
    UI->>Ctrl: POST /api/v1/tutor-profiles/:id/reject (reason)
    Ctrl->>Svc: rejectTutorKyc(id, reason, adminId)
    Svc->>DB: UPDATE tutor_profiles SET kycStatus = 'REJECTED', rejectReason = reason WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: sendKycResultNotification(tutorId, "REJECTED", reason)
    Noti-->>Svc: sent
    Svc-->>Ctrl: RejectResultDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Đã từ chối hồ sơ thành công!"
```

### SEQ-ADM-10: Yêu cầu bổ sung hồ sơ gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ RequestUpdateKycModal
    participant Ctrl as 🎮 TutorVerificationController
    participant Svc as ⚙️ TutorVerificationService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Admin->>UI: Nhập lời nhắn hướng dẫn chụp lại ảnh & bấm "Gửi yêu cầu"
    UI->>Ctrl: POST /api/v1/tutor-profiles/:id/request-update (message)
    Ctrl->>Svc: requestKycUpdate(id, message, adminId)
    Svc->>DB: UPDATE tutor_profiles SET kycStatus = 'UPDATE_REQUIRED', updateNote = message WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: sendKycActionNotification(tutorId, message)
    Noti-->>Svc: sent
    Svc-->>Ctrl: RequestUpdateResultDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Đã gửi yêu cầu bổ sung hồ sơ tới gia sư!"
```

---

## 2.3. Phân hệ Điều phối ghép lớp - SEQ-ADM-11 đến 13

### SEQ-ADM-11: Xem danh sách yêu cầu ghép lớp
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ MatchManagementView
    participant Ctrl as 🎮 TutoringMatchController
    participant Svc as ⚙️ TutoringMatchService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm chọn "Điều phối ghép lớp"
    UI->>Ctrl: GET /api/v1/requests/match-queue
    Ctrl->>Svc: getRequestsNeedingMatch()
    Svc->>DB: SELECT * FROM tutor_requests WHERE status IN ('OPEN', 'MATCHED', 'TRIAL')
    DB-->>Svc: requestsQueue
    Svc-->>Ctrl: List<MatchQueueItemDto>
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Hiển thị danh sách các lớp cần ghép
```

### SEQ-ADM-12: Ghép lớp gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ AssignTutorModal
    participant Ctrl as 🎮 TutoringMatchController
    participant Svc as ⚙️ TutoringMatchService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Admin->>UI: Chọn gia sư phù hợp từ danh sách gợi ý & bấm "Xác nhận gửi đề xuất"
    UI->>Ctrl: POST /api/v1/requests/:requestId/assign-tutor (tutorId)
    Ctrl->>Svc: assignTutorToRequest(requestId, tutorId, adminId)
    Svc->>DB: UPDATE tutor_requests SET matchedTutorId = tutorId, status = 'PROPOSED' WHERE id = requestId
    DB-->>Svc: ok
    Svc->>Noti: notifyParentNewProposedTutor(parentId, tutorId)
    Noti-->>Svc: sent
    Svc-->>Ctrl: AssignSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Đã gửi đề xuất gia sư tới phụ huynh!"
```

### SEQ-ADM-13: Xử lý hoàn cọc
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ ProcessRefundModal
    participant Ctrl as 🎮 DepositController
    participant Svc as ⚙️ DepositService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Admin->>UI: Nhập Mã giao dịch ngân hàng, tải ảnh biên lai chuyển tiền
    Admin->>UI: Bấm "Xác nhận đã chuyển tiền"
    UI->>Ctrl: POST /api/v1/deposits/:depositId/refund (bankRefCode, receiptImgUrl)
    Ctrl->>Svc: processDepositRefund(depositId, bankRefCode, receiptImgUrl, adminId)
    Svc->>DB: UPDATE deposits SET status = 'REFUNDED_PENDING_CONFIRM', bankRefCode = bankRefCode, receiptImg = receiptImgUrl WHERE id = depositId
    DB-->>Svc: ok
    Svc->>Noti: notifyTutorRefundTransferred(tutorId, depositId, receiptImgUrl)
    Noti-->>Svc: sent
    Svc-->>Ctrl: RefundProcessedDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Thông báo "Đã cập nhật chuyển tiền hoàn cọc, chờ gia sư xác nhận!"
```

---

## 2.4. Phân hệ Quản lý lớp học - SEQ-ADM-14 đến 15

### SEQ-ADM-14: Xem danh sách lớp học
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ ClassManagementView
    participant Ctrl as 🎮 ClassController
    participant Svc as ⚙️ ClassService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm chọn "Quản lý lớp học"
    UI->>Ctrl: GET /api/v1/classes (status, page)
    Ctrl->>Svc: getAllClasses(filter)
    Svc->>DB: SELECT * FROM classes JOIN subjects ON ... ORDER BY createdAt DESC
    DB-->>Svc: classesList, total
    Svc-->>Ctrl: ClassPaginationDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Hiển thị danh sách lớp học toàn hệ thống
```

### SEQ-ADM-15: Xem chi tiết lớp học
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ ClassDetail360View
    participant Ctrl as 🎮 ClassController
    participant Svc as ⚙️ ClassService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm xem chi tiết một lớp học
    UI->>Ctrl: GET /api/v1/classes/:id/360-detail
    Ctrl->>Svc: getClass360Detail(id)
    Svc->>DB: SELECT * FROM classes WHERE id = id (kèm lịch dạy, điểm danh, thông tin cọc)
    DB-->>Svc: fullClassData
    Svc-->>Ctrl: Class360DetailDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Hiển thị góc nhìn 360° toàn diện lớp học
```

---

## 2.5. Phân hệ Quản lý đánh giá - SEQ-ADM-16

### SEQ-ADM-16: Xem danh sách đánh giá của phụ huynh
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ ReviewManagementView
    participant Ctrl as 🎮 ReviewController
    participant Svc as ⚙️ ReviewService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm chọn "Quản lý đánh giá"
    UI->>Ctrl: GET /api/v1/reviews/official-classes
    Ctrl->>Svc: getOfficialClassReviews(query)
    Svc->>DB: SELECT * FROM session_reviews JOIN classes ON ... ORDER BY createdAt DESC
    DB-->>Svc: reviewsList
    Svc-->>Ctrl: List<ClassReviewDto>
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Hiển thị danh sách đánh giá số sao và nhận xét của phụ huynh
```

---

## 2.6. Phân hệ Báo cáo thống kê - SEQ-ADM-17 đến 18

### SEQ-ADM-17: Xem báo cáo thống kê
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ ReportDashboardView
    participant Ctrl as 🎮 ReportController
    participant Svc as ⚙️ ReportService
    participant DB as 🗄️ Database

    Admin->>UI: Chọn khoảng thời gian & xem báo cáo
    UI->>Ctrl: GET /api/v1/reports/summary?from=...&to=...
    Ctrl->>Svc: getDashboardSummary(from, to)
    Svc->>DB: Tính toán tổng lớp mới, tỷ lệ thành công, tổng cọc thu, tổng hoàn
    DB-->>Svc: aggregateData
    Svc-->>Ctrl: DashboardReportDto
    Ctrl-->>UI: 200 OK
    UI-->>Admin: Hiển thị các biểu đồ và chỉ số vận hành
```

### SEQ-ADM-18: Xuất báo cáo (Excel)
```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🛡️ Quản trị viên
    participant UI as 🖥️ ReportDashboardView
    participant Ctrl as 🎮 ReportController
    participant Svc as ⚙️ ReportService
    participant DB as 🗄️ Database

    Admin->>UI: Bấm "Xuất báo cáo Excel"
    UI->>Ctrl: GET /api/v1/reports/export-excel?from=...&to=...
    Ctrl->>Svc: generateExcelReport(from, to)
    Svc->>DB: Query chi tiết toàn bộ số liệu báo cáo
    DB-->>Svc: rawReportData
    Svc->>Svc: Build workbook Excel (.xlsx) chuẩn Unicode
    Svc-->>Ctrl: ExcelBufferStream
    Ctrl-->>UI: 200 OK (Binary stream attachment)
    UI-->>Admin: Trình duyệt tự động tải tệp tin Excel về máy
```

---

# PHẦN 3: CỔNG PHỤ HUYNH (CLIENT PORTAL) - 16 BIỂU ĐỒ TUẦN TỰ

## 3.1. Phân hệ Quản lý hồ sơ con - SEQ-CLI-01 đến 04

### SEQ-CLI-01: Xem danh sách hồ sơ con
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ ChildProfilesView
    participant Ctrl as 🎮 ChildProfileController
    participant Svc as ⚙️ ChildProfileService
    participant DB as 🗄️ Database

    Parent->>UI: Bấm chọn "Hồ sơ các con"
    UI->>Ctrl: GET /api/v1/children/my-children
    Ctrl->>Svc: getChildrenByParent(parentId)
    Svc->>DB: SELECT * FROM child_profiles WHERE parentId = parentId AND isDeleted = false
    DB-->>Svc: childrenList
    Svc-->>Ctrl: List<ChildProfileDto>
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Hiển thị danh thiếp các con
```

### SEQ-CLI-02: Thêm hồ sơ con
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ AddChildModal
    participant Ctrl as 🎮 ChildProfileController
    participant Svc as ⚙️ ChildProfileService
    participant DB as 🗄️ Database

    Parent->>UI: Nhập thông tin con & bấm "Lưu hồ sơ con"
    UI->>Ctrl: POST /api/v1/children (CreateChildDto)
    Ctrl->>Svc: createChild(parentId, dto)
    Svc->>DB: INSERT INTO child_profiles VALUES (parentId, fullName, grade, ...)
    DB-->>Svc: newChild
    Svc-->>Ctrl: ChildProfileDto
    Ctrl-->>UI: 201 Created
    UI-->>Parent: Thông báo "Thêm hồ sơ con thành công!"
```

### SEQ-CLI-03: Sửa hồ sơ con
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ EditChildModal
    participant Ctrl as 🎮 ChildProfileController
    participant Svc as ⚙️ ChildProfileService
    participant DB as 🗄️ Database

    Parent->>UI: Cập nhật khối lớp, học lực & bấm "Lưu thay đổi"
    UI->>Ctrl: PUT /api/v1/children/:id (UpdateChildDto)
    Ctrl->>Svc: updateChild(id, parentId, dto)
    Svc->>DB: UPDATE child_profiles SET grade = dto.grade, performance = dto.performance WHERE id = id AND parentId = parentId
    DB-->>Svc: updatedChild
    Svc-->>Ctrl: ChildProfileDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Cập nhật hồ sơ thành công!"
```

### SEQ-CLI-04: Xóa hồ sơ con
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ DeleteConfirmModal
    participant Ctrl as 🎮 ChildProfileController
    participant Svc as ⚙️ ChildProfileService
    participant DB as 🗄️ Database

    Parent->>UI: Bấm "Xác nhận xóa"
    UI->>Ctrl: DELETE /api/v1/children/:id
    Ctrl->>Svc: deleteChild(id, parentId)
    Svc->>DB: SELECT COUNT(*) FROM classes WHERE childId = id AND status = 'TEACHING'
    DB-->>Svc: 0 (không có lớp hoạt động)
    Svc->>DB: UPDATE child_profiles SET isDeleted = true WHERE id = id
    DB-->>Svc: ok
    Svc-->>Ctrl: DeleteSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Đã xóa hồ sơ con thành công!"
```

---

## 3.2. Phân hệ Yêu cầu tìm gia sư - SEQ-CLI-05 đến 12

### SEQ-CLI-05: Xem danh sách yêu cầu tìm gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ TutorRequestsView
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database

    Parent->>UI: Bấm chọn "Yêu cầu tìm gia sư"
    UI->>Ctrl: GET /api/v1/requests/my-requests
    Ctrl->>Svc: getRequestsByParent(parentId)
    Svc->>DB: SELECT * FROM tutor_requests WHERE parentId = parentId ORDER BY createdAt DESC
    DB-->>Svc: requestsList
    Svc-->>Ctrl: List<TutorRequestItemDto>
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Hiển thị danh sách các yêu cầu tìm gia sư
```

### SEQ-CLI-06: Tạo yêu cầu tìm gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ CreateRequestModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database

    Parent->>UI: Chọn con, môn học, số buổi/tuần, mức học phí & bấm "Đăng yêu cầu"
    UI->>Ctrl: POST /api/v1/requests (CreateRequestDto)
    Ctrl->>Svc: createRequest(parentId, dto)
    Svc->>Svc: Tính depositAmount = sessionsPerWeek * 250000
    Svc->>DB: INSERT INTO tutor_requests VALUES (..., depositAmount, status='OPEN')
    DB-->>Svc: newRequest
    Svc-->>Ctrl: TutorRequestDetailDto
    Ctrl-->>UI: 201 Created
    UI-->>Parent: Thông báo "Đăng yêu cầu tìm gia sư thành công!"
```

### SEQ-CLI-07: Sửa yêu cầu tìm gia sư (khi chưa có gia sư ứng tuyển)
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ EditRequestModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database

    Parent->>UI: Điều chỉnh môn/học phí & bấm "Lưu thay đổi"
    UI->>Ctrl: PUT /api/v1/requests/:id (UpdateRequestDto)
    Ctrl->>Svc: updateRequest(id, parentId, dto)
    Svc->>DB: SELECT status, matchedTutorId FROM tutor_requests WHERE id = id
    DB-->>Svc: status='OPEN', matchedTutorId=null
    Svc->>DB: UPDATE tutor_requests SET subject = dto.subject, fee = dto.fee WHERE id = id
    DB-->>Svc: updatedRequest
    Svc-->>Ctrl: TutorRequestDetailDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Cập nhật yêu cầu thành công!"
```

### SEQ-CLI-08: Hủy yêu cầu tìm gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ CancelRequestModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database

    Parent->>UI: Chọn lý do hủy & bấm "Xác nhận hủy"
    UI->>Ctrl: POST /api/v1/requests/:id/cancel (reason)
    Ctrl->>Svc: cancelRequest(id, parentId, reason)
    Svc->>DB: UPDATE tutor_requests SET status = 'CANCELLED', cancelReason = reason WHERE id = id
    DB-->>Svc: ok
    Svc-->>Ctrl: CancelSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Hủy yêu cầu thành công!"
```

### SEQ-CLI-09: Xem hồ sơ gia sư đề xuất ghép lớp
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ ProposedTutorModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database

    Parent->>UI: Bấm "Xem hồ sơ gia sư"
    UI->>Ctrl: GET /api/v1/requests/:id/proposed-tutor
    Ctrl->>Svc: getProposedTutor(id, parentId)
    Svc->>DB: SELECT * FROM tutor_profiles WHERE id = matchedTutorId
    DB-->>Svc: tutorData (đã ẩn SĐT & địa chỉ chi tiết)
    Svc-->>Ctrl: ProposedTutorDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Hiển thị hồ sơ năng lực gia sư đề xuất
```

### SEQ-CLI-10: Chấp thuận gia sư (chốt buổi dạy thử)
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ ScheduleTrialModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Parent->>UI: Chọn ngày giờ dạy thử, ghi chú & bấm "Xác nhận chốt lịch"
    UI->>Ctrl: POST /api/v1/requests/:id/accept-tutor (trialDateTime, notes)
    Ctrl->>Svc: acceptTutorAndScheduleTrial(id, parentId, trialDateTime, notes)
    Svc->>DB: UPDATE tutor_requests SET status = 'TRIAL_SCHEDULED', trialDateTime = trialDateTime WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: notifyTutorParentAccepted(tutorId, trialDateTime)
    Noti-->>Svc: sent
    Svc-->>Ctrl: TrialScheduledDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Chấp thuận gia sư thành công! Chờ gia sư nộp cọc."
```

### SEQ-CLI-11: Từ chối gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ RejectProposedModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Parent->>UI: Chọn lý do từ chối & bấm "Xác nhận"
    UI->>Ctrl: POST /api/v1/requests/:id/reject-tutor (reason)
    Ctrl->>Svc: rejectProposedTutor(id, parentId, reason)
    Svc->>DB: UPDATE tutor_requests SET matchedTutorId = null, status = 'OPEN' WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: notifyAdminTutorRejectedByParent(id, reason)
    Noti-->>Svc: sent
    Svc-->>Ctrl: RejectSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Đã ghi nhận, trung tâm sẽ điều phối gia sư khác!"
```

### SEQ-CLI-12: Đánh giá dạy thử (Chốt lịch chính thức hoặc Tìm gia sư mới)
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ TrialEvaluationModal
    participant Ctrl as 🎮 TutorRequestController
    participant Svc as ⚙️ TutorRequestService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    alt Đánh giá ĐẠT
        Parent->>UI: Chọn "ĐẠT", chốt thời khóa biểu chính thức & bấm "Gửi"
        UI->>Ctrl: POST /api/v1/requests/:id/evaluate-trial (result='PASSED', schedule)
        Ctrl->>Svc: handleTrialPassed(id, parentId, schedule)
        Svc->>DB: INSERT INTO classes VALUES (...) & UPDATE tutor_requests SET status='CONVERTED'
        DB-->>Svc: newClass
        Svc->>Noti: notifyTutorTrialPassed(tutorId, schedule)
        Noti-->>Svc: sent
        Svc-->>Ctrl: TrialEvaluationResultDto
        Ctrl-->>UI: 200 OK
        UI-->>Parent: Thông báo "Chốt lớp chính thức thành công!"
    else Đánh giá KHÔNG ĐẠT
        Parent->>UI: Chọn "KHÔNG ĐẠT", nhập lý do & bấm "Gửi"
        UI->>Ctrl: POST /api/v1/requests/:id/evaluate-trial (result='FAILED', reason)
        Ctrl->>Svc: handleTrialFailed(id, parentId, reason)
        Svc->>DB: UPDATE tutor_requests SET status='TRIAL_FAILED', failReason=reason
        DB-->>Svc: ok
        Svc->>DB: INSERT INTO refund_queue VALUES (depositId, reason)
        DB-->>Svc: ok
        Svc->>Noti: notifyAdminTrialFailed(id, reason)
        Noti-->>Svc: sent
        Svc-->>Ctrl: TrialEvaluationResultDto
        Ctrl-->>UI: 200 OK
        UI-->>Parent: Thông báo "Đã ghi nhận! Trung tâm đang tìm gia sư mới cho con."
    end
```

---

## 3.3. Phân hệ Theo dõi lớp học - SEQ-CLI-13 đến 16

### SEQ-CLI-13: Xem danh sách lớp học
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ MyClassesView
    participant Ctrl as 🎮 ClassController
    participant Svc as ⚙️ ClassService
    participant DB as 🗄️ Database

    Parent->>UI: Bấm chọn "Lớp học của con"
    UI->>Ctrl: GET /api/v1/classes/my-classes
    Ctrl->>Svc: getClassesByParent(parentId)
    Svc->>DB: SELECT * FROM classes WHERE parentId = parentId
    DB-->>Svc: classesList
    Svc-->>Ctrl: List<ClassCardDto>
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Hiển thị danh sách các lớp học đang diễn ra
```

### SEQ-CLI-14: Xem chi tiết lớp học
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ ClassDetailView
    participant Ctrl as 🎮 ClassController
    participant Svc as ⚙️ ClassService
    participant DB as 🗄️ Database

    Parent->>UI: Bấm xem chi tiết một lớp học
    UI->>Ctrl: GET /api/v1/classes/:id/detail
    Ctrl->>Svc: getClassDetail(id, parentId)
    Svc->>DB: SELECT * FROM classes JOIN sessions ON ... WHERE id = id
    DB-->>Svc: classDetail, sessionsHistory
    Svc-->>Ctrl: ClassDetailDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Hiển thị thời khóa biểu và nhật ký học tập từng buổi
```

### SEQ-CLI-15: Tạo yêu cầu báo nghỉ dời lịch
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ RequestLeaveModal
    participant Ctrl as 🎮 ClassSessionController
    participant Svc as ⚙️ ClassSessionService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Parent->>UI: Chọn lý do nghỉ, giờ đề xuất học bù & bấm "Gửi yêu cầu"
    UI->>Ctrl: POST /api/v1/sessions/:id/request-leave (reason, makeupDate)
    Ctrl->>Svc: requestLeaveSession(id, parentId, reason, makeupDate)
    Svc->>DB: UPDATE sessions SET status = 'LEAVE_REQUESTED', leaveReason = reason, proposedMakeup = makeupDate WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: notifyTutorParentLeaveRequest(tutorId, id, makeupDate)
    Noti-->>Svc: sent
    Svc-->>Ctrl: LeaveRequestSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Parent: Thông báo "Gửi yêu cầu báo nghỉ thành công!"
```

### SEQ-CLI-16: Đánh giá gia sư qua từng buổi học
```mermaid
sequenceDiagram
    autonumber
    actor Parent as 👤 Phụ huynh
    participant UI as 🖥️ SessionRatingModal
    participant Ctrl as 🎮 ReviewController
    participant Svc as ⚙️ ReviewService
    participant DB as 🗄️ Database

    Parent->>UI: Chọn số sao (1-5 sao), nhập nhận xét & bấm "Gửi đánh giá"
    UI->>Ctrl: POST /api/v1/sessions/:id/reviews (rating, comment)
    Ctrl->>Svc: createSessionReview(id, parentId, rating, comment)
    Svc->>DB: INSERT INTO session_reviews VALUES (id, parentId, rating, comment)
    DB-->>Svc: newReview
    Svc->>DB: Cập nhật điểm uy tín trung bình của gia sư
    DB-->>Svc: ok
    Svc-->>Ctrl: ReviewCreatedDto
    Ctrl-->>UI: 201 Created
    UI-->>Parent: Thông báo "Cảm ơn bạn đã gửi đánh giá chất lượng!"
```

---

# PHẦN 4: CỔNG GIA SƯ (TUTOR PORTAL) - 14 BIỂU ĐỒ TUẦN TỰ

## 4.1. Phân hệ Quản lý hồ sơ - SEQ-TUT-01 đến 05

### SEQ-TUT-01: Xem hồ sơ cá nhân
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ TutorProfileView
    participant Ctrl as 🎮 TutorProfileController
    participant Svc as ⚙️ TutorProfileService
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm chọn "Hồ sơ cá nhân"
    UI->>Ctrl: GET /api/v1/tutor-profiles/me
    Ctrl->>Svc: getMyProfile(tutorId)
    Svc->>DB: SELECT * FROM tutor_profiles WHERE userId = tutorId
    DB-->>Svc: profileData
    Svc-->>Ctrl: TutorProfileDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Hiển thị thông tin hồ sơ và trạng thái duyệt KYC
```

### SEQ-TUT-02: Thêm thông tin hồ sơ
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ UploadDocumentModal
    participant Ctrl as 🎮 TutorProfileController
    participant Svc as ⚙️ TutorProfileService
    participant DB as 🗄️ Database

    Tutor->>UI: Tải ảnh CCCD / Bằng cấp hoặc đăng ký môn dạy
    UI->>Ctrl: POST /api/v1/tutor-profiles/documents (file, docType)
    Ctrl->>Svc: uploadDocument(tutorId, file, docType)
    Svc->>DB: INSERT INTO tutor_documents VALUES (tutorId, docType, fileUrl)
    DB-->>Svc: ok
    Svc-->>Ctrl: UploadSuccessDto
    Ctrl-->>UI: 201 Created
    UI-->>Tutor: Thông báo "Thêm thông tin hồ sơ thành công!"
```

### SEQ-TUT-03: Sửa thông tin hồ sơ
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ EditProfileModal
    participant Ctrl as 🎮 TutorProfileController
    participant Svc as ⚙️ TutorProfileService
    participant DB as 🗄️ Database

    Tutor->>UI: Cập nhật STK ngân hàng, Địa chỉ & bấm "Lưu thay đổi"
    UI->>Ctrl: PUT /api/v1/tutor-profiles/me (UpdateTutorDto)
    Ctrl->>Svc: updateMyProfile(tutorId, dto)
    Svc->>DB: UPDATE tutor_profiles SET bankAccount = dto.bankAccount, bankName = dto.bankName WHERE userId = tutorId
    DB-->>Svc: updatedProfile
    Svc-->>Ctrl: TutorProfileDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Thông báo "Cập nhật hồ sơ thành công!"
```

### SEQ-TUT-04: Xóa thông tin hồ sơ
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ DeleteDocumentModal
    participant Ctrl as 🎮 TutorProfileController
    participant Svc as ⚙️ TutorProfileService
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm "Xóa" trên môn học hoặc tài liệu cũ
    UI->>Ctrl: DELETE /api/v1/tutor-profiles/documents/:docId
    Ctrl->>Svc: deleteDocument(docId, tutorId)
    Svc->>DB: DELETE FROM tutor_documents WHERE id = docId AND tutorId = tutorId
    DB-->>Svc: ok
    Svc-->>Ctrl: DeleteSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Thông báo "Đã xóa mục thông tin thành công!"
```

### SEQ-TUT-05: Gửi yêu cầu duyệt hồ sơ
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ TutorProfileView
    participant Ctrl as 🎮 TutorProfileController
    participant Svc as ⚙️ TutorProfileService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Tutor->>UI: Bấm "Gửi yêu cầu duyệt hồ sơ"
    UI->>Ctrl: POST /api/v1/tutor-profiles/submit-kyc
    Ctrl->>Svc: submitProfileForKyc(tutorId)
    Svc->>DB: UPDATE tutor_profiles SET kycStatus = 'PENDING', submittedAt = NOW() WHERE userId = tutorId
    DB-->>Svc: ok
    Svc->>Noti: notifyAdminNewKycSubmission(tutorId)
    Noti-->>Svc: sent
    Svc-->>Ctrl: KycSubmittedDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Thông báo "Hồ sơ đã được gửi duyệt thành công!"
```

---

## 4.2. Phân hệ Danh sách lớp tuyển gia sư - SEQ-TUT-06 đến 07

### SEQ-TUT-06: Xem danh sách lớp tuyển gia sư
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ AvailableClassesView
    participant Ctrl as 🎮 ClassController
    participant Svc as ⚙️ ClassService
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm chọn "Lớp mới tuyển gia sư"
    UI->>Ctrl: GET /api/v1/classes/open-recruitment
    Ctrl->>Svc: getOpenClasses(query)
    Svc->>DB: SELECT * FROM tutor_requests WHERE status = 'OPEN'
    DB-->>Svc: openClassesList
    Svc-->>Ctrl: List<OpenClassItemDto>
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Hiển thị danh sách các lớp đang tuyển gia sư
```

### SEQ-TUT-07: Ứng tuyển nhận lớp
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ ApplyClassModal
    participant Ctrl as 🎮 TutoringMatchController
    participant Svc as ⚙️ TutoringMatchService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Tutor->>UI: Nhập lời giới thiệu & bấm "Xác nhận ứng tuyển"
    UI->>Ctrl: POST /api/v1/classes/:requestId/apply (introMessage)
    Ctrl->>Svc: applyForClass(requestId, tutorId, introMessage)
    Svc->>DB: INSERT INTO tutor_applications VALUES (requestId, tutorId, introMessage, status='PENDING')
    DB-->>Svc: ok
    Svc->>Noti: notifyAdminAndParentNewApplicant(requestId, tutorId)
    Noti-->>Svc: sent
    Svc-->>Ctrl: ApplicationSuccessDto
    Ctrl-->>UI: 201 Created
    UI-->>Tutor: Thông báo "Ứng tuyển thành công! Vui lòng chờ phản hồi."
```

---

## 4.3. Phân hệ Quản lý yêu cầu ứng tuyển - SEQ-TUT-08 đến 10

### SEQ-TUT-08: Xem danh sách yêu cầu ứng tuyển
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ MyApplicationsView
    participant Ctrl as 🎮 TutoringMatchController
    participant Svc as ⚙️ TutoringMatchService
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm chọn "Lớp đã ứng tuyển"
    UI->>Ctrl: GET /api/v1/tutors/my-applications
    Ctrl->>Svc: getMyApplications(tutorId)
    Svc->>DB: SELECT * FROM tutor_applications WHERE tutorId = tutorId
    DB-->>Svc: applicationsList
    Svc-->>Ctrl: List<ApplicationStatusDto>
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Hiển thị tiến độ các lớp đã ứng tuyển
```

### SEQ-TUT-09: Nộp cọc VietQR
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ VietQRDepositModal
    participant Ctrl as 🎮 PaymentController
    participant Svc as ⚙️ PaymentService
    participant Bank as 🏦 VietQR Gateway
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm "Nộp cọc ngay"
    UI->>Ctrl: POST /api/v1/payments/generate-vietqr (requestId)
    Ctrl->>Svc: generateVietQR(tutorId, requestId)
    Svc->>Bank: Create payment link & QR payload
    Bank-->>Svc: qrCodeData, transferContent
    Svc-->>Ctrl: VietQrResponseDto
    Ctrl-->>UI: 200 OK (QR Code)
    UI-->>Tutor: Hiển thị mã VietQR chuyển khoản

    Tutor->>Bank: Quét mã QR & chuyển khoản từ Mobile Banking
    Bank->>Ctrl: Webhook Payment Received (refCode, amount)
    Ctrl->>Svc: verifyAndConfirmDeposit(webhookData)
    Svc->>DB: UPDATE deposits SET status = 'HELD' & UPDATE tutor_requests SET isDepositPaid = true
    DB-->>Svc: ok
    Svc->>DB: Mở khóa quyền xem SĐT và Địa chỉ phụ huynh
    DB-->>Svc: ok
    Svc-->>UI: WebSocket Event: "DEPOSIT_SUCCESS"
    UI-->>Tutor: Mở khóa ngay lập tức Số điện thoại và Địa chỉ nhà phụ huynh
```

### SEQ-TUT-10: Xác nhận lịch học chính thức
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ ConfirmScheduleModal
    participant Ctrl as 🎮 ClassController
    participant Svc as ⚙️ ClassService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Tutor->>UI: Kiểm tra TKB & bấm "Xác nhận nhận lớp chính thức"
    UI->>Ctrl: POST /api/v1/classes/:id/confirm-official-schedule
    Ctrl->>Svc: confirmOfficialSchedule(id, tutorId)
    Svc->>DB: UPDATE classes SET status = 'TEACHING', isConfirmedByTutor = true WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: notifyParentClassOfficiallyStarted(parentId, id)
    Noti-->>Svc: sent
    Svc-->>Ctrl: ClassConfirmedDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Thông báo "Chúc mừng bạn đã chính thức nhận lớp thành công!"
```

---

## 4.4. Phân hệ Quản lý lịch dạy - SEQ-TUT-11 đến 12

### SEQ-TUT-11: Xem lịch dạy tuần/tháng
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ TutorScheduleView
    participant Ctrl as 🎮 ClassSessionController
    participant Svc as ⚙️ ClassSessionService
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm chọn "Lịch dạy của tôi"
    UI->>Ctrl: GET /api/v1/sessions/my-schedule?view=week
    Ctrl->>Svc: getTutorSchedule(tutorId, view)
    Svc->>DB: SELECT * FROM sessions WHERE tutorId = tutorId ORDER BY sessionDate ASC
    DB-->>Svc: sessionsList
    Svc-->>Ctrl: List<ScheduleSessionDto>
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Hiển thị lưới thời khóa biểu các ca dạy trực quan
```

### SEQ-TUT-12: Báo dời lịch dạy
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ RescheduleModal
    participant Ctrl as 🎮 ClassSessionController
    participant Svc as ⚙️ ClassSessionService
    participant DB as 🗄️ Database
    participant Noti as 🔔 NotificationService

    Tutor->>UI: Nhập lý do dời lịch, đề xuất ca dạy bù & bấm "Gửi yêu cầu"
    UI->>Ctrl: POST /api/v1/sessions/:id/reschedule (reason, proposedMakeup)
    Ctrl->>Svc: requestReschedule(id, tutorId, reason, proposedMakeup)
    Svc->>DB: UPDATE sessions SET status = 'RESCHEDULE_REQUESTED', rescheduleReason = reason WHERE id = id
    DB-->>Svc: ok
    Svc->>Noti: notifyParentTutorReschedule(parentId, id, proposedMakeup)
    Noti-->>Svc: sent
    Svc-->>Ctrl: RescheduleSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Thông báo "Đã gửi yêu cầu dời lịch tới phụ huynh!"
```

---

## 4.5. Phân hệ Quản lý tiền cọc - SEQ-TUT-13 đến 14

### SEQ-TUT-13: Xem lịch sử tiền cọc
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ DepositHistoryView
    participant Ctrl as 🎮 DepositController
    participant Svc as ⚙️ DepositService
    participant DB as 🗄️ Database

    Tutor->>UI: Bấm chọn "Ví cọc & Đối soát"
    UI->>Ctrl: GET /api/v1/deposits/my-history
    Ctrl->>Svc: getDepositHistory(tutorId)
    Svc->>DB: SELECT * FROM deposits WHERE tutorId = tutorId ORDER BY createdAt DESC
    DB-->>Svc: depositsList
    Svc-->>Ctrl: List<DepositHistoryDto>
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Hiển thị danh sách các khoản tiền cọc và trạng thái hoàn trả
```

### SEQ-TUT-14: Xác nhận tiền hoàn cọc
```mermaid
sequenceDiagram
    autonumber
    actor Tutor as 👨‍🏫 Gia sư
    participant UI as 🖥️ ConfirmRefundModal
    participant Ctrl as 🎮 DepositController
    participant Svc as ⚙️ DepositService
    participant DB as 🗄️ Database

    Tutor->>UI: Xem ảnh biên lai Admin tải lên & bấm "Xác nhận đã nhận tiền"
    UI->>Ctrl: POST /api/v1/deposits/:id/confirm-refund-received
    Ctrl->>Svc: confirmRefundReceived(id, tutorId)
    Svc->>DB: UPDATE deposits SET status = 'REFUNDED_COMPLETED', confirmedAt = NOW() WHERE id = id
    DB-->>Svc: ok
    Svc-->>Ctrl: RefundCompleteDto
    Ctrl-->>UI: 200 OK
    UI-->>Tutor: Thông báo "Giao dịch hoàn cọc đã kết thúc thành công!"
```

---

# PHẦN 5: CHỨC NĂNG DÙNG CHUNG (XÁC THỰC & PHÂN QUYỀN 3 PHÂN HỆ) - SEQ-COM-01 ĐẾN 06

### SEQ-COM-01: Đăng ký tài khoản từ Landing Page (Tùy chọn Phụ huynh / Gia sư)
```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Khách truy cập (Landing Page)
    participant UI as 🖥️ RegisterView (/register)
    participant Ctrl as 🎮 AuthController
    participant Svc as ⚙️ AuthService
    participant DB as 🗄️ Database

    User->>UI: Bấm "Đăng ký" từ Landing Page, chọn vai trò (Phụ huynh / Gia sư)
    User->>UI: Nhập Họ tên, Số điện thoại, Mật khẩu & bấm "Tạo Tài Khoản"
    UI->>Ctrl: POST /api/v1/auth/register (fullName, phone, password, role)
    Ctrl->>Svc: registerUser(dto)
    Svc->>DB: SELECT id FROM users WHERE phone = phone
    DB-->>Svc: null (chưa tồn tại)
    Svc->>Svc: hashPassword(password)
    Svc->>DB: INSERT INTO users (fullName, phone, passwordHash, role, isActive=true)
    DB-->>Svc: newUserRecord
    alt role == 'PARENT'
        Svc->>DB: INSERT INTO parent_profiles (userId) VALUES (newUser.id)
        DB-->>Svc: parentProfileCreated
    else role == 'TUTOR'
        Svc->>DB: INSERT INTO tutor_profiles (userId, approvalStatus='DRAFT') VALUES (newUser.id)
        DB-->>Svc: tutorProfileCreated
    end
    Svc->>Svc: generateTokens(newUser.id, newUser.role)
    Svc-->>Ctrl: AuthResponseDto (accessToken, role, userProfile)
    Ctrl-->>UI: 201 Created (Token + Role)
    alt role == 'PARENT'
        UI-->>User: Tự động điều hướng vào Cổng Phụ huynh (/client)
    else role == 'TUTOR'
        UI-->>User: Tự động điều hướng vào Cổng Gia sư (/tutor/profile) để hoàn thiện KYC
    end
```

### SEQ-COM-02: Đăng nhập chung & Tự động phân quyền Role (Phụ huynh & Gia sư)
```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Phụ huynh / Gia sư
    participant UI as 🖥️ CommonLoginView (/login)
    participant Ctrl as 🎮 AuthController
    participant Svc as ⚙️ AuthService
    participant DB as 🗄️ Database

    User->>UI: Nhập SĐT và Mật khẩu & bấm "Đăng nhập" (Không cần chọn vai trò)
    UI->>Ctrl: POST /api/v1/auth/login (phone, password)
    Ctrl->>Svc: authenticateUser(phone, password)
    Svc->>DB: SELECT * FROM users WHERE phone = phone
    DB-->>Svc: userRecord
    Svc->>Svc: verifyPasswordHash(password, userRecord.passwordHash)
    alt Mật khẩu không chính xác
        Svc-->>Ctrl: Throw UnauthorizedException ("Sai thông tin đăng nhập")
        Ctrl-->>UI: 401 Unauthorized
        UI-->>User: Hiển thị lỗi: "Số điện thoại hoặc mật khẩu không đúng"
    else Tài khoản bị khóa (isActive == false hoặc BANNED)
        Svc-->>Ctrl: Throw ForbiddenException ("Tài khoản đã bị tạm khóa")
        Ctrl-->>UI: 403 Forbidden
        UI-->>User: Hiển thị cảnh báo: "Tài khoản bị khóa - Liên hệ Hotline"
    else Xác thực thành công (Active User)
        Svc->>Svc: generateJwtToken(userRecord.id, userRecord.role)
        Svc-->>Ctrl: LoginSuccessDto (accessToken, role, fullName)
        Ctrl-->>UI: 200 OK (Token + Role)
        UI->>UI: Lưu AccessToken vào LocalStorage/Cookie
        alt userRecord.role == 'PARENT'
            UI-->>User: Điều hướng tự động vào Cổng Phụ huynh (/client)
        else userRecord.role == 'TUTOR'
            UI-->>User: Điều hướng tự động vào Cổng Gia sư (/tutor)
        end
    end
```

### SEQ-COM-03: Đăng nhập Cổng Quản trị Admin bảo mật riêng biệt (/admin)
```mermaid
sequenceDiagram
    autonumber
    actor AdminUser as 🛡️ Nhân sự Quản trị (Admin/Sales/Academic)
    participant UI as 🖥️ AdminLoginView (/admin)
    participant Ctrl as 🎮 AuthController
    participant Guard as 🔒 AdminRbacGuard
    participant Svc as ⚙️ AuthService
    participant DB as 🗄️ Database

    AdminUser->>UI: Truy cập đường dẫn riêng biệt /admin
    AdminUser->>UI: Nhập SĐT/Tài khoản & Mật khẩu đặc quyền, bấm "Đăng Nhập Quản Trị"
    UI->>Ctrl: POST /api/v1/auth/admin-login (phone, password)
    Ctrl->>Svc: authenticateAdmin(phone, password)
    Svc->>DB: SELECT * FROM users WHERE phone = phone
    DB-->>Svc: userRecord
    Svc->>Svc: verifyPasswordHash(password, userRecord.passwordHash)
    Svc->>Guard: checkAdminPrivileges(userRecord.role)
    alt userRecord.role KHÔNG thuộc nhóm quản trị (PARENT hoặc TUTOR)
        Guard-->>Ctrl: Throw ForbiddenException ("Từ chối quyền truy cập cổng Quản trị")
        Ctrl-->>UI: 403 Forbidden
        UI-->>AdminUser: Cảnh báo: "Bạn không có quyền truy cập vào Phân hệ Quản trị!"
    else userRecord.role thuộc (ADMIN, SALES, ACADEMIC, ACCOUNTANT)
        Guard-->>Svc: Authorized
        Svc->>Svc: generateAdminJwtToken(userRecord.id, userRecord.role)
        Svc-->>Ctrl: AdminAuthSuccessDto (accessToken, role, permissions)
        Ctrl-->>UI: 200 OK
        UI->>UI: Lưu AdminSession an toàn
        UI-->>AdminUser: Mở Bảng Điều Hành Sneat CRM Admin (/admin) với 6 Phân hệ
    end
```

### SEQ-COM-04: Đổi mật khẩu tài khoản
```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Người dùng (Mọi phân hệ)
    participant UI as 🖥️ ChangePasswordModal
    participant Ctrl as 🎮 AuthController
    participant Svc as ⚙️ AuthService
    participant DB as 🗄️ Database

    User->>UI: Nhập Mật khẩu hiện tại, Mật khẩu mới & bấm "Lưu mật khẩu mới"
    UI->>Ctrl: POST /api/v1/auth/change-password (oldPass, newPass)
    Ctrl->>Svc: changePassword(userId, oldPass, newPass)
    Svc->>DB: SELECT passwordHash FROM users WHERE id = userId
    DB-->>Svc: currentHash
    Svc->>Svc: verifyPassword(oldPass, currentHash)
    Svc->>DB: UPDATE users SET passwordHash = hash(newPass) WHERE id = userId
    DB-->>Svc: ok
    Svc-->>Ctrl: ChangePasswordSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>User: Thông báo "Đổi mật khẩu thành công!"
```

### SEQ-COM-05: Quên mật khẩu & Đặt lại qua OTP
```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Người dùng (Phụ huynh / Gia sư)
    participant UI as 🖥️ ForgotPasswordView (/forgot-password)
    participant Ctrl as 🎮 AuthController
    participant Svc as ⚙️ AuthService
    participant SMS as 📱 SMS Gateway
    participant DB as 🗄️ Database

    User->>UI: Nhập Số điện thoại đã đăng ký & bấm "Gửi mã OTP"
    UI->>Ctrl: POST /api/v1/auth/forgot-password (phone)
    Ctrl->>Svc: sendPasswordResetOtp(phone)
    Svc->>DB: SELECT id FROM users WHERE phone = phone
    DB-->>Svc: userFound
    Svc->>SMS: Gửi mã xác thực OTP 6 chữ số
    SMS-->>User: Tin nhắn SMS OTP
    Svc-->>Ctrl: OtpSentSuccessDto
    Ctrl-->>UI: 200 OK

    User->>UI: Nhập mã OTP và Mật khẩu mới mong muốn & bấm "Xác nhận đặt lại"
    UI->>Ctrl: POST /api/v1/auth/reset-password (phone, otp, newPassword)
    Ctrl->>Svc: resetPassword(phone, otp, newPassword)
    Svc->>DB: UPDATE users SET passwordHash = hash(newPassword) WHERE phone = phone
    DB-->>Svc: ok
    Svc-->>Ctrl: ResetSuccessDto
    Ctrl-->>UI: 200 OK
    UI-->>User: Thông báo "Mật khẩu mới đã được đặt lại thành công! Vui lòng đăng nhập."
```

### SEQ-COM-06: Đăng xuất an toàn khỏi hệ thống
```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Người dùng (Mọi phân hệ)
    participant UI as 🖥️ HeaderNavLayout
    participant Ctrl as 🎮 AuthController
    participant Svc as ⚙️ AuthService
    participant DB as 🗄️ Database

    User->>UI: Bấm vào ảnh đại diện và bấm "Đăng xuất"
    UI->>Ctrl: POST /api/v1/auth/logout
    Ctrl->>Svc: logoutUser(userId, token)
    Svc->>DB: DELETE FROM sessions WHERE userId = userId (Thu hồi Token)
    DB-->>Svc: ok
    Svc-->>Ctrl: LogoutSuccessDto
    Ctrl-->>UI: 200 OK
    UI->>UI: Xóa sạch AccessToken & UserProfile trong LocalStorage / Cookie
    UI-->>User: Chuyển hướng người dùng về trang Đăng nhập chính (/login)
```

