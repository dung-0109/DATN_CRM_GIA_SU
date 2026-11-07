# 🎓 THEO DÕI LỚP HỌC CHÍNH THỨC (CLIENT PORTAL)

> **Mã Use Case Cha:** `UC_C3` - Theo dõi lớp học  
> **Tác nhân:** Client (Phụ huynh)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 3: Cổng Client)

---

## 1. Mục Tiêu Nghiệp Vụ
Phân hệ này dành riêng cho việc quản trị và giám sát các **Lớp học chính thức** đã hình thành sau khi vượt qua giai đoạn dạy thử thành công. Phụ huynh sử dụng phân hệ này để theo dõi tiến độ học tập hàng tuần của con, đối soát nhật ký bài giảng của gia sư, gửi đánh giá định kỳ và khiếu nại nếu phát sinh vi phạm.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem danh sách / chi tiết lớp học
- **Điều kiện hiển thị:** Lớp học chỉ xuất hiện trong mục này khi đã được chốt chính thức (`ClassStatus = TEACHING` hoặc `CLOSED`).
- **Thông tin chi tiết hiển thị:**
  + Tên môn học, khối lớp, tên con theo học.
  + Gia sư đảm nhiệm: Họ tên, số điện thoại, ảnh đại diện, đánh giá sao.
  + Thời khóa biểu chuẩn hàng tuần (ví dụ: Thứ 3 và Thứ 6 lúc 18h30 - 20h30).
  + Mức học phí thỏa thuận / buổi.
  + Tổng số buổi đã học trong tháng và tổng số buổi học lũy kế.

### 2.2. UC Con: Xem lịch học và nhật ký buổi học
- **Mô tả:** Phụ huynh theo dõi chi tiết từng buổi học đã diễn ra hoặc sắp tới theo thời gian thực.
- **Nội dung hiển thị từng buổi học:**
  + `Thời gian học`: Ngày học, giờ bắt đầu và kết thúc thực tế.
  + `Trạng thái điểm danh`: `ATTENDED` (Gia sư và học sinh có mặt đầy đủ), `CANCELLED_BY_TUTOR` (Gia sư xin phép dời lịch), `CANCELLED_BY_STUDENT` (Gia đình xin nghỉ).
  + `Nhật ký buổi học của gia sư`:
    * Kiến thức đã giảng dạy: Bài học, dạng toán/ngữ pháp đã hoàn thành.
    * Đánh giá mức độ tiếp thu: Khả năng làm bài tập, thái độ tập trung của con.
    * Bài tập về nhà: Bài tập được giao cần hoàn thành trước buổi tới.

### 2.3. UC Con: Gửi đánh giá lớp / gia sư (`extend`)
- **Mô tả:** Phụ huynh có thể chủ động đánh giá chất lượng gia sư sau từng tháng hoặc sau các mốc học tập.
- **Biểu mẫu đánh giá:**
  + Số sao đánh giá: 1 đến 5 sao.
  + Tiêu chí nhận xét: Chuyên môn, sự đúng giờ, sự tiến bộ của con, tinh thần trách nhiệm.
  + Nhận xét tự do.
- **Tác động:** Đánh giá này sẽ được cập nhật vào điểm số trung bình công khai của gia sư và gửi tới Admin để trung tâm theo dõi chất lượng.

### 2.4. UC Con: Gửi khiếu nại (`extend`)
- **Mô tả:** Cho phép phụ huynh gửi khiếu nại trực tiếp lên trung tâm khi xảy ra các sự việc vi phạm hợp đồng hoặc mâu thuẫn trong quá trình học tập.
- **Các trường hợp khiếu nại phổ biến:**
  + Gia sư đến trễ nhiều lần hoặc tự ý hủy buổi học không báo trước.
  + Gia sư sử dụng điện thoại, không tập trung dạy học.
  + Tranh chấp về số buổi học cần thanh toán trong tháng.
- **Quy trình xử lý:** Khiếu nại được chuyển vào hàng đợi của Admin để liên hệ hai bên xác minh và giải quyết.

---

## 3. Lưu Ý Về Việc Đổi Gia Sư / Dừng Lớp Khi Đang Học
> **Theo tài liệu UC chốt:** Khi lớp học chính thức đang chạy mà phụ huynh muốn đổi gia sư hoặc dừng lớp học, quy trình này tạm thời được giữ ở trạng thái **tạm treo** (chưa tự động hóa trên giao diện mà do Admin trực tiếp xử lý hỗ trợ theo quy định riêng của trung tâm).
