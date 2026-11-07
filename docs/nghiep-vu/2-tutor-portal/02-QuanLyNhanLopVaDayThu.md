# 🤝 QUẢN LÝ NHẬN LỚP VÀ DẠY THỬ (TUTOR PORTAL)

> **Mã Use Case Cha:** `UC_T2` - Quản lý nhận lớp (gồm cả giai đoạn dạy thử)  
> **Tác nhân:** Tutor (Gia sư)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 4: Cổng Tutor)

---

## 1. Mục Tiêu Nghiệp Vụ
Phân hệ này đảm bảo gia sư thực hiện đúng quy trình cam kết khi nhận lớp từ trung tâm: từ khâu xem thông báo được gán lớp, đóng cọc trách nhiệm, mở khóa thông tin phụ huynh, phối hợp lên lịch dạy thử, hoàn thành dạy thử và xác nhận lịch học chính thức.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem yêu cầu được đề xuất / thông báo nộp cọc
- **Điều kiện kích hoạt:** Admin đã gán gia sư cho một yêu cầu và Phụ huynh đã duyệt đồng ý hồ sơ gia sư.
- **Nội dung hiển thị:**
  + Môn học, khối lớp, đối tượng học sinh (học lực, trường học).
  + Khu vực giảng dạy: Quận/Huyện, Tỉnh/Thành phố.
  + Số buổi/tuần và mức thù lao/buổi.
  + Số tiền cọc cần nộp (ví dụ: 2 buổi/tuần = 500,000 đ).
- **Quy tắc bảo mật thông tin:**
  > **QUAN TRỌNG:** Tại bước này, gia sư **CHƯA THẤY** Số điện thoại và Địa chỉ nhà chi tiết của phụ huynh.

### 2.2. UC Con: Nhận lớp
- **Mô tả:** Gia sư bấm nút "Nhận lớp này" để chuyển sang bước thanh toán tiền cọc cam kết.

### 2.3. UC Con: Nộp cọc (`include` trong "Nhận lớp")
- **Mô tả:** Nộp khoản tiền cọc do trung tâm quy định (tính theo số buổi/tuần).
- **Phương thức thanh toán:**
  + Hệ thống hiển thị mã VietQR động chứa chính xác số tiền cọc, số tài khoản nhận của trung tâm và mã nội dung chuyển khoản tự động.
  + Sau khi giao dịch chuyển khoản thành công, hệ thống tự động ghi nhận giao dịch nộp cọc (`TransactionType = DEPOSIT_HELD`).

### 2.4. UC Con: Từ chối nhận lớp
- **Mô tả:** Nếu gia sư bận lịch học đột xuất hoặc không tiện di chuyển, gia sư có thể bấm "Từ chối nhận lớp" kèm lý do để Admin chuyển lớp cho gia sư khác.

### 2.5. UC Con: Xem thông tin liên hệ phụ huynh
- **Điều kiện mở khóa:**
  > **CHỈ MỞ SAU KHI NỘP CỌC THÀNH CÔNG:** Hệ thống hiển thị đầy đủ Họ tên phụ huynh, Số điện thoại liên hệ (có nút gọi nhanh / kết nối Zalo) và Địa chỉ nhà chính xác để gia sư chuẩn bị đến dạy.

### 2.6. UC Con: Phản hồi lịch dạy thử
- **Ngữ cảnh:** Phụ huynh gửi đề xuất ngày giờ cho buổi dạy thử.
- **2 Lựa chọn của gia sư:**
  1. **Đồng ý:** Chấp nhận lịch phụ huynh đưa ra $\rightarrow$ Lịch dạy thử được chốt.
  2. **Đề xuất lại:** Nhập ngày/giờ mới thuận tiện hơn kèm lời nhắn giải thích để phụ huynh xem xét lại.

### 2.7. UC Con: Xác nhận hoàn thành buổi dạy thử
- **Mô tả:** Sau khi kết thúc buổi dạy thử thực tế tại nhà phụ huynh hoặc qua nền tảng trực tuyến, gia sư bấm nút "Xác nhận đã hoàn thành buổi dạy thử" để báo cáo lên hệ thống.

### 2.8. UC Con: Đánh giá buổi dạy thử
- **Mô tả:** Gia sư điền form nhận xét khách quan về buổi dạy thử:
  + Tình hình làm bài test đầu vào của học sinh.
  + Điểm mạnh, điểm yếu và kế hoạch học tập đề xuất cho học sinh.
  + Thái độ học tập và mức độ phối hợp của gia đình.
- **Vai trò nghiệp vụ:** Đánh giá này là **căn cứ đối chiếu quan trọng** để Admin phân định đúng sai và xét lỗi gia sư nếu phụ huynh đánh giá không đạt.

### 2.9. UC Con: Xác nhận lịch học chính thức
- **Ngữ cảnh:** Khi phụ huynh đánh giá Đạt và chốt thời khóa biểu học chính thức (có thể giữ nguyên hoặc giảm số buổi/tuần).
- **Hành động:** Gia sư kiểm tra lại lịch học và bấm "Xác nhận lịch học chính thức" để lớp học chính thức bắt đầu vận hành.

---

## 3. Sơ Đồ Quy Trình Nhận Lớp & Dạy Thử
```mermaid
sequenceDiagram
    autonumber
    actor GS as Gia sư (Tutor)
    actor SYS as Hệ thống CRM
    actor PH as Phụ huynh (Client)

    SYS->>GS: Thông báo đề xuất nhận lớp (Ẩn SĐT, Địa chỉ PH)
    alt Gia sư từ chối
        GS->>SYS: Bấm 'Từ chối nhận lớp'
    else Gia sư đồng ý
        GS->>SYS: Bấm 'Nhận lớp' & Quét VietQR nộp cọc (ví dụ 500k)
        SYS->>SYS: Ghi nhận nộp cọc thành công
        SYS->>GS: Mở khóa hiển thị SĐT & Địa chỉ PH
        
        PH->>GS: Gửi đề xuất ngày giờ dạy thử
        GS->>PH: Bấm 'Đồng ý' (hoặc Đề xuất lại)
        Note over GS, PH: Tiến hành dạy thử
        GS->>SYS: Xác nhận hoàn thành dạy thử & Gửi đánh giá buổi thử
        PH->>SYS: Gửi đánh giá buổi thử
        
        opt Nếu Đạt & Chốt lịch chính thức
            PH->>GS: Chốt thời khóa biểu chính thức
            GS->>SYS: Bấm 'Xác nhận lịch học chính thức' -> Vào học chính thức
        end
    end
```
