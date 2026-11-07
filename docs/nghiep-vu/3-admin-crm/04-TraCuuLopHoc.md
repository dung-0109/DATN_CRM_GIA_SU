# 🔍 TRA CỨU LỚP HỌC (ADMIN CRM)

> **Mã Use Case Cha:** `UC_A4` - Tra cứu lớp học  
> **Tác nhân:** Admin (Quản trị viên)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 5: Cổng Admin)

---

## 1. Mục Tiêu Nghiệp Vụ
Đây là kho dữ liệu trung tâm lưu trữ toàn diện thông tin mọi lớp học đã và đang diễn ra trong hệ thống, phục vụ tra cứu, giám sát hợp đồng và truy vết lịch sử khi có tranh chấp hoặc thanh kiểm tra.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem / tìm kiếm danh sách lớp
- **Mô tả:** Màn hình bảng dữ liệu tổng hợp toàn bộ các lớp học với các công cụ lọc mạnh mẽ:
  + Lọc theo trạng thái: `Đang giảng dạy (TEACHING)` / `Đã đóng/kết thúc (CLOSED)`.
  + Lọc theo môn học (Toán, Lý, Hóa, Ngoại ngữ...).
  + Lọc theo khu vực địa bàn (Quận/Huyện).
  + Tìm kiếm theo Tên gia sư, Tên phụ huynh, Tên học sinh hoặc Mã lớp học.

### 2.2. UC Con: Xem chi tiết lớp học
- **Mô tả:** Màn hình hồ sơ lớp học 360 độ chứa đầy đủ 7 khối thông tin liên kết:
  1. `Thông tin lớp học`: Môn, khối lớp, hình thức học, thời khóa biểu hàng tuần, mức học phí / buổi.
  2. `Thông tin các bên liên quan`:
     * Phụ huynh: Họ tên, số điện thoại, địa chỉ nhà.
     * Gia sư: Họ tên, số điện thoại, trường đại học, phân loại (Giáo viên / Sinh viên).
     * Học sinh: Họ tên, ngày sinh, trường đang học, đặc điểm lực học.
  3. `Lịch học & Điểm danh`: Lịch sử tất cả các buổi học đã diễn ra, ngày giờ và tình trạng điểm danh.
  4. `Lịch báo dời / nghỉ`: Lịch sử các lần gia sư hoặc học sinh xin dời lịch và các buổi học bù đã xếp.
  5. `Nhật ký buổi học`: Toàn bộ nội dung bài học, nhận xét tiếp thu và bài tập về nhà do gia sư ghi chép sau từng buổi.
  6. `Đánh giá & Khiếu nại`: Điểm số sao và các phản hồi định kỳ của phụ huynh dành cho gia sư.
  7. `Lịch sử tiền cọc & Lịch sử ghép trước khi thành lớp`:
     * Khoản cọc gia sư đã đóng, thời gian đóng, tình trạng giữ cọc.
     * Toàn bộ lịch sử các ứng viên gia sư từng được Admin đề xuất trước đó, lý do phụ huynh từ chối (nếu có), chi tiết buổi dạy thử trước khi lớp được chốt chính thức.
