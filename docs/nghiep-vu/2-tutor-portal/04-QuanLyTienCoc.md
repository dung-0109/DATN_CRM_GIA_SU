# 💰 QUẢN LÝ TIỀN CỌC VÀ ĐỐI SOÁT HOÀN CỌC (TUTOR PORTAL)

> **Mã Use Case Cha:** `UC_T4` - Quản lý tiền cọc  
> **Tác nhân:** Tutor (Gia sư)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 4: Cổng Tutor & Mục 6: Quy tắc cọc)

---

## 1. Mục Tiêu Nghiệp Vụ
Phân hệ giúp gia sư theo dõi minh bạch toàn bộ các khoản tiền cọc đã nộp cho trung tâm, kiểm tra lý do hoàn hoặc không hoàn, thực hiện đối soát xác nhận đã nhận tiền hoàn hoặc khiếu nại nếu chưa nhận được tiền.

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem trạng thái và lịch sử cọc
- **Mô tả:** Danh sách tổng hợp toàn bộ các giao dịch nộp và hoàn cọc gắn với từng lớp học.
- **4 Trạng thái cọc chuẩn:**
  1. `ĐÃ NỘP (DEPOSIT_HELD)`: Tiền cọc đang được trung tâm giữ an toàn trong giai đoạn nhận lớp và dạy thử.
  2. `HOÀN ĐỦ (REFUNDED_FULL)`: Cọc được hoàn trả 100% (do dạy thử không đạt mà không có lỗi của gia sư).
  3. `HOÀN MỘT PHẦN (REFUNDED_PARTIAL)`: Cọc được hoàn phần chênh lệch (do phụ huynh giảm số buổi/tuần sau khi thử đạt).
  4. `TRUNG TÂM GIỮ (FEE_CONFIRMED / FORFEITED)`: Cọc được trung tâm giữ làm doanh thu phí dịch vụ khi lớp thành công, hoặc tịch thu cọc do lỗi vi phạm của gia sư.

### 2.2. UC Con: Xem chi tiết lý do hoàn / không hoàn
- **Mô tả:** Gia sư có thể bấm vào từng khoản cọc để xem minh bạch lý do và căn cứ pháp lý:
  + Nếu hoàn cọc: Hiển thị quyết định phê duyệt của Admin (Ví dụ: "Dạy thử không đạt do gia đình học sinh thay đổi kế hoạch chuyển trường, gia sư dạy đúng giờ và đủ trách nhiệm").
  + Nếu hoàn một phần: Hiển thị công thức tính: $\text{Cọc ban đầu 500k} \times \frac{2 - 1}{2} = 250,000 \text{ đ}$.
  + Nếu không hoàn: Hiển thị kết luận lỗi của Admin kèm trích dẫn phản ánh của phụ huynh (Ví dụ: "Gia sư đến trễ 45 phút, không chuẩn bị giáo án bài dạy thử").

### 2.3. UC Con: Xác nhận đã nhận tiền hoàn
- **Ngữ cảnh:** Sau khi Admin thực hiện lệnh chuyển khoản và cập nhật mã giao dịch cùng ảnh biên lai ngân hàng (`TRANSFERRED`), gia sư nhận được thông báo.
- **Thao tác của Gia sư:**
  + Kiểm tra tài khoản ngân hàng thực tế.
  + Nếu đã nhận được tiền: Bấm nút **"Xác nhận đã nhận tiền"**.
  + Hệ thống chuyển trạng thái Phiếu hoàn cọc sang `COMPLETED` (Hoàn tất chu trình).

### 2.4. UC Con: Báo chưa nhận tiền hoàn
- **Ngữ cảnh:** Admin đã bấm báo chuyển khoản nhưng sau 24h gia sư kiểm tra tài khoản ngân hàng vẫn chưa nhận được tiền.
- **Thao tác của Gia sư:**
  + Bấm nút **"Báo chưa nhận tiền hoàn"**.
  + Nhập ghi chú phản ánh (ví dụ: STK ngân hàng của em là VPBank chứ không phải Vietcombank, chưa thấy biến động số dư).
  + Trạng thái phiếu hoàn chuyển sang `DISPUTED` (Có khiếu nại) và gửi cảnh báo đỏ lên bảng điều khiển của Admin để xử lý tra soát ngay.

---

## 3. Luồng Tương Tác Đối Soát Hoàn Cọc
```mermaid
stateDiagram-v2
    [*] --> ChoChuyen: Phiếu hoàn cọc được tạo (PENDING_TRANSFER)
    ChoChuyen --> DaChuyen: Admin chuyển khoản & Đăng tải biên lai (TRANSFERRED)
    
    DaChuyen --> HoanTat: Gia sư bấm 'Xác nhận đã nhận tiền' (COMPLETED)
    DaChuyen --> KhieuNai: Gia sư bấm 'Báo chưa nhận tiền hoàn' (DISPUTED)
    DaChuyen --> HoanTat: Tự động Hoàn tất sau 72h nếu không phản hồi
    
    KhieuNai --> ChoChuyen: Admin kiểm tra lại và chuyển khoản bổ sung
    HoanTat --> [*]
```
