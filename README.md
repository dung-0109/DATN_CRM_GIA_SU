# 🎓 Hệ Thống CRM Trung Tâm Gia Sư & Client / Tutor Portal (Bản Chuẩn Hóa Theo UC Chốt)

> **Hệ thống Quản lý Quan hệ Khách hàng (CRM) kết hợp Đa Cổng thông tin (Client Portal - Tutor Portal - Admin CRM)** giúp kết nối Client (phụ huynh) với Tutor (gia sư), do Admin (trung tâm) điều phối.
> **Căn cứ tài liệu:** `UC_CRM_Gia_Su_Phan_ra_va_Dien_giai-1.docx` (Bản chốt Use Case cha/con và luồng hệ thống).

---

## 📌 Bảng Điều Khiển & Trạng Thái Dịch Vụ

* 🌐 **Frontend Web App (Client / Tutor / Admin)**: [http://localhost:5173](http://localhost:5173)
* ⚙️ **Backend API Server (NestJS REST API)**: [http://localhost:3000](http://localhost:3000)
* 🗄️ **Database (PostgreSQL + Prisma ORM)**: `localhost:5432/tutor_crm`

---

## 🔄 Luồng Nghiệp Vụ Cốt Lõi

$$\text{Client gửi yêu cầu} \longrightarrow \text{Admin ghép gia sư} \longrightarrow \text{Client duyệt} \longrightarrow \text{Gia sư nộp cọc} \longrightarrow \text{Hai bên chốt lịch dạy thử} \longrightarrow \text{Dạy thử} \longrightarrow \text{Đánh giá}$$
* **Nếu đạt:** Phụ huynh chốt lịch chính thức (có thể giảm số buổi/tuần kéo theo hoàn một phần cọc) $\longrightarrow$ Gia sư xác nhận $\longrightarrow$ Tạo Lớp chính thức.
* **Nếu không đạt:** Admin xét kết quả (xác định có lỗi gia sư không) $\longrightarrow$ Hoàn cọc hoặc Giữ cọc $\longrightarrow$ Đổi gia sư (ghép lại người khác).

---

## 📁 Cấu Trúc Tài Liệu Nghiệp Vụ Chuẩn Hóa (`docs/nghiep-vu/`)

### 1. Chức năng dùng chung (Common Functions)
* **Đăng ký (Client, Tutor)**: Đăng ký tài khoản Client / Tutor; `include`: Xác thực email/OTP.
* **Đăng nhập (Admin, Client, Tutor)**: Đăng nhập; `extend`: Quên mật khẩu / đặt lại mật khẩu; Đổi mật khẩu; Đăng xuất.

---

### 2. Cổng Client - Phụ huynh (`docs/nghiep-vu/1-client-portal/`)
* **[01-QuanLyHoSoCon.md](docs/nghiep-vu/1-client-portal/01-QuanLyHoSoCon.md)**: Quản lý hồ sơ con (Xem danh sách, Thêm / Cập nhật / Xóa hồ sơ con làm dữ liệu nền).
* **[02-QuanLyYeuCauTimGiaSu.md](docs/nghiep-vu/1-client-portal/02-QuanLyYeuCauTimGiaSu.md)**: Quản lý yêu cầu tìm gia sư (Tạo yêu cầu có số buổi/tuần, Xem/chi tiết/trạng thái, Chỉnh sửa khi chưa ghép, Hủy yêu cầu, Duyệt gia sư được ghép, Đề xuất lịch dạy thử, Đánh giá buổi dạy thử, Chốt lịch học chính thức).
* **[03-TheoDoiLopHoc.md](docs/nghiep-vu/1-client-portal/03-TheoDoiLopHoc.md)**: Theo dõi lớp học chính thức (Xem danh sách/chi tiết lớp, Xem lịch học & nhật ký buổi học, Gửi đánh giá lớp/gia sư, Gửi khiếu nại).

---

### 3. Cổng Tutor - Gia sư (`docs/nghiep-vu/2-tutor-portal/`)
* **[01-QuanLyHoSoNangLuc.md](docs/nghiep-vu/2-tutor-portal/01-QuanLyHoSoNangLuc.md)**: Quản lý hồ sơ năng lực (Cập nhật thông tin cá nhân, Khai báo trình độ/môn dạy/kinh nghiệm, Tải giấy tờ xác thực KYC, Gửi hồ sơ chờ duyệt, Xem kết quả duyệt/bổ sung).
* **[02-QuanLyNhanLopVaDayThu.md](docs/nghiep-vu/2-tutor-portal/02-QuanLyNhanLopVaDayThu.md)**: Quản lý nhận lớp & Dạy thử (Xem yêu cầu được đề xuất/thông báo nộp cọc - chưa lộ SĐT, Nhận lớp, Nộp cọc qua VietQR, Từ chối nhận lớp, Mở khóa xem SĐT/địa chỉ sau cọc, Phản hồi lịch dạy thử, Xác nhận hoàn thành dạy thử, Đánh giá dạy thử, Xác nhận lịch học chính thức).
* **[03-QuanLyLichDay.md](docs/nghiep-vu/2-tutor-portal/03-QuanLyLichDay.md)**: Quản lý lịch dạy chính thức (Xem lịch dạy, Xác nhận/điểm danh buổi dạy, Ghi nhật ký buổi học, Báo nghỉ/đổi lịch buổi dạy).
* **[04-QuanLyTienCoc.md](docs/nghiep-vu/2-tutor-portal/04-QuanLyTienCoc.md)**: Quản lý tiền cọc (Xem trạng thái & lịch sử cọc: Đã nộp, Hoàn đủ, Hoàn một phần, Trung tâm giữ; Xem chi tiết lý do hoàn/không hoàn; Xác nhận đã nhận tiền hoàn; Báo chưa nhận tiền hoàn).

---

### 4. Cổng Admin - Quản trị viên (`docs/nghiep-vu/3-admin-crm/`)
* **[01-QuanLyNguoiDung.md](docs/nghiep-vu/3-admin-crm/01-QuanLyNguoiDung.md)**: Quản lý người dùng (Xem/tìm kiếm tài khoản Client & Tutor, Xem chi tiết, Cập nhật thông tin, Khóa/mở khóa tài khoản bắt buộc nhập lý do).
* **[02-QuanLyDuyetHoSoGiaSu.md](docs/nghiep-vu/3-admin-crm/02-QuanLyDuyetHoSoGiaSu.md)**: Quản lý duyệt hồ sơ gia sư (Xem danh sách chờ duyệt, Xem chi tiết hồ sơ & chứng từ, Duyệt / Từ chối / Yêu cầu bổ sung).
* **[03-DieuPhoiGhepLopVaXuLyCoc.md](docs/nghiep-vu/3-admin-crm/03-DieuPhoiGhepLopVaXuLyCoc.md)**: Điều phối ghép lớp & Xử lý cọc (Xem yêu cầu Client, Tìm/gợi ý gia sư phù hợp, Gán/đề xuất gia sư, Theo dõi tiến trình, Xét kết quả dạy thử, Ghép lại khi từ chối/không đạt, Xét hoàn/giữ cọc, Tự sinh phiếu hoàn cọc, Xác nhận đã chuyển tiền hoàn kèm mã GD và biên lai, Xử lý khiếu nại chưa nhận tiền hoàn).
* **[04-TraCuuLopHoc.md](docs/nghiep-vu/3-admin-crm/04-TraCuuLopHoc.md)**: Tra cứu lớp học - kho dữ liệu (Xem/tìm kiếm danh sách lớp, Xem chi tiết 360 độ: hợp đồng, lịch học, lịch dời, nhật ký, đánh giá, lịch sử cọc, lịch sử ghép trước khi thành lớp).
* **[05-QuanLyDanhGiaVaKhieuNai.md](docs/nghiep-vu/3-admin-crm/05-QuanLyDanhGiaVaKhieuNai.md)**: Quản lý đánh giá & khiếu nại (Xem danh sách/chi tiết đánh giá, Xử lý khiếu nại, Ẩn/phản hồi đánh giá).
* **[06-QuanLyBaoCaoThongKe.md](docs/nghiep-vu/3-admin-crm/06-QuanLyBaoCaoThongKe.md)**: Quản lý báo cáo thống kê (Báo cáo lớp/gia sư/phụ huynh/đánh giá, Báo cáo doanh thu từ cọc, Xuất báo cáo Excel/PDF).

---

## 💰 Quy Tắc Nghiệp Vụ Về Cọc & Luồng Hoàn Tiền

| Tình huống thực tế | Xử lý cọc | Người quyết định | Hành động hệ thống |
| :--- | :--- | :--- | :--- |
| **Thử không đạt, không do lỗi gia sư** | Hoàn cọc 100% | Admin xét | Admin xét duyệt $\rightarrow$ Tự sinh phiếu hoàn cọc |
| **Thử không đạt, do lỗi gia sư** | Không hoàn | Admin xét | Trung tâm giữ cọc |
| **Thử đạt, giữ nguyên số buổi/tuần** | Giữ cọc | Tự động | Chuyển thành doanh thu phí dịch vụ trung tâm |
| **Thử đạt, giảm số buổi/tuần** | Hoàn phần chênh lệch | Tự động tính, Admin chuyển | Hoàn = Cọc $\times$ (Số buổi giảm / Số buổi ban đầu) |
| **Gia sư mới sau khi thử không đạt** | Nộp cọc mới | Tự động | Mỗi gia sư mới đều nộp cọc riêng độc lập |

### Luồng hoàn tiền:
$$\text{Xét hoàn} \longrightarrow \text{Tạo phiếu (Chờ chuyển)} \longrightarrow \text{Admin chuyển khoản \& nhập biên lai (Đã chuyển, chờ xác nhận)} \longrightarrow \text{Gia sư xác nhận đã nhận (Hoàn tất) hoặc Báo chưa nhận (Có khiếu nại)}$$
*(Nếu quá hạn 72h gia sư không phản hồi thì hệ thống tự động Hoàn tất).*

---

## 🚀 Khởi Chạy Ứng Dụng

```bash
# 1. Cài đặt dependencies
npm install

# 2. Khởi chạy toàn bộ hệ thống (Frontend + Backend đồng thời)
npm run dev
```
