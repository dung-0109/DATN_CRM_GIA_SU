# 📚 TỔNG QUAN KIẾN TRÚC NGHIỆP VỤ HỆ THỐNG CRM GIA SƯ (BẢN CHUẨN HÓA THEO UC CHỐT)

> **Mã tài liệu:** `docs/nghiep-vu/README.md`  
> **Căn cứ nghiệp vụ:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Bản chốt Use Case cha/con và luồng hệ thống)  
> **Nền tảng:** Web Trình duyệt (Responsive Web Application)  
> **Tác nhân chính (Actors):** **Client** (Phụ huynh), **Tutor** (Gia sư), **Admin** (Quản trị viên / Trung tâm điều phối)

---

## 🌟 1. Tổng Quan & Luồng Nghiệp Vụ Cốt Lõi

Hệ thống kết nối **Client** (phụ huynh) với **Tutor** (gia sư), do **Admin** (trung tâm) điều phối.

### 🔄 Luồng cốt lõi xuyên suốt:
$$\text{Client gửi yêu cầu} \longrightarrow \text{Admin ghép gia sư} \longrightarrow \text{Client duyệt} \longrightarrow \text{Gia sư nộp cọc} \longrightarrow \text{Hai bên chốt lịch dạy thử} \longrightarrow \text{Dạy thử} \longrightarrow \text{Đánh giá}$$
- **Nếu đạt:** $\longrightarrow$ Client chốt lịch chính thức $\longrightarrow$ Tạo Lớp chính thức.
- **Nếu không đạt:** $\longrightarrow$ Admin xét kết quả (lỗi gia sư hay không) $\longrightarrow$ Đổi gia sư (ghép lại).

### 💰 Bản chất khoản Tiền Cọc (Escrow Deposit):
- Cọc là **phí trung tâm thu khi gia sư nhận lớp** (căn cứ theo số buổi/tuần, ví dụ 2 buổi/tuần = 500,000 đ).
- Mỗi gia sư mới nhận lớp đều nộp cọc riêng.
- Gia sư chỉ được mở thông tin liên hệ phụ huynh (SĐT, địa chỉ chi tiết) **sau khi nộp cọc thành công**.

---

## 🏛️ 2. Ma Trận Phân Rã Use Case Chuẩn Hóa

### 2.1. Chức năng dùng chung (Common Functions)
| UC Cha | UC Con | Quan hệ | Diễn giải nghiệp vụ |
| :--- | :--- | :--- | :--- |
| **Đăng ký** | Đăng ký tài khoản Client / Tutor | Cốt lõi | Tạo tài khoản phân quyền vai trò |
| | Xác thực email/OTP | `include` | Bắt buộc xác thực để kích hoạt tài khoản |
| **Đăng nhập** | Đăng nhập hệ thống | Cốt lõi | Dành cho cả 3 tác nhân (Admin, Client, Tutor) |
| | Quên mật khẩu / đặt lại mật khẩu | `extend` | Đặt lại mật khẩu qua OTP/Email |
| | Đổi mật khẩu | Cốt lõi | Chủ động đổi mật khẩu trong trang cá nhân |
| | Đăng xuất | Cốt lõi | Kết thúc phiên làm việc an toàn |

---

### 2.2. Cổng Client (Phụ huynh)
| UC Cha | UC Con | Diễn giải nghiệp vụ chi tiết |
| :--- | :--- | :--- |
| **Quản lý hồ sơ con** | Xem danh sách hồ sơ con | Danh sách con cái kèm thông tin trường, lớp, học lực |
| | Thêm / Cập nhật / Xóa hồ sơ con | Thông tin học sinh làm dữ liệu nền tảng cho yêu cầu tìm gia sư |
| **Quản lý yêu cầu tìm gia sư** | Tạo yêu cầu tìm gia sư | Chọn môn, lớp, hình thức (online/offline), lịch rảnh, số buổi/tuần (căn cứ tính cọc) |
| | Xem danh sách / chi tiết / trạng thái yêu cầu | Theo dõi trạng thái yêu cầu gồm cả các bước dạy thử |
| | Chỉnh sửa yêu cầu | Chỉ cho phép chỉnh sửa khi Admin chưa ghép gia sư |
| | Hủy yêu cầu | Hủy yêu cầu khi gia đình đổi kế hoạch |
| | Duyệt gia sư được ghép | Đồng ý $\rightarrow$ Gia sư nhận thông báo nộp cọc; Từ chối $\rightarrow$ Admin đề xuất người khác |
| | Đề xuất lịch dạy thử | Client gửi lịch đề xuất dạy thử; Gia sư phản hồi đồng ý hoặc đề xuất lại |
| | Đánh giá buổi dạy thử | Đạt $\rightarrow$ Tạo lớp chính thức; Không đạt $\rightarrow$ Chuyển Admin đổi gia sư |
| | Chốt lịch học chính thức | Sau thử đạt, có thể giảm số buổi/tuần (kéo theo hoàn một phần cọc cho gia sư) |
| **Theo dõi lớp học** | Xem danh sách / chi tiết lớp | Chỉ xuất hiện sau khi lớp chính thức được hình thành |
| | Xem lịch học và nhật ký buổi học | Theo dõi từng buổi học, điểm danh, nội dung bài học gia sư ghi lại |
| | Gửi đánh giá lớp / gia sư (`extend`) | Đánh giá chất lượng sau các buổi học chính thức |
| | Gửi khiếu nại (`extend`) | Khiếu nại khi có mâu thuẫn hoặc vấn đề phát sinh |

*(Ghi chú: Khi lớp đang học mà phụ huynh muốn đổi gia sư hoặc dừng lớp thì xử lý riêng theo chính sách trung tâm, UC "Yêu cầu đổi gia sư / dừng lớp" tạm treo).*

---

### 2.3. Cổng Tutor (Gia sư)
| UC Cha | UC Con | Diễn giải nghiệp vụ chi tiết |
| :--- | :--- | :--- |
| **Quản lý hồ sơ năng lực** | Cập nhật thông tin cá nhân | Thông tin liên hệ, giới tính, năm sinh, địa chỉ |
| | Khai báo trình độ, môn dạy, kinh nghiệm | Chọn môn, khối lớp có thể dạy, bằng cấp chuyên môn |
| | Tải lên giấy tờ xác thực | Căn cước công dân, thẻ sinh viên/bằng tốt nghiệp, chứng chỉ |
| | Gửi hồ sơ chờ duyệt | Chuyển hồ sơ sang Admin kiểm duyệt |
| | Xem kết quả duyệt / bổ sung hồ sơ | Xem trạng thái Duyệt, Từ chối hoặc Yêu cầu bổ sung kèm lý do |
| **Quản lý nhận lớp (gồm dạy thử)**| Xem yêu cầu được đề xuất / thông báo nộp cọc | Xem lớp Admin gợi ý/gán; Chưa thấy SĐT và địa chỉ phụ huynh |
| | Nhận lớp | Đồng ý nhận lớp được đề xuất |
| | Nộp cọc (`include` trong Nhận lớp) | Quét QR nộp cọc cam kết nhận lớp (ví dụ 500k) |
| | Từ chối nhận lớp | Từ chối đề xuất lớp của trung tâm |
| | Xem thông tin liên hệ phụ huynh | **Chỉ mở sau khi nộp cọc thành công** |
| | Phản hồi lịch dạy thử | Đồng ý lịch Client đề xuất hoặc đề xuất lại ngày/giờ khác |
| | Xác nhận hoàn thành buổi dạy thử | Đánh dấu đã hoàn thành buổi dạy thử thực tế |
| | Đánh giá buổi dạy thử | Nhận xét về học sinh/buổi học (căn cứ để Admin xét lỗi nếu có vấn đề) |
| | Xác nhận lịch học chính thức | Xác nhận thời khóa biểu khi Client chốt số buổi/tuần |
| **Quản lý lịch dạy (chỉ lớp chính thức)**| Xem lịch dạy | Lịch trình thời khóa biểu các lớp chính thức |
| | Xác nhận / điểm danh buổi dạy | Xác nhận ca dạy, giờ bắt đầu/kết thúc |
| | Ghi nhật ký buổi học | Tóm tắt kiến thức đã dạy, bài tập về nhà, mức độ tiếp thu |
| | Báo nghỉ / đổi lịch buổi dạy (`extend`)| Báo bận dời lịch có sự đồng thuận của phụ huynh |
| **Quản lý tiền cọc** | Xem trạng thái và lịch sử cọc | Đã nộp, hoàn một phần, hoàn đủ, trung tâm giữ |
| | Xem chi tiết lý do hoàn / không hoàn | Minh bạch lý do từ quyết định của Admin hoặc tự động giảm buổi |
| | Xác nhận đã nhận tiền hoàn | Bước đối soát sau khi Admin chuyển tiền hoàn |
| | Báo chưa nhận tiền hoàn | Chuyển khiếu nại tới Admin xử lý |

---

### 2.4. Cổng Admin (Quản trị viên)
| UC Cha | UC Con | Diễn giải nghiệp vụ chi tiết |
| :--- | :--- | :--- |
| **Quản lý người dùng** | Xem / tìm kiếm danh sách tài khoản | Quản lý tài khoản Client và Tutor; lọc theo vai trò, trạng thái |
| | Xem chi tiết tài khoản | Xem thông tin đăng ký, lịch sử hoạt động |
| | Cập nhật thông tin tài khoản | Sửa thông tin hỗ trợ người dùng |
| | Khóa / mở khóa tài khoản | **Bắt buộc nhập lý do khi khóa** để minh bạch |
| **Quản lý duyệt hồ sơ gia sư** | Xem danh sách hồ sơ chờ duyệt | Danh sách các gia sư vừa gửi hồ sơ thẩm định |
| | Xem chi tiết hồ sơ | Xem bằng cấp, ảnh CCCD, chứng chỉ tải lên |
| | Duyệt / Từ chối / Yêu cầu bổ sung | Đưa ra quyết định kèm phản hồi chi tiết cho gia sư |
| **Điều phối ghép lớp** | Xem danh sách yêu cầu của Client | Danh sách yêu cầu tìm gia sư mới hoặc cần ghép lại |
| | Tìm / gợi ý gia sư phù hợp | Bộ lọc gia sư theo môn, lớp, địa bàn, thời gian |
| | Gán / đề xuất gia sư cho yêu cầu | Gán hồ sơ gia sư gửi cho Client xem xét duyệt |
| | Theo dõi tiến trình | Giám sát trạng thái: Client duyệt, gia sư nộp cọc, dạy thử |
| | Xét kết quả dạy thử | Đọc đánh giá hai bên, xác định có lỗi gia sư hay không |
| | Ghép lại khi Client từ chối hoặc thử không đạt (`extend`) | Tìm và đề xuất gia sư mới cho Client |
| | Xét hoàn / giữ cọc | Hoàn đủ, hoàn một phần (giảm buổi), không hoàn (lỗi gia sư) |
| | Tạo phiếu hoàn cọc | Tự động sinh phiếu sau khi có quyết định hoàn |
| | Xác nhận đã chuyển tiền hoàn | Nhập mã giao dịch ngân hàng, ảnh biên lai; gia sư nhận thông báo |
| | Xử lý khiếu nại chưa nhận tiền hoàn | Giải quyết khi gia sư bấm "Báo chưa nhận tiền hoàn" |
| **Tra cứu lớp học** | Xem / tìm kiếm danh sách lớp | Kho dữ liệu tra cứu lớp học toàn hệ thống |
| | Xem chi tiết lớp | Thông tin lớp, Client, Tutor, con, lịch học, lịch dời, nhật ký, đánh giá, lịch sử cọc, lịch sử ghép trước khi thành lớp |
| **Quản lý đánh giá** | Xem danh sách / chi tiết đánh giá | Đánh giá buổi học, nhận xét của phụ huynh |
| | Xử lý khiếu nại | Tiếp nhận và giải quyết khiếu nại của các bên |
| | Ẩn / phản hồi đánh giá | Ẩn đánh giá vi phạm hoặc phản hồi chính thức từ trung tâm |
| **Quản lý báo cáo thống kê** | Báo cáo lớp / gia sư / phụ huynh / đánh giá | Thống kê số lượng, tỷ lệ ghép thành công |
| | Báo cáo doanh thu từ cọc | Cọc là nguồn thu của trung tâm (các khoản cọc được giữ) |
| | Xuất báo cáo (Excel/PDF) (`extend`) | Xuất file phục vụ báo cáo hoạt động định kỳ |

---

## ⚖️ 3. Quy Tắc Nghiệp Vụ Về Cọc & Luồng Hoàn Tiền

### 3.1. Bảng quy tắc xử lý cọc
| Tình huống thực tế | Xử lý cọc | Người quyết định | Hành động hệ thống |
| :--- | :--- | :--- | :--- |
| **Dạy thử không đạt, không do lỗi gia sư** (PH đổi ý, học sinh bận, không hợp phong cách) | **Hoàn cọc đủ 100%** | **Admin xét** | Admin xét $\rightarrow$ Hệ thống sinh Phiếu hoàn cọc |
| **Dạy thử không đạt, do lỗi gia sư** (Gia sư trễ giờ, thiếu kiến thức, thái độ kém) | **Không hoàn (Giữ cọc)** | **Admin xét** | Trung tâm giữ cọc làm phí tổn thất vận hành |
| **Dạy thử đạt, giữ nguyên số buổi/tuần** | **Giữ cọc** | **Tự động** | Cọc chuyển thành phí môi giới/doanh thu trung tâm |
| **Dạy thử đạt, giảm số buổi/tuần** (Ví dụ 2 buổi $\rightarrow$ 1 buổi) | **Hoàn phần chênh lệch** | **Tự động tính, Admin chuyển** | $\text{Số tiền hoàn} = \text{Cọc} \times \frac{\text{Số buổi giảm}}{\text{Số buổi ban đầu}}$ |
| **Gia sư mới sau khi thử không đạt** | **Nộp cọc mới riêng** | **Tự động** | Mỗi gia sư mới nhận lớp đều có giao dịch nộp cọc độc lập |

### 3.2. Luồng hoàn tiền chi tiết (Refund Lifecycle)
```mermaid
stateDiagram-v2
    [*] --> XetHoan: Admin xét 'Hoàn cọc' hoặc Client chốt giảm buổi
    XetHoan --> ChoChuyen: Tự động sinh Phiếu hoàn cọc (PENDING_TRANSFER)
    ChoChuyen --> DaChuyen: Admin chuyển khoản & nhập Mã giao dịch/Biên lai (TRANSFERRED)
    DaChuyen --> HoanTat: Gia sư bấm 'Đã nhận được tiền' (COMPLETED)
    DaChuyen --> KhieuNai: Gia sư bấm 'Chưa nhận được tiền' (DISPUTED)
    KhieuNai --> ChoChuyen: Admin tra soát lại giao dịch & cập nhật biên lai
    DaChuyen --> HoanTat: Tự động Hoàn tất sau thời hạn quy định (nếu GS không phản hồi)
    HoanTat --> [*]
```

---

## 📂 4. Cấu Trúc Thư Mục Tài Liệu Chi Tiết

* 📁 `bieu-do/` (**Thư mục chứa 3 file biểu đồ & thiết kế hệ thống**):
  - 📑 [BieuDoVaDacTaChiTietUseCase_3Cong.md](bieu-do/BieuDoVaDacTaChiTietUseCase_3Cong.md): **Báo cáo chuẩn hóa 53 Use Case con nguyên tử & Đặc tả chi tiết 3 cổng (chuẩn 10 thành phần IEEE-830, 100% ngôn ngữ nghiệp vụ)**.
  - ⚡ [BieuDoSequence_CRMGiaSu.md](bieu-do/BieuDoSequence_CRMGiaSu.md): **Tập hợp 53 biểu đồ tuần tự (Sequence Diagrams) tương ứng 1-1 với 53 Use Case con qua kiến trúc phân tầng 4 lớp**.
  - 🏛️ [PhanTichVaBieuDoLop_ClassDiagram.md](bieu-do/PhanTichVaBieuDoLop_ClassDiagram.md): **Phân tích các lớp theo mô hình BCE (Boundary - Control - Entity) & Sơ đồ lớp (Class Diagrams)**.
* 📄 [TongHopNghiepVuCRM.md](TongHopNghiepVuCRM.md): Toàn văn đặc tả chi tiết BRS (Business Requirements Specification).
* 📄 [TongHopChucNangVaDienGiaiUCCon.md](TongHopChucNangVaDienGiaiUCCon.md): Bảng phân tách các chức năng con nguyên tử chuẩn hóa mới.
* 📁 `1-client-portal/`:
  - `01-QuanLyHoSoCon.md`
  - `02-QuanLyYeuCauTimGiaSu.md`
  - `03-TheoDoiLopHoc.md`
* 📁 `2-tutor-portal/`:
  - `01-QuanLyHoSoNangLuc.md`
  - `02-QuanLyNhanLopVaDayThu.md`
  - `03-QuanLyLichDay.md`
  - `04-QuanLyTienCoc.md`
* 📁 `3-admin-crm/`:
  - `01-QuanLyNguoiDung.md`
  - `02-QuanLyDuyetHoSoGiaSu.md`
  - `03-DieuPhoiGhepLopVaXuLyCoc.md`
  - `04-TraCuuLopHoc.md`
  - `05-QuanLyDanhGiaVaKhieuNai.md`
  - `06-QuanLyBaoCaoThongKe.md`

