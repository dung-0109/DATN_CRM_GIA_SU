# 👨‍🏫 QUẢN LÝ HỒ SƠ NĂNG LỰC (TUTOR PORTAL)

> **Mã Use Case Cha:** `UC_T1` - Quản lý hồ sơ năng lực  
> **Tác nhân:** Tutor (Gia sư)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 4: Cổng Tutor)

---

## 1. Mục Tiêu Nghiệp Vụ
Quản lý hồ sơ năng lực là phân hệ cho phép gia sư xây dựng thương hiệu cá nhân, cập nhật bằng cấp, chuyên môn và tải lên các chứng từ định danh (KYC) để Admin kiểm duyệt trước khi được đề xuất nhận lớp.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Cập nhật thông tin cá nhân
- **Mô tả:** Gia sư hoàn thiện thông tin liên hệ và lý lịch cơ bản.
- **Dữ liệu quản lý:**
  + Họ và tên, ảnh chân dung đại diện rõ mặt.
  + Giới tính, ngày tháng năm sinh.
  + Số điện thoại, Email liên hệ.
  + Địa chỉ thường trú và khu vực nhận dạy (Quận/Huyện có thể di chuyển).

### 2.2. UC Con: Khai báo trình độ, môn dạy, kinh nghiệm
- **Mô tả:** Gia sư đăng ký năng lực chuyên môn để phục vụ thuật toán gợi ý của Admin.
- **Dữ liệu đăng ký:**
  + `Phân loại gia sư`: `Giáo viên` (đã tốt nghiệp sư phạm hoặc đang đứng lớp) / `Sinh viên` / `Cử nhân`.
  + `Đơn vị đào tạo`: Tên trường Đại học, khoa, chuyên ngành tốt nghiệp hoặc đang theo học.
  + `Danh mục môn dạy & Khối lớp`: Đăng ký từng cặp Môn học và Khối lớp (ví dụ: Toán lớp 6-9, Tiếng Anh lớp 1-12, Vật lý lớp 10-12...).
  + `Kinh nghiệm giảng dạy`: Số năm đi dạy gia sư, phương pháp giảng dạy nổi bật, thành tích học sinh từng kèm cặp đạt giải/đậu trường điểm.

### 2.3. UC Con: Tải lên giấy tờ xác thực (KYC)
- **Mô tả:** Gia sư cung cấp hình ảnh chứng từ để trung tâm đối chiếu và xác minh tính chính xác.
- **Danh mục giấy tờ bắt buộc:**
  + Ảnh 2 mặt Căn cước công dân (CCCD) rõ nét, không bị lóa hoặc che góc.
  + Thẻ sinh viên (đối với sinh viên) hoặc Bằng tốt nghiệp đại học / Chứng chỉ nghiệp vụ sư phạm (đối với giáo viên/cử nhân).
  + Chứng chỉ ngoại ngữ (IELTS, TOEIC), chứng chỉ tin học hoặc bằng khen (nếu có).

### 2.4. UC Con: Gửi hồ sơ chờ duyệt
- **Mô tả:** Sau khi hoàn thiện các thông tin và giấy tờ cần thiết, gia sư bấm nút "Gửi hồ sơ kiểm duyệt".
- **Hệ quả:** Trạng thái hồ sơ chuyển sang `PENDING_REVIEW` và xuất hiện trên bảng chờ duyệt của Admin.

### 2.5. UC Con: Xem kết quả duyệt / bổ sung hồ sơ
- **Mô tả:** Gia sư theo dõi kết quả thẩm định từ Ban điều phối trung tâm.
- **3 Trường hợp kết quả:**
  1. **Đã duyệt (`APPROVED` / `ACTIVE`):** Hồ sơ đạt chuẩn, gia sư chính thức đủ điều kiện được trung tâm ghép lớp.
  2. **Yêu cầu bổ sung (`NEED_UPDATE`):** Kèm lời nhắn của Admin (ví dụ: Ảnh CCCD bị mờ, vui lòng chụp lại thẻ sinh viên còn hạn). Gia sư cập nhật lại để gửi thẩm định lần 2.
  3. **Từ chối (`REJECTED`):** Hồ sơ không phù hợp với tiêu chuẩn giảng dạy của trung tâm kèm lý do giải thích rõ ràng.
