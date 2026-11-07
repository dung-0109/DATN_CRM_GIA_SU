# 🎯 ĐIỀU PHỐI GHÉP LỚP VÀ XỬ LÝ CỌC (ADMIN CRM)

> **Mã Use Case Cha:** `UC_A3` - Điều phối ghép lớp  
> **Tác nhân:** Admin (Quản trị viên)  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Mục 5: Cổng Admin & Mục 6: Quy tắc cọc)

---

## 1. Mục Tiêu Nghiệp Vụ
Đây là nghiệp vụ cốt lõi của Trung tâm điều phối, chịu trách nhiệm tiếp nhận yêu cầu từ phụ huynh, tìm kiếm và gợi ý gia sư phù hợp nhất, giám sát toàn bộ tiến trình tương tác (phụ huynh duyệt, gia sư cọc, lịch dạy thử), phân xử kết quả dạy thử và xử lý tài chính (hoàn tiền hoặc giữ tiền cọc).

---

## 2. Danh Sách Use Case Con Chi Tiết

### 2.1. UC Con: Xem danh sách yêu cầu của Client
- **Mô tả:** Màn hình điều phối trung tâm hiển thị tất cả yêu cầu tìm gia sư với đầy đủ thông tin: Mã yêu cầu, tên phụ huynh, học sinh, môn, khối lớp, địa bàn, số buổi/tuần, mức học phí và trạng thái hiện tại.

### 2.2. UC Con: Tìm / gợi ý gia sư phù hợp
- **Mô tả:** Hệ thống hỗ trợ bộ lọc thông minh giúp Admin nhanh chóng tìm ra các ứng viên đạt tiêu chuẩn:
  + Môn học và khối lớp đăng ký trùng khớp.
  + Khu vực địa bàn thuận tiện di chuyển.
  + Lịch rảnh trong tuần khớp với yêu cầu của gia đình.
  + Ưu tiên gia sư có số sao đánh giá cao và hồ sơ đã được duyệt `ACTIVE`.

### 2.3. UC Con: Gán / đề xuất gia sư cho yêu cầu
- **Thao tác của Admin:** Chọn 1 gia sư tối ưu nhất và bấm "Đề xuất cho Phụ huynh".
- **Hệ quả:**
  + Yêu cầu chuyển sang trạng thái `PROPOSED`.
  + Gửi thông báo đến Phụ huynh để phụ huynh xem trích ngang hồ sơ gia sư và đưa ra quyết định duyệt.

### 2.4. UC Con: Theo dõi tiến trình
- **Mô tả:** Admin giám sát tiến trình xử lý qua các giai đoạn theo thời gian thực:
  + Phụ huynh đã duyệt hồ sơ gia sư chưa?
  + Gia sư đã nộp cọc chưa (nếu quá thời hạn thì nhắc nhở hoặc ghép người khác)?
  + Hai bên đã thống nhất được lịch dạy thử chưa?
  + Buổi dạy thử đã hoàn thành chưa và kết quả đánh giá 2 bên gửi về ra sao?

### 2.5. UC Con: Xét kết quả dạy thử
- **Ngữ cảnh:** Khi Phụ huynh đánh giá buổi dạy thử "Không đạt", yêu cầu được đẩy về bảng phân xử của Admin.
- **Thao tác của Admin:**
  + Đọc nhận xét đánh giá và lý do không đạt từ phía Phụ huynh.
  + Đọc nhật ký buổi dạy thử và tự đánh giá từ phía Gia sư.
  + Phân tích nguyên nhân khách quan và xác định: **Có lỗi của gia sư hay Không do lỗi gia sư**.

### 2.6. UC Con: Ghép lại khi Client từ chối hoặc thử không đạt (`extend`)
- **Mô tả:** Khi phụ huynh từ chối gia sư ở bước duyệt hồ sơ ban đầu hoặc sau khi dạy thử không đạt, Admin bấm nút "Ghép lại" để tìm kiếm và đề xuất một ứng viên gia sư mới cho phụ huynh.
- **Quy tắc:** Mỗi gia sư mới khi được đề xuất và nhận lớp sẽ nộp một khoản cọc độc lập mới.

### 2.7. UC Con: Xét hoàn / giữ cọc
- **Căn cứ theo kết quả xét dạy thử, Admin chọn phương án xử lý cọc:**
  1. **Thử không đạt, không do lỗi gia sư:** Chọn "Hoàn cọc đủ 100%".
  2. **Thử không đạt, do lỗi gia sư:** Chọn "Không hoàn (Giữ cọc trung tâm)".
  3. **Thử đạt, giảm số buổi/tuần:** Hệ thống tự động tính mức hoàn chênh lệch:
     $$\text{Số tiền hoàn} = \text{Tiền cọc ban đầu} \times \frac{\text{Số buổi giảm}}{\text{Số buổi ban đầu}}$$
     *(Ví dụ: Từ 2 buổi/tuần giảm còn 1 buổi/tuần $\rightarrow$ Hoàn 250,000 đ).*

### 2.8. UC Con: Tạo phiếu hoàn cọc (Refund Slip)
- **Cơ chế tự động:** Ngay sau khi Admin xác nhận quyết định "Hoàn cọc" hoặc khi phụ huynh chốt "Giảm số buổi", hệ thống **tự động sinh Phiếu hoàn cọc** ở trạng thái `PENDING_TRANSFER` (Chờ chuyển).
- **Dữ liệu phiếu hoàn cọc:**
  + Mã phiếu (ví dụ: `REF-2026-00123`).
  + Họ tên gia sư, Số tài khoản ngân hàng, Tên ngân hàng nhận.
  + Số tiền hoàn chính xác.
  + Lý do hoàn cọc.
  + Thời hạn phản hồi đối soát (72 giờ).

### 2.9. UC Con: Xác nhận đã chuyển tiền hoàn
- **Thao tác của Admin:**
  + Thực hiện chuyển khoản số tiền hoàn qua Internet Banking ngân hàng cho gia sư.
  + Quay lại hệ thống, mở phiếu hoàn cọc và nhập:
    * `Mã giao dịch ngân hàng` (FT code / Mã tham chiếu giao dịch).
    * `Tải lên ảnh chụp biên lai chuyển khoản` thành công.
  + Bấm nút **"Xác nhận đã chuyển tiền"**.
- **Hệ quả:** Trạng thái phiếu hoàn chuyển sang `TRANSFERRED` (Đã chuyển, chờ xác nhận). Gia sư nhận được thông báo để kiểm tra tài khoản.

### 2.10. UC Con: Xử lý khiếu nại chưa nhận tiền hoàn
- **Ngữ cảnh:** Gia sư bấm "Báo chưa nhận tiền hoàn" do tài khoản chưa nhận được tiền hoặc thông tin người nhận bị lệch.
- **Thao tác của Admin:**
  + Phiếu hoàn được gắn cờ cảnh báo đỏ `DISPUTED`.
  + Admin tra soát lại lịch sử chuyển khoản ngân hàng, liên hệ gia sư kiểm tra lại số tài khoản, thực hiện chuyển lại nếu có sai sót và cập nhật lại biên lai mới.

---

## 3. Sơ Đồ Toàn Diện Chu Trình Điều Phối & Hoàn Cọc
```mermaid
graph TD
    A[Yêu cầu mới của Client] --> B[Admin Gợi ý & Gán Gia sư]
    B --> C{Client Duyệt?}
    C -->|Từ chối| D[Admin Ghép lại GS khác]
    C -->|Đồng ý| E[Gia sư Nhận lớp & Nộp cọc]
    E --> F[Mở khóa SĐT & Địa chỉ PH]
    F --> G[Hai bên thống nhất lịch thử & Dạy thử]
    G --> H{Client đánh giá?}
    
    H -->|ĐẠT| I{Chốt số buổi?}
    I -->|Giữ nguyên buổi| J[Cọc chuyển thành Doanh thu TT -> Vào lớp chính thức]
    I -->|Giảm số buổi| K[Tự động tính cọc chênh lệch -> Sinh Phiếu hoàn cọc]
    
    H -->|KHÔNG ĐẠT| L[Admin Xét kết quả dạy thử]
    L --> M{Có lỗi gia sư?}
    M -->|Do lỗi GS| N[Giữ cọc -> Ghép lại GS mới cho PH]
    M -->|Không do lỗi GS| O[Xét duyệt Hoàn cọc 100% -> Sinh Phiếu hoàn cọc]
    
    K --> P[Admin chuyển tiền & Nhập biên lai]
    O --> P
    P --> Q{Gia sư đối soát?}
    Q -->|Bấm Đã nhận| R[Hoàn tất - COMPLETED]
    Q -->|Báo Chưa nhận| S[Khiếu nại - DISPUTED -> Admin xử lý]
    Q -->|Quá 72h không bấm| R
```
