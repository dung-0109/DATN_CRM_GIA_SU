# ⭐ QUẢN LÝ ĐÁNH GIÁ VÀ KHIẾU NẠI (ADMIN CRM)

> **Mã Use Case Cha:** `UC_A5` - Quản lý đánh giá  
> **Tác nhân:** Admin (Quản trị viên)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 5: Cổng Admin)

---

## 1. Mục Tiêu Nghiệp Vụ
Giám sát mức độ hài lòng của khách hàng đối với chất lượng giảng dạy của đội ngũ gia sư, kiểm duyệt các nội dung đánh giá công khai và tiếp nhận, hòa giải các khiếu nại phát sinh trong quá trình học.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem danh sách / chi tiết đánh giá
- **Mô tả:** Admin theo dõi tất cả đánh giá sao (1 - 5 sao) và nhận xét của phụ huynh gửi về sau từng buổi học hoặc sau các đợt học định kỳ.
- **Dữ liệu hiển thị:** Tên phụ huynh, tên gia sư, mã lớp học, số sao đánh giá, ngày gửi, nội dung nhận xét chi tiết.

### 2.2. UC Con: Xử lý khiếu nại
- **Mô tả:** Khi phụ huynh hoặc gia sư gửi khiếu nại (về giờ giấc, thái độ, học phí hoặc tiền cọc):
  + Admin mở chi tiết khiếu nại, xem xét bằng chứng và ghi chú sự việc.
  + Liên hệ hai bên để hòa giải hoặc đưa ra hướng xử lý thỏa đáng (nhắc nhở gia sư, điều chỉnh lịch học hoặc chuyển cọc).
  + Đóng ticket khiếu nại với kết luận giải quyết rõ ràng.

### 2.3. UC Con: Ẩn / phản hồi đánh giá
- **Mô tả:**
  + `Ẩn đánh giá`: Đối với các đánh giá chứa từ ngữ xúc phạm, thông tin cá nhân nhạy cảm hoặc không đúng sự thật, Admin có quyền bấm "Ẩn đánh giá" khỏi trang profile công khai của gia sư.
  + `Phản hồi đánh giá`: Admin nhập câu trả lời chính thức từ đại diện trung tâm dưới từng đánh giá để thể hiện sự quan tâm và trách nhiệm chăm sóc khách hàng.
