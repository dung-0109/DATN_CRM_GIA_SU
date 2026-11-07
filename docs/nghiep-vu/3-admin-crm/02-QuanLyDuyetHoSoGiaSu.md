# 📑 QUẢN LÝ DUYỆT HỒ SƠ GIA SƯ (ADMIN CRM)

> **Mã Use Case Cha:** `UC_A2` - Quản lý duyệt hồ sơ gia sư  
> **Tác nhân:** Admin (Quản trị viên)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 5: Cổng Admin)

---

## 1. Mục Tiêu Nghiệp Vụ
Đảm bảo chất lượng đầu vào của đội ngũ gia sư bằng quy trình thẩm định hồ sơ nghiêm ngặt trước khi gia sư được phép xuất hiện trong danh sách đề xuất ghép lớp cho phụ huynh.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem danh sách hồ sơ chờ duyệt
- **Mô tả:** Danh sách các gia sư vừa gửi hồ sơ đăng ký hoặc vừa cập nhật bổ sung giấy tờ, đang ở trạng thái `PENDING_REVIEW`.
- **Thông tin tóm tắt:** Họ tên, số điện thoại, trường đại học/đơn vị công tác, môn đăng ký dạy, thời gian gửi hồ sơ.

### 2.2. UC Con: Xem chi tiết hồ sơ
- **Mô tả:** Màn hình thẩm định hồ sơ chuyên sâu:
  + Thông tin cá nhân, ảnh chân dung.
  + Trình độ học vấn, kinh nghiệm, các môn và khối lớp đăng ký.
  + Bộ xem ảnh chứng từ (Image Preview / Lightbox):
    * Ảnh 2 mặt Căn cước công dân (CCCD).
    * Thẻ sinh viên hoặc Bằng tốt nghiệp đại học / Chứng chỉ nghiệp vụ sư phạm.
    * Bảng điểm, chứng chỉ ngoại ngữ (IELTS/TOEIC/HSK...).

### 2.3. UC Con: Duyệt / Từ chối / Yêu cầu bổ sung
- **Admin đưa ra 1 trong 3 quyết định thẩm định:**
  1. **Duyệt (`APPROVE`):**
     + Chuyển trạng thái gia sư sang `ACTIVE`.
     + Gia sư đủ điều kiện để được Admin tìm kiếm và đề xuất ghép lớp.
     + Hệ thống gửi thông báo chúc mừng tới gia sư.
  2. **Yêu cầu bổ sung (`NEED_UPDATE`):**
     + Nhập ghi chú yêu cầu cụ thể (ví dụ: "Ảnh thẻ sinh viên bị mờ không thấy rõ mã số sinh viên, vui lòng chụp lại").
     + Gia sư nhận thông báo và được phép cập nhật lại ảnh giấy tờ để gửi thẩm định lại.
  3. **Từ chối (`REJECT`):**
     + Nhập lý do từ chối (ví dụ: "Hồ sơ không đáp ứng tiêu chuẩn chuyên môn của trung tâm").
     + Trạng thái gia sư chuyển sang `REJECTED`.
