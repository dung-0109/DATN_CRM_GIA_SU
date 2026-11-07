# 👨‍👩‍👧 QUẢN LÝ HỒ SƠ CON (CLIENT PORTAL)

> **Mã Use Case Cha:** `UC_C1` - Quản lý hồ sơ con  
> **Tác nhân:** Client (Phụ huynh)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 3: Cổng Client)

---

## 1. Mục Tiêu Nghiệp Vụ
Quản lý hồ sơ con là phân hệ lưu trữ và quản lý thông tin các học sinh trong gia đình. Dữ liệu này là **thông tin nền tảng bắt buộc** để phụ huynh tạo các yêu cầu tìm gia sư.

---

## 2. Danh Sách Use Case Con

### 2.1. UC Con: Xem danh sách hồ sơ con
- **Mô tả:** Phụ huynh đăng nhập cổng Client có thể xem toàn bộ danh sách các con đã khai báo.
- **Dữ liệu hiển thị trên thẻ (Card):**
  + Họ và tên học sinh.
  + Giới tính, ngày sinh / tuổi.
  + Trường học và Khối lớp hiện tại (Lớp 1 đến Lớp 12, hoặc Ôn thi Đại học).
  + Lực học hiện tại: `Yếu` / `Trung bình` / `Khá` / `Giỏi`.
  + Mục tiêu học tập (ví dụ: Lấy lại căn bản, Luyện thi chuyên, Nâng cao điểm số).
  + Đặc điểm tính cách / Phong cách học (ví dụ: Hiếu động, rụt rè, thích học qua ví dụ thực tế).

### 2.2. UC Con: Thêm hồ sơ con
- **Mô tả:** Cho phép phụ huynh thêm mới hồ sơ học sinh vào tài khoản gia đình.
- **Biểu mẫu nhập liệu (Form fields):**
  | Tên trường | Bắt buộc | Kiểu dữ liệu | Diễn giải |
  | :--- | :---: | :--- | :--- |
  | `Họ và tên con` | Có | Chuỗi (tối đa 100 ký tự) | Tên đầy đủ của học sinh |
  | `Giới tính` | Có | Lựa chọn: Nam / Nữ | Giới tính học sinh |
  | `Ngày tháng năm sinh` | Có | Ngày (Date) | Tính tuổi học sinh |
  | `Khối lớp` | Có | Chọn lớp (Lớp 1 - 12) | Lớp học hiện tại |
  | `Trường học` | Không | Chuỗi (tối đa 150 ký tự) | Tên trường đang theo học |
  | `Học lực hiện tại` | Có | Enum: Yếu, TB, Khá, Giỏi | Lực học của con |
  | `Môn cần cải thiện` | Không | Chuỗi | Môn học con đang gặp khó khăn |
  | `Mục tiêu phấn đấu` | Không | Chuỗi | Điểm số hoặc kỳ thi mục tiêu |
  | `Đặc điểm tính cách` | Không | Chuỗi | Tính cách để gia sư có phương pháp dạy phù hợp |
  | `Ghi chú cho gia sư` | Không | Văn bản (Text) | Lưu ý đặc biệt từ cha mẹ |

### 2.3. UC Con: Cập nhật hồ sơ con
- **Mô tả:** Phụ huynh chỉnh sửa thông tin học sinh khi con lên lớp mới, chuyển trường hoặc thay đổi mục tiêu học tập.
- **Quy tắc:** Mọi thay đổi sẽ tự động đồng bộ sang các yêu cầu tìm gia sư chưa ghép lớp.

### 2.4. UC Con: Xóa hồ sơ con
- **Mô tả:** Xóa một hồ sơ con khỏi danh sách quản lý.
- **Ràng buộc:** Nếu học sinh đang có Lớp học chính thức đang diễn ra (`status = TEACHING`), hệ thống sẽ hiển thị cảnh báo không cho phép xóa để bảo đảm toàn vẹn dữ liệu hợp đồng.

---

## 3. Luồng Tương Tác Người Dùng (UI/UX Flow)
```mermaid
graph TD
    A[Vào Client Portal] --> B[Chọn Menu 'Hồ Sơ Con']
    B --> C{Đã có con chưa?}
    C -->|Chưa có| D[Bấm 'Thêm Con Mới']
    C -->|Đã có| E[Xem Danh Sách Thẻ Con]
    E --> F[Thêm Con Mới]
    E --> G[Bấm 'Chỉnh Sửa' / 'Xóa']
    D --> H[Lưu thành công -> Dùng để tạo Yêu cầu tìm gia sư]
    F --> H
```
