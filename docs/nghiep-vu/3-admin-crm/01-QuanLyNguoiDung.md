# 👥 QUẢN LÝ NGƯỜI DÙNG (ADMIN CRM)

> **Mã Use Case Cha:** `UC_A1` - Quản lý người dùng  
> **Tác nhân:** Admin (Quản trị viên)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 5: Cổng Admin)

---

## 1. Mục Tiêu Nghiệp Vụ
Quản lý toàn bộ danh sách tài khoản người dùng trong hệ thống (chỉ bao gồm tài khoản **Client - Phụ huynh** và **Tutor - Gia sư**), thực hiện tra cứu, cập nhật thông tin và kiểm soát trạng thái hoạt động (khóa/mở khóa).

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem / tìm kiếm danh sách tài khoản
- **Mô tả:** Admin tìm kiếm và lọc danh sách người dùng trên bảng dữ liệu.
- **Bộ lọc tìm kiếm:**
  + Lọc theo vai trò: `Tất cả` / `Client (Phụ huynh)` / `Tutor (Gia sư)`.
  + Lọc theo trạng thái tài khoản: `Đang hoạt động (Active)` / `Đang bị khóa (Blocked)`.
  + Thanh tìm kiếm: Tìm nhanh theo Họ tên, Số điện thoại hoặc Email.

### 2.2. UC Con: Xem chi tiết tài khoản
- **Mô tả:** Xem toàn diện hồ sơ người dùng:
  + Thông tin đăng ký, ngày tham gia, ngày đăng nhập gần nhất.
  + Đối với Phụ huynh: Danh sách con, các yêu cầu tìm gia sư đã tạo, các lớp đang học.
  + Đối với Gia sư: Trình độ, trường đào tạo, các lớp đã nhận, lịch sử tiền cọc, số sao đánh giá.

### 2.3. UC Con: Cập nhật thông tin tài khoản
- **Mô tả:** Hỗ trợ người dùng điều chỉnh thông tin cá nhân (SĐT, Email, Địa chỉ) khi họ có yêu cầu hỗ trợ qua tổng đài hoặc email trung tâm.

### 2.4. UC Con: Khóa / mở khóa tài khoản
- **Quy tắc nghiệp vụ bắt buộc:**
  > **BẮT BUỘC NHẬP LÝ DO:** Khi Admin chọn thao tác "Khóa tài khoản", hệ thống hiển thị hộp thoại bắt buộc Admin phải nhập lý do khóa (ví dụ: "Vi phạm cam kết giờ dạy 3 lần", "Gia sư có hành vi không chuẩn mực", "Tài khoản có dấu hiệu mạo danh").
- **Hệ quả khi khóa:**
  + Tài khoản bị thu hồi phiên đăng nhập ngay lập tức.
  + Khi người dùng cố gắng đăng nhập lại, hệ thống hiển thị thông báo lỗi kèm **chính xác lý do khóa** do Admin đã nhập.
- **Mở khóa tài khoản:** Admin có thể bấm "Mở khóa tài khoản" sau khi người dùng đã giải trình hoặc khắc phục vi phạm.
