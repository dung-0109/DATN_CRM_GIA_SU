# 📝 QUẢN LÝ YÊU CẦU TÌM GIA SƯ (CLIENT PORTAL)

> **Mã Use Case Cha:** `UC_C2` - Quản lý yêu cầu tìm gia sư  
> **Tác nhân:** Client (Phụ huynh)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 3: Cổng Client)

---

## 1. Mục Tiêu Nghiệp Vụ
Đây là phân hệ trung tâm của Cổng Phụ huynh, bao gồm toàn bộ vòng đời từ lúc khởi tạo nhu cầu tìm gia sư, tương tác với đề xuất của Admin, duyệt gia sư, phối hợp lên lịch dạy thử, đánh giá chất lượng dạy thử cho đến khi chốt lịch học chính thức.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Tạo yêu cầu tìm gia sư
- **Điều kiện tiên quyết:** Phụ huynh đã có ít nhất một hồ sơ con trong hệ thống.
- **Biểu mẫu tạo yêu cầu (Form fields):**
  | Tên trường | Bắt buộc | Diễn giải nghiệp vụ |
  | :--- | :---: | :--- |
  | `Chọn học sinh` | Có | Chọn từ danh sách hồ sơ con đã lưu |
  | `Môn học` | Có | Chọn môn cần học (Toán, Tiếng Việt, Tiếng Anh, Lý, Hóa...) |
  | `Khối lớp` | Có | Khối lớp muốn gia sư kèm cặp |
  | `Hình thức học` | Có | `Offline` (Tại nhà) hoặc `Online` (Trực tuyến qua Zoom/Meet) |
  | `Địa chỉ học` | Bắt buộc nếu Offline | Địa chỉ nhà chính xác (được bảo mật, chỉ mở sau khi gia sư cọc) |
  | `Thời gian học mong muốn`| Có | Các buổi trong tuần (Thứ 2, 4, 6...) và ca học (Sáng, Chiều, Tối) |
  | `Số buổi/tuần` | **Bắt buộc** | **Căn cứ tính cọc cho gia sư** (ví dụ 1 buổi, 2 buổi, 3 buổi/tuần) |
  | `Học phí dự kiến/buổi` | Có | Mức học phí phụ huynh trả trực tiếp cho gia sư |
  | `Yêu cầu về gia sư` | Không | Giới tính ưu tiên (Nam/Nữ), Đối tượng (Sinh viên/Giáo viên), phong cách |

### 2.2. UC Con: Xem danh sách / chi tiết / trạng thái yêu cầu
- **Mô tả:** Phụ huynh theo dõi toàn bộ danh sách các yêu cầu đã gửi cùng thanh trạng thái (Progress Stepper) trực quan:
  1. `NEW` (Mới tạo): Yêu cầu vừa gửi, chờ Admin kiểm duyệt và gợi ý gia sư.
  2. `PROPOSED` (Đã ghép gia sư): Admin đã gửi hồ sơ gia sư phù hợp để phụ huynh xem xét duyệt.
  3. `AWAITING_DEPOSIT` (Chờ gia sư nộp cọc): Phụ huynh đã đồng ý gia sư, chờ gia sư nộp cọc cam kết nhận lớp.
  4. `TRIAL_SCHEDULING` (Lên lịch dạy thử): Gia sư đã nộp cọc xong, hai bên trao đổi chốt lịch dạy thử.
  5. `TRIAL_ONGOING` (Đang dạy thử): Buổi dạy thử đã được lên lịch và đang tiến hành.
  6. `TRIAL_EVALUATING` (Đánh giá dạy thử): Gia sư đã hoàn thành dạy thử, phụ huynh vào gửi đánh giá kết quả.
  7. `MATCHED / OFFICIAL_CLASS` (Đã thành lớp chính thức): Dạy thử đạt, phụ huynh chốt lịch học chính thức thành công.
  8. `CANCELLED` (Đã hủy): Yêu cầu đã hủy.

### 2.3. UC Con: Chỉnh sửa yêu cầu
- **Điều kiện:** Chỉ cho phép khi yêu cầu còn ở trạng thái `NEW` (Admin chưa gán gia sư).
- **Phạm vi sửa:** Phụ huynh có thể sửa đổi môn, lịch học, số buổi/tuần hoặc ngân sách học phí.

### 2.4. UC Con: Hủy yêu cầu
- **Điều kiện:** Phụ huynh có thể chủ động hủy yêu cầu nếu gia đình thay đổi kế hoạch trước khi chốt gia sư.

### 2.5. UC Con: Duyệt gia sư được ghép
- **Ngữ cảnh:** Khi Admin tìm thấy gia sư phù hợp và gửi đề xuất (`PROPOSED`), phụ huynh nhận được thông báo.
- **Thao tác xem Profile gia sư:**
  + Họ và tên gia sư, ảnh đại diện, giới tính, năm sinh.
  + Trình độ học vấn: Trường đại học, chuyên ngành, loại gia sư (Giáo viên / Sinh viên).
  + Kinh nghiệm giảng dạy, chứng chỉ và số sao đánh giá trung bình từ các phụ huynh trước.
- **2 Lựa chọn của phụ huynh:**
  1. **Đồng ý:** Bấm "Đồng ý gia sư này" $\rightarrow$ Hệ thống chuyển trạng thái sang `AWAITING_DEPOSIT`, gửi thông báo mời nhận lớp và nộp cọc tới Gia sư.
  2. **Từ chối:** Bấm "Từ chối / Đổi gia sư khác", nhập lý do $\rightarrow$ Hệ thống chuyển yêu cầu về cho Admin để Admin tìm kiếm ứng viên khác ghép lại.

### 2.6. UC Con: Đề xuất lịch dạy thử
- **Ngữ cảnh:** Sau khi Gia sư nộp cọc thành công, hệ thống mở bước Lên lịch dạy thử.
- **Hành động của Phụ huynh:**
  + Chọn Ngày dự kiến dạy thử (Date Picker).
  + Chọn Khung giờ bắt đầu và kết thúc (ví dụ 18:00 - 20:00).
  + Ghi chú chuẩn bị cho gia sư (ví dụ: Mang theo sách bài tập toán lớp 8).
  + Bấm "Gửi đề xuất lịch dạy thử" $\rightarrow$ Gia sư nhận được thông báo phản hồi (Đồng ý hoặc Đề xuất lại).

### 2.7. UC Con: Đánh giá buổi dạy thử
- **Ngữ cảnh:** Sau khi gia sư đến dạy thử và bấm xác nhận hoàn thành buổi thử, phụ huynh vào làm khảo sát đánh giá.
- **Biểu mẫu đánh giá:**
  + Đánh giá tổng quan: **ĐẠT** hoặc **KHÔNG ĐẠT**.
  + Nhận xét chi tiết: Đúng giờ, kiến thức chuyên môn, tính kiên nhẫn, khả năng truyền đạt, sự tương tác với học sinh.
- **Hệ quả nghiệp vụ:**
  + **Nếu chọn ĐẠT:** Hệ thống chuyển sang bước "Chốt lịch học chính thức".
  + **Nếu chọn KHÔNG ĐẠT:** Yêu cầu được chuyển về hàng đợi của Admin để xét kết quả (xác định có lỗi gia sư không $\rightarrow$ giữ hay hoàn cọc cho gia sư) và điều phối gia sư mới cho phụ huynh.

### 2.8. UC Con: Chốt lịch học chính thức
- **Ngữ cảnh:** Sau khi đánh giá Đạt, phụ huynh tiến hành chốt thời khóa biểu học tập chính thức với gia sư.
- **Chốt số buổi/tuần:**
  + **Giữ nguyên số buổi/tuần:** Lớp chính thức hoạt động theo lịch đã chọn. Tiền cọc của gia sư giữ nguyên và trở thành phí dịch vụ của trung tâm.
  + **Giảm số buổi/tuần (ví dụ từ 2 buổi xuống 1 buổi/tuần):**
    * Hệ thống tự động tính toán số tiền cọc chênh lệch cần hoàn lại cho gia sư:
      $$\text{Tiền hoàn} = \text{Tiền cọc ban đầu} \times \frac{\text{Số buổi giảm}}{\text{Số buổi ban đầu}}$$
    * Hệ thống **tự động sinh Phiếu hoàn cọc (Refund Slip)** chuyển sang Admin để thực hiện chuyển khoản hoàn tiền cho gia sư.
- **Kết quả:** Hệ thống tự động tạo hợp đồng **Lớp học chính thức (Class)** ở trạng thái `TEACHING`.

---

## 3. Sơ Đồ Chuyển Trạng Thái (State Transition Diagram)
```mermaid
stateDiagram-v2
    [*] --> NEW: Phụ huynh gửi yêu cầu
    NEW --> PROPOSED: Admin gợi ý & gán gia sư
    
    PROPOSED --> NEW: Phụ huynh từ chối (Admin ghép lại)
    PROPOSED --> AWAITING_DEPOSIT: Phụ huynh duyệt đồng ý
    
    AWAITING_DEPOSIT --> NEW: Gia sư từ chối (Admin ghép lại)
    AWAITING_DEPOSIT --> TRIAL_SCHEDULING: Gia sư nộp cọc thành công
    
    TRIAL_SCHEDULING --> TRIAL_ONGOING: Hai bên chốt lịch dạy thử
    TRIAL_ONGOING --> TRIAL_EVALUATING: Gia sư xác nhận đã dạy thử xong
    
    TRIAL_EVALUATING --> MATCHED: Phụ huynh đánh giá ĐẠT & Chốt lịch chính thức
    TRIAL_EVALUATING --> NEW: Phụ huynh đánh giá KHÔNG ĐẠT (Admin xét cọc & đổi GS)
    
    MATCHED --> [*]
```
