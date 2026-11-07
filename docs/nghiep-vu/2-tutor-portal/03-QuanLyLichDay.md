# 📅 QUẢN LÝ LỊCH DẠY CHÍNH THỨC (TUTOR PORTAL)

> **Mã Use Case Cha:** `UC_T3` - Quản lý lịch dạy (chỉ cho lớp chính thức)  
> **Tác nhân:** Tutor (Gia sư)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 4: Cổng Tutor)

---

## 1. Mục Tiêu Nghiệp Vụ
Phân hệ này hỗ trợ gia sư quản lý lịch trình giảng dạy hàng tuần, thực hiện điểm danh buổi dạy, ghi nhật ký bài học cho từng buổi và gửi yêu cầu xin dời lịch học khi có việc bận đột xuất.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem lịch dạy
- **Mô tả:** Lịch biểu trực quan theo dạng Tuần / Tháng, hiển thị tất cả các ca dạy của các lớp chính thức đang phụ trách.
- **Thông tin ca dạy:** Tên học sinh, môn học, thời gian bắt đầu - kết thúc, địa chỉ nhà học sinh.

### 2.2. UC Con: Xác nhận / Điểm danh buổi dạy
- **Mô tả:** Sau khi hoàn thành ca dạy thực tế, gia sư bấm "Xác nhận hoàn thành ca dạy".
- **Ghi nhận trạng thái:** Buổi học chuyển từ `SCHEDULED` sang `ATTENDED`, ghi nhận thời gian bắt đầu và kết thúc thực tế.

### 2.3. UC Con: Ghi nhật ký buổi học
- **Mô tả:** Gia sư nhập tóm tắt nội dung bài học để phụ huynh theo dõi tiến độ học tập của con.
- **Nội dung ghi nhật ký:**
  + Bài học lý thuyết / dạng bài tập đã ôn luyện.
  + Đánh giá mức độ hiểu bài và thái độ tập trung của học sinh (Thang điểm hoặc nhận xét).
  + Khối lượng bài tập về nhà được giao và hạn nộp.

### 2.4. UC Con: Báo nghỉ / đổi lịch buổi dạy (`extend`)
- **Mô tả:** Gia sư chủ động xin dời lịch khi có lịch thi hoặc việc cá nhân bận.
- **Quy tắc:**
  + Bắt buộc nhập lý do xin nghỉ.
  + Đề xuất thời gian học bù dự kiến.
  + Yêu cầu được gửi thông báo tới Phụ huynh để phụ huynh xác nhận đồng ý hoặc chọn ngày bù khác.
