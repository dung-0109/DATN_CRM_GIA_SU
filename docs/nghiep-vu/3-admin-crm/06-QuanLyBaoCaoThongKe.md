# 📊 QUẢN LÝ BÁO CÁO THỐNG KÊ (ADMIN CRM)

> **Mã Use Case Cha:** `UC_A6` - Quản lý báo cáo thống kê  
> **Tác nhân:** Admin (Quản trị viên)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 5: Cổng Admin)

---

## 1. Mục Tiêu Nghiệp Vụ
Cung cấp bức tranh toàn cảnh về hiệu suất vận hành của trung tâm gia sư, theo dõi tốc độ tăng trưởng người dùng, tỷ lệ điều phối ghép lớp thành công và phân tích chi tiết dòng doanh thu từ tiền cọc.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Báo cáo lớp học / gia sư / phụ huynh / đánh giá
- **Thống kê tổng quan:**
  + Tổng số tài khoản phụ huynh đã đăng ký và số lượng yêu cầu tìm gia sư mới theo tuần/tháng.
  + Tổng số gia sư đã được duyệt hoạt động (`ACTIVE`) và phân bổ theo môn/khối lớp/địa bàn.
  + Tỷ lệ ghép lớp thành công: Tỷ lệ phụ huynh duyệt gia sư, tỷ lệ buổi dạy thử đạt yêu cầu và chuyển thành lớp chính thức.
  + Điểm số hài lòng trung bình (CSAT) của khách hàng từ hệ thống đánh giá sao.

### 2.2. UC Con: Báo cáo doanh thu từ cọc
- **Bản chất tài chính trung tâm:**
  > **CỌC LÀ NGUỒN THU CỦA TRUNG TÂM:** Khi lớp học dạy thử đạt và bước vào giai đoạn chính thức, tiền cọc cam kết của gia sư được chuyển thành doanh thu phí dịch vụ môi giới và quản lý của trung tâm.
- **Các chỉ số tài chính cọc cần thống kê:**
  + `Tổng tiền cọc đã thu vào`: Toàn bộ dòng tiền cọc gia sư quét nộp qua VietQR.
  + `Tổng doanh thu cọc thực nhận`: Các khoản cọc được trung tâm giữ lại (từ các lớp chính thức thành công + cọc tịch thu do gia sư vi phạm lỗi).
  + `Tổng tiền cọc đã hoàn trả`: Tổng số tiền trung tâm đã chuyển khoản hoàn lại cho gia sư (do dạy thử không đạt không do lỗi gia sư, hoặc hoàn cọc chênh lệch do phụ huynh giảm số buổi).
  + `Doanh thu thuần từ cọc`: $\text{Doanh thu cọc thực nhận} = \text{Tổng cọc thu} - \text{Tổng cọc hoàn}$.

### 2.3. UC Con: Xuất báo cáo (Excel / PDF) (`extend`)
- **Mô tả:** Admin chọn khoảng thời gian (theo Tuần, Tháng, Quý, Năm) và bấm nút xuất báo cáo.
- **Định dạng hỗ trợ:**
  + File Excel (`.xlsx`): Chứa bảng dữ liệu chi tiết danh sách giao dịch cọc, danh sách lớp học để phục vụ kế toán đối soát.
  + File PDF (`.pdf`): Báo cáo tóm tắt kèm biểu đồ trực quan phục vụ báo cáo định kỳ cho Ban giám đốc trung tâm.
