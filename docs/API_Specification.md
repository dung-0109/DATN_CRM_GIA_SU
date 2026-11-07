# 📡 TÀI LIỆU ĐẶC TẢ API (API SPECIFICATION) - BẢN CHUẨN HÓA THEO UC CHỐT

> **Hệ thống:** CRM Trung tâm Gia Sư  
> **Căn cứ tài liệu:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Bản chốt Use Case cha/con và luồng hệ thống)  
> **Giao thức:** RESTful JSON API  
> **Xác thực:** Bearer JWT Token  
> **Địa chỉ API Base:** `http://localhost:3000/api/v1`

---

## 1. Authentication & Common Endpoints (Xác thực & Dùng chung)

### 1.1. Đăng ký tài khoản
- **POST** `/auth/register`
- **Body:**
  ```json
  {
    "phone": "0912345678",
    "password": "Password123",
    "fullName": "Nguyễn Văn Cha",
    "role": "PARENT" // hoặc "TUTOR"
  }
  ```
- **Response:** `{ "message": "Đăng ký thành công, vui lòng nhập mã OTP để kích hoạt", "userId": "..." }`

### 1.2. Xác thực OTP
- **POST** `/auth/verify-otp`
- **Body:** `{ "phone": "0912345678", "otp": "123456" }`
- **Response:** `{ "message": "Xác thực tài khoản thành công", "accessToken": "..." }`

### 1.3. Đăng nhập
- **POST** `/auth/login`
- **Body:** `{ "phone": "0912345678", "password": "Password123" }`
- **Response:**
  ```json
  {
    "accessToken": "ey...",
    "user": { "id": "...", "phone": "...", "role": "PARENT", "fullName": "..." },
    "profiles": [{ "id": "...", "type": "PARENT", "name": "Nguyễn Văn Cha" }]
  }
  ```

### 1.4. Đổi mật khẩu
- **POST** `/auth/change-password`
- **Body:** `{ "oldPassword": "...", "newPassword": "..." }`

---

## 2. Client Portal Endpoints (Cổng Phụ Huynh)

### 2.1. Quản lý hồ sơ con
- **GET** `/students/my`: Lấy danh sách con của phụ huynh hiện tại.
- **POST** `/students`: Thêm mới hồ sơ con.
  ```json
  {
    "fullName": "Nguyễn Minh Khang",
    "gender": "Nam",
    "dateOfBirth": "2012-05-15",
    "grade": "Lớp 8",
    "school": "THCS Lê Quý Đôn",
    "academicLevel": "AVERAGE",
    "targetGoal": "Thi vào lớp 10 chuyên",
    "personalityTraits": "Năng động, thích giải bài tập thực tế"
  }
  ```
- **PUT** `/students/:id`: Cập nhật thông tin hồ sơ con.
- **DELETE** `/students/:id`: Xóa hồ sơ con.

### 2.2. Quản lý yêu cầu tìm gia sư
- **POST** `/tutor-requests`: Tạo yêu cầu tìm gia sư mới.
  ```json
  {
    "studentId": "...",
    "subject": "Toán",
    "grade": "Lớp 8",
    "scheduleNotes": "Tối Thứ 3 và Thứ 6 lúc 18h30 - 20h30",
    "sessionsPerWeek": 2, // Căn cứ tính cọc cho gia sư: 2 * 250k = 500k
    "budgetPerSession": 250000,
    "tutorGenderPref": "ANY",
    "learningMode": "OFFLINE",
    "address": "Số 15 đường Cầu Giấy, Hà Nội",
    "tutorTypePref": "TEACHER",
    "requirements": "Gia sư kiên nhẫn, có kinh nghiệm bồi dưỡng học sinh yếu"
  }
  ```
- **GET** `/tutor-requests/my`: Lấy danh sách yêu cầu của phụ huynh cùng trạng thái chi tiết.
- **PUT** `/tutor-requests/:id`: Sửa yêu cầu (khi chưa ghép gia sư).
- **POST** `/tutor-requests/:id/cancel`: Hủy yêu cầu.
- **POST** `/tutor-requests/:id/approve-proposed-tutor`: Phụ huynh duyệt đồng ý gia sư được Admin đề xuất $\rightarrow$ Chuyển sang chờ gia sư nộp cọc.
- **POST** `/tutor-requests/:id/reject-proposed-tutor`: Phụ huynh từ chối gia sư được đề xuất kèm lý do $\rightarrow$ Admin ghép lại.
- **POST** `/tutor-requests/:id/propose-trial-schedule`: Phụ huynh đề xuất lịch dạy thử.
  ```json
  {
    "trialSchedule": "Thứ 7 lúc 19:00",
    "trialDate": "2026-10-25"
  }
  ```
- **POST** `/tutor-requests/:id/evaluate-trial`: Phụ huynh đánh giá kết quả dạy thử.
  ```json
  {
    "outcome": "PASSED", // hoặc "FAILED"
    "comment": "Gia sư dạy rất nhiệt tình, giảng giải dễ hiểu",
    "finalSessionsPerWeek": 1 // Nếu giảm từ 2 xuống 1 buổi, hệ thống tự động hoàn cọc chênh lệch
  }
  ```

### 2.3. Theo dõi lớp học chính thức
- **GET** `/classes`: Lấy danh sách lớp học chính thức của phụ huynh.
- **GET** `/classes/:id`: Xem chi tiết hợp đồng lớp học, lịch học, nhật ký buổi học.
- **POST** `/classes/:id/review`: Gửi đánh giá số sao (1-5 sao) và nhận xét gia sư.
- **POST** `/classes/:id/dispute`: Gửi khiếu nại lên trung tâm.

---

## 3. Tutor Portal Endpoints (Cổng Gia Sư)

### 3.1. Quản lý hồ sơ năng lực
- **GET** `/tutor/profile`: Xem hồ sơ gia sư và trạng thái kiểm duyệt (`status`, `approvalNotes`).
- **PUT** `/tutor/profile`: Cập nhật thông tin cá nhân, trình độ, kinh nghiệm.
- **POST** `/tutor/upload-kyc`: Tải lên ảnh CCCD, thẻ sinh viên, bằng cấp, chứng chỉ.
- **POST** `/tutor/submit-verification`: Bấm gửi hồ sơ sang Admin chờ duyệt (`PENDING_REVIEW`).

### 3.2. Quản lý nhận lớp & Dạy thử
- **GET** `/tutor-requests/assigned`: Xem danh sách yêu cầu mà Admin đã đề xuất và Phụ huynh đã duyệt (chưa thấy SĐT và địa chỉ nhà phụ huynh).
- **POST** `/finance/deposit`: Gia sư đồng ý nhận lớp và nộp tiền cọc qua mã VietQR.
  ```json
  {
    "requestId": "...",
    "amount": 500000
  }
  ```
  *(Sau khi nộp cọc thành công, API trả về thông tin liên hệ phụ huynh).*
- **POST** `/tutor-requests/:id/reject-assignment`: Gia sư từ chối nhận lớp được đề xuất kèm lý do.
- **POST** `/tutor-requests/:id/respond-trial-schedule`: Gia sư phản hồi lịch dạy thử do phụ huynh đề xuất.
  ```json
  {
    "agree": true,
    "counterSchedule": "Nếu bận có thể đề xuất ngày khác"
  }
  ```
- **POST** `/tutor-requests/:id/complete-trial`: Gia sư bấm xác nhận đã hoàn thành buổi dạy thử.
- **POST** `/tutor-requests/:id/evaluate-trial-tutor`: Gia sư gửi đánh giá buổi dạy thử về học sinh.
- **POST** `/tutor-requests/:id/confirm-official-schedule`: Gia sư xác nhận thời khóa biểu chính thức sau khi phụ huynh chốt.

### 3.3. Quản lý lịch dạy chính thức
- **GET** `/tutor/classes`: Danh sách các lớp học chính thức đang dạy.
- **POST** `/sessions/:id/checkin`: Xác nhận / Điểm danh hoàn thành buổi dạy.
- **POST** `/sessions/:id/diary`: Ghi nhật ký buổi học (kiến thức đã dạy, nhận xét học sinh, bài tập).
- **POST** `/leave/tutor`: Gửi đơn xin dời lịch buổi dạy kèm lý do và lịch dạy bù đề xuất.

### 3.4. Quản lý tiền cọc & Đối soát hoàn cọc
- **GET** `/finance/tutor-deposits`: Xem danh sách tất cả các khoản cọc và trạng thái (Đã nộp, Hoàn đủ, Hoàn một phần, Trung tâm giữ).
- **GET** `/finance/refund-slips/my`: Xem danh sách phiếu hoàn cọc cùng mã giao dịch và ảnh biên lai Admin đã chuyển.
- **POST** `/finance/refund-slips/:id/confirm-received`: Gia sư bấm "Xác nhận đã nhận được tiền" $\rightarrow$ Phiếu hoàn tất (`COMPLETED`).
- **POST** `/finance/refund-slips/:id/report-dispute`: Gia sư bấm "Báo chưa nhận được tiền" kèm phản ánh $\rightarrow$ Chuyển Admin xử lý (`DISPUTED`).

---

## 4. Admin CRM Endpoints (Cổng Quản Trị Viên)

### 4.1. Quản lý người dùng
- **GET** `/crm/users`: Lấy danh sách tài khoản Client và Tutor (hỗ trợ phân trang, lọc theo vai trò, trạng thái).
- **GET** `/crm/users/:id`: Xem chi tiết thông tin và lịch sử tài khoản.
- **PUT** `/crm/users/:id`: Cập nhật thông tin tài khoản hỗ trợ khách hàng.
- **POST** `/crm/users/:id/lock`: Khóa tài khoản (**bắt buộc nhập lý do khóa**).
  ```json
  {
    "lockReason": "Vi phạm quy chế giảng dạy 3 lần"
  }
  ```
- **POST** `/crm/users/:id/unlock`: Mở khóa tài khoản người dùng.

### 4.2. Quản lý duyệt hồ sơ gia sư
- **GET** `/crm/tutors/pending`: Xem danh sách hồ sơ gia sư chờ duyệt.
- **GET** `/crm/tutors/:id/kyc`: Xem chi tiết hồ sơ và ảnh chứng từ KYC phóng to.
- **POST** `/crm/tutors/:id/review`: Phê duyệt hoặc từ chối hồ sơ gia sư.
  ```json
  {
    "status": "APPROVED", // hoặc "REJECTED", "NEED_UPDATE"
    "notes": "Hồ sơ đầy đủ, bằng tốt nghiệp đạt chuẩn"
  }
  ```

### 4.3. Điều phối ghép lớp & Xử lý cọc
- **GET** `/matching/requests`: Danh sách tất cả yêu cầu tìm gia sư và tiến trình điều phối.
- **GET** `/matching/requests/:id/suggest`: Gợi ý các gia sư phù hợp theo môn, lớp, địa bàn và lịch rảnh.
- **POST** `/matching/requests/:id/propose`: Gán / đề xuất gia sư cho yêu cầu $\rightarrow$ Gửi sang phụ huynh duyệt.
  ```json
  {
    "tutorId": "..."
  }
  ```
- **POST** `/matching/requests/:id/verdict-trial`: Admin xét kết quả dạy thử khi phụ huynh đánh giá không đạt.
  ```json
  {
    "verdict": "FAILED_NO_FAULT", // hoặc "FAILED_TUTOR_FAULT"
    "refundAction": "REFUND_FULL", // hoặc "FORFEIT"
    "note": "Học sinh đổi ý, không có lỗi từ phía gia sư"
  }
  ```
- **POST** `/matching/requests/:id/rematch`: Ghép lại gia sư khác cho phụ huynh khi bị từ chối hoặc thử không đạt.
- **GET** `/finance/refund-slips`: Xem danh sách tất cả các phiếu hoàn cọc trong hệ thống.
- **POST** `/finance/refund-slips/:id/transfer`: Admin xác nhận đã chuyển tiền hoàn qua ngân hàng.
  ```json
  {
    "transferTxCode": "FT261022987654",
    "receiptImageUrl": "https://cdn.trungtamgiasu.com/receipts/rec_001.jpg",
    "note": "Đã chuyển khoản thành công qua VCB"
  }
  ```
- **POST** `/finance/refund-slips/:id/resolve-dispute`: Admin xử lý khiếu nại gia sư báo chưa nhận tiền hoàn.

### 4.4. Tra cứu lớp học
- **GET** `/crm/classes`: Tra cứu danh sách lớp học theo bộ lọc trạng thái, môn, gia sư, phụ huynh.
- **GET** `/crm/classes/:id/full-history`: Xem chi tiết 360 độ: hợp đồng, lịch học, nhật ký bài học, đánh giá, lịch sử cọc, lịch sử ghép trước khi thành lớp.

### 4.5. Quản lý đánh giá & khiếu nại
- **GET** `/crm/reviews`: Danh sách tất cả đánh giá của phụ huynh.
- **POST** `/crm/reviews/:id/toggle-visibility`: Ẩn hoặc hiển thị công khai đánh giá.
- **POST** `/crm/reviews/:id/respond`: Admin gửi câu trả lời phản hồi chính thức cho đánh giá.

### 4.6. Báo cáo thống kê & Doanh thu cọc
- **GET** `/crm/stats/overview`: Thống kê tổng số lớp, gia sư, phụ huynh, tỷ lệ thành công.
- **GET** `/crm/stats/escrow-revenue`: Thống kê dòng tiền cọc (Tổng thu, Doanh thu giữ lại, Tổng tiền hoàn trả).
- **GET** `/crm/stats/export`: Xuất dữ liệu báo cáo sang file Excel hoặc PDF.
