# BỘ SƠ ĐỒ TUẦN TỰ (SEQUENCE DIAGRAM) CHUẨN BCE — HỆ THỐNG CRM GIA SƯ
## ĐỒNG BỘ 1–1 TOÀN BỘ 122 ĐẶC TẢ USE CASE LÁ + 2 QUY TRÌNH LIÊN HOÀN E2E (124 SƠ ĐỒ)

> **Nguồn sự thật:** Phân tích ngược trực tiếp từ mã nguồn `crm-gia-su` (React + NestJS + Prisma PostgreSQL) và đối chiếu 1–1 với tài liệu đặc tả [Dac_Ta_Chi_Tiet_Use_Case_CRM_Gia_Su.md](Dac_Ta_Chi_Tiet_Use_Case_CRM_Gia_Su.md).  
> **Chuẩn ký hiệu BCE trên draw.io (đen trắng học thuật, Times New Roman):**  
> - **Actor** (`umlActor` — hình người que): `Khách vãng lai`, `Phụ huynh`, `Gia sư`, `Quản trị viên`  
> - **View / Boundary** (`umlBoundary` — hình tròn gạch đứng trái): Màn hình giao diện từng chức năng  
> - **Controller** (`umlControl` — hình tròn mũi tên xoay): Bộ điều khiển xử lý nghiệp vụ  
> - **DB / Entity** (`umlEntity` — hình tròn gạch ngang đáy): Thực thể lưu trữ cơ sở dữ liệu  
> - **External** (`«external»`): Dịch vụ ngoài tích hợp thực tế (`Email SMTP`, `VietQR`)  
> **File tổng hợp draw.io (124 trang):** [CRM_Sequence_Tong_Hop_124_Trang.drawio](drawio/sequence/CRM_Sequence_Tong_Hop_124_Trang.drawio)

---

## BẢNG TỔNG HỢP 8 THƯ MỤC SƠ ĐỒ SEQUENCE (124 SƠ ĐỒ)

| Mã | Phân hệ / Nhóm Quy trình | Số sơ đồ | File gộp Phân hệ (draw.io) |
| :-: | :--- | :-: | :--- |
| **01** | Quản lý xác thực và tài khoản | 7 | [_Tong_Hop_01_Xac_Thuc_Va_Tai_Khoan.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/_Tong_Hop_01_Xac_Thuc_Va_Tai_Khoan.drawio) |
| **02** | Quản lý hồ sơ người dùng và KYC | 29 | [_Tong_Hop_02_Ho_So_Nguoi_Dung_Va_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/_Tong_Hop_02_Ho_So_Nguoi_Dung_Va_KYC.drawio) |
| **03** | Quản lý tuyển chọn, ghép lớp và dạy thử | 28 | [_Tong_Hop_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/_Tong_Hop_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio) |
| **04** | Quản lý lớp học, điểm danh và nghỉ bù | 19 | [_Tong_Hop_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/_Tong_Hop_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio) |
| **05** | Quản lý bảo hành lớp, đánh giá và khiếu nại | 21 | [_Tong_Hop_05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/_Tong_Hop_05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio) |
| **06** | Quản lý tài chính, ký quỹ và hoàn cọc | 13 | [_Tong_Hop_06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/_Tong_Hop_06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio) |
| **07** | Quản lý điều hành và nhật ký hệ thống | 5 | [_Tong_Hop_07_Dieu_Hanh_Va_Nhat_Ky.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/_Tong_Hop_07_Dieu_Hanh_Va_Nhat_Ky.drawio) |
| **08** | Quy trình liên hoàn xuyên vai trò (End-to-End) | 2 | [_Tong_Hop_08_Quy_Trinh_Lien_Hoan_E2E.drawio](drawio/sequence/08_Quy_Trinh_Lien_Hoan_E2E/_Tong_Hop_08_Quy_Trinh_Lien_Hoan_E2E.drawio) |
| **Tổng** | **7 Phân hệ nghiệp vụ + 1 nhóm E2E** | **124** | [CRM_Sequence_Tong_Hop_124_Trang.drawio](drawio/sequence/CRM_Sequence_Tong_Hop_124_Trang.drawio) |

---

# PHẦN 1: PHÂN HỆ 01 — QUẢN LÝ XÁC THỰC VÀ TÀI KHOẢN (7 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_01_Xac_Thuc_Va_Tai_Khoan.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/_Tong_Hop_01_Xac_Thuc_Va_Tai_Khoan.drawio)

### 1. UC-01.0.1: Xem trang giới thiệu công khai

- **File draw.io (BCE):** [SEQ_01_0_1_Xem_Trang_Gioi_Thieu_Cong_Khai.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_0_Trang_Cong_Khai/SEQ_01_0_1_Xem_Trang_Gioi_Thieu_Cong_Khai.drawio)
- **Chuỗi đối tượng BCE:** Khách vãng lai *(Actor)* → View Trang chủ Công khai *(View (Boundary))* → Controller Công khai *(Controller)* → DB Đánh giá & Gia sư *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Khách vãng lai
    participant P1 as View Trang chủ<br/>Công khai
    participant P2 as Controller<br/>Công khai
    participant P3 as DB Đánh giá &<br/>Gia sư
    P0->>P1: Truy cập trang chủ hệ thống
    P1->>P2: Yêu cầu số liệu thống kê, gia sư nổi bật & đánh giá được ghim
    P2->>P3: Truy vấn đánh giá công khai đang ghim & hồ sơ gia sư tiêu biểu
    alt Tải dữ liệu thành công
        P3-->>P2: Trả về thống kê, gia sư tiêu biểu & đánh giá nổi bật (ẩn SĐT/địa chỉ)
        P2-->>P1: Phản hồi dữ liệu trang chủ công khai
        P1->>P1: Hiển thị giao diện giới thiệu, thống kê & đánh giá
    else 4.1 Sự cố kết nối / không tải được dữ liệu
        P3-->>P2: Báo lỗi kết nối truy vấn
        P2-->>P1: Trả về trạng thái trống an toàn
        P1->>P1: Hiển thị khung trống an toàn, vẫn mở nút Đăng ký / Đăng nhập
    end
    opt 2.1 Khách vãng lai đã có phiên đăng nhập trước đó
        P1->>P1: Hiển thị nút đi nhanh vào Cổng làm việc theo vai trò
    end
    P0->>P1: Chọn nút Đăng ký hoặc Đăng nhập
    P1->>P1: Chuyển hướng sang màn hình Đăng ký / Đăng nhập tương ứng
```

### 2. UC-01.1.1: Đăng ký tài khoản Phụ huynh hoặc Gia sư (OTP Email)

- **File draw.io (BCE):** [SEQ_01_1_1_Dang_Ky_Tai_Khoan_Phu_Huynh_Hoac_Gia_Su.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_1_Dang_Ky_Tai_Khoan_Phu_Huynh_Hoac_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Khách vãng lai *(Actor)* → View Đăng ký *(View (Boundary))* → Controller Xác thực *(Controller)* → DB Tài khoản & Hồ sơ *(DB (Entity))* → Email SMTP *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Khách vãng lai
    participant P1 as View Đăng ký
    participant P2 as Controller<br/>Xác thực
    participant P3 as DB Tài khoản &<br/>Hồ sơ
    participant P4 as «external» Email SMTP
    P0->>P1: Chọn vai trò (Phụ huynh / Gia sư), nhập thông tin & bấm Gửi OTP
    P1->>P2: Gửi yêu cầu cấp mã OTP đăng ký kèm Email
    P2->>P3: Kiểm tra Email đã tồn tại trên hệ thống chưa
    P3-->>P2: Trả về kết quả kiểm tra Email
    alt Dữ liệu hợp lệ, không phải Admin & Email chưa tồn tại
        P2->>P2: Sinh mã OTP 6 chữ số (hiệu lực 5 phút, chờ gửi lại 60s, tối đa 5 lần sai)
        P2->>P4: Gửi email chứa mã xác thực OTP 6 chữ số
        P4-->>P2: Xác nhận đã gửi email thành công
        P2-->>P1: Thông báo đã gửi mã OTP tới hộp thư
        opt 4.1 Người dùng chưa nhận được email (sau 60 giây)
            P0->>P1: Bấm Gửi lại mã OTP
            P1->>P2: Yêu cầu cấp lại OTP mới (hủy mã cũ)
            P2->>P4: Gửi email mã OTP mới
            P4-->>P2: Đã gửi lại email OTP
        end
        P0->>P1: Nhập mã OTP 6 chữ số và bấm Xác nhận đăng ký
        P1->>P2: Gửi hồ sơ đăng ký kèm mã OTP
        P2->>P2: Đối chiếu mã OTP, kiểm tra hạn 5 phút & số lần thử (≤ 5)
        alt Mã OTP hợp lệ
            P2->>P3: Lưu Tài khoản mới & khởi tạo Hồ sơ Phụ huynh / Gia sư (Karma = 100)
            P3-->>P2: Trả về tài khoản vừa khởi tạo
            P2-->>P1: Thông báo đăng ký thành công & cấp phiên làm việc
        else 6.1 Mã OTP sai, quá hạn 5 phút hoặc sai quá 5 lần
            P2->>P2: Hủy mã OTP hiện tại nếu hết hạn / quá 5 lần sai
            P2-->>P1: Báo lỗi OTP & yêu cầu gửi lại mã mới
        end
    else 2.1 Email đã tồn tại hoặc 2.2 Dữ liệu thiếu / sai định dạng
        P2-->>P1: Từ chối gửi OTP & hiển thị cảnh báo lỗi tương ứng
    end
```

### 3. UC-01.1.2: Đăng nhập cổng Người dùng (Phụ huynh / Gia sư)

- **File draw.io (BCE):** [SEQ_01_1_2_Dang_Nhap_Cong_Nguoi_Dung.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_2_Dang_Nhap_Cong_Nguoi_Dung.drawio)
- **Chuỗi đối tượng BCE:** Khách vãng lai *(Actor)* → View Đăng nhập Người dùng *(View (Boundary))* → Controller Xác thực *(Controller)* → DB Tài khoản *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Khách vãng lai
    participant P1 as View Đăng nhập<br/>Người dùng
    participant P2 as Controller<br/>Xác thực
    participant P3 as DB Tài khoản
    P0->>P1: Nhập Email, Mật khẩu và bấm Đăng nhập
    P1->>P1: Kiểm tra thông tin nhập không bỏ trống
    P1->>P2: Gửi yêu cầu xác thực đăng nhập cổng Người dùng
    P2->>P3: Tra cứu tài khoản theo Email, mật khẩu băm, vai trò & trạng thái khóa
    P3-->>P2: Trả về bản ghi tài khoản & trạng thái hoạt động
    alt Thông tin đúng, vai trò là Phụ huynh / Gia sư & đang hoạt động
        P2->>P2: Khởi tạo phiên làm việc hợp lệ theo đúng vai trò
        P2-->>P1: Trả về phiên đăng nhập & vai trò người dùng
        P1->>P1: Chuyển hướng vào Cổng Phụ huynh hoặc Cổng Gia sư
    else 4.1 Sai Email hoặc mật khẩu
        P2-->>P1: Thông báo thông tin đăng nhập không chính xác
    else 4.2 Tài khoản đang bị Quản trị viên khóa
        P2-->>P1: Từ chối đăng nhập & thông báo tài khoản bị vô hiệu hóa
    else 4.3 Dùng tài khoản Quản trị viên tại cổng Người dùng
        P2-->>P1: Từ chối & hướng dẫn chuyển sang cổng Quản trị viên
    end
```

### 4. UC-01.1.3: Khôi phục mật khẩu qua OTP Email

- **File draw.io (BCE):** [SEQ_01_1_3_Khoi_Phuc_Mat_Khau.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_3_Khoi_Phuc_Mat_Khau.drawio)
- **Chuỗi đối tượng BCE:** Khách vãng lai / Quản trị viên *(Actor)* → View Quên mật khẩu *(View (Boundary))* → Controller Xác thực *(Controller)* → DB Tài khoản *(DB (Entity))* → Email SMTP *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Khách vãng lai /<br/>Quản trị viên
    participant P1 as View Quên mật khẩu
    participant P2 as Controller<br/>Xác thực
    participant P3 as DB Tài khoản
    participant P4 as «external» Email SMTP
    P0->>P1: Nhập Email tài khoản cần khôi phục và bấm Gửi mã OTP
    P1->>P2: Yêu cầu khôi phục mật khẩu theo Email
    P2->>P3: Kiểm tra sự tồn tại của Email trong hệ thống
    P3-->>P2: Trả về kết quả tra cứu tài khoản
    alt Email đã đăng ký hợp lệ
        P2->>P2: Sinh mã OTP 6 chữ số (hiệu lực 5 phút, chờ gửi lại 60s)
        P2->>P4: Gửi email mã OTP khôi phục mật khẩu
        P4-->>P2: Xác nhận đã gửi email OTP
        P2-->>P1: Hiển thị bước nhập OTP và mật khẩu mới
        P0->>P1: Nhập mã OTP, mật khẩu mới, xác nhận mật khẩu & bấm Đặt lại
        P1->>P2: Gửi mã OTP kèm mật khẩu mới
        P2->>P2: Xác thực mã OTP (còn hạn, ≤ 5 lần sai) & kiểm tra 2 ô mật khẩu khớp
        alt OTP hợp lệ & mật khẩu mới hợp lệ
            P2->>P3: Lưu mật khẩu mới đã mã hóa & hủy mã OTP đã dùng
            P3-->>P2: Xác nhận cập nhật thành công
            P2-->>P1: Thông báo đặt lại mật khẩu thành công
        else 4.1 OTP sai / quá hạn 5 phút / quá 5 lần hoặc 4.2 Mật khẩu không khớp
            P2-->>P1: Từ chối đặt lại mật khẩu & hiển thị thông báo lỗi
        end
    else 2.2 Email chưa đăng ký trên hệ thống
        P2-->>P1: Thông báo không tìm thấy tài khoản tương ứng
    end
```

### 5. UC-01.1.4: Đăng nhập cổng Quản trị viên

- **File draw.io (BCE):** [SEQ_01_1_4_Dang_Nhap_Cong_Quan_Tri_Vien.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_4_Dang_Nhap_Cong_Quan_Tri_Vien.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đăng nhập Quản trị *(View (Boundary))* → Controller Xác thực *(Controller)* → DB Tài khoản *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đăng nhập<br/>Quản trị
    participant P2 as Controller<br/>Xác thực
    participant P3 as DB Tài khoản
    P0->>P1: Nhập Email quản trị, Mật khẩu & bấm Đăng nhập quản trị
    P1->>P1: Kiểm tra dữ liệu nhập không để trống
    P1->>P2: Gửi yêu cầu xác thực đăng nhập cổng Quản trị viên
    P2->>P3: Tra cứu tài khoản, mật khẩu băm, vai trò Quản trị viên & trạng thái kích hoạt
    P3-->>P2: Trả về thông tin tài khoản quản trị
    alt Thông tin đúng, đúng vai trò Quản trị viên & đang hoạt động
        P2->>P2: Khởi tạo phiên làm việc quyền Quản trị viên
        P2-->>P1: Trả về phiên đăng nhập quản trị hợp lệ
        P1->>P1: Chuyển hướng tới màn hình Tổng quan điều hành
    else 4.1 Sai thông tin đăng nhập
        P2-->>P1: Hiển thị lỗi sai tài khoản / mật khẩu
    else 4.2 Tài khoản Phụ huynh / Gia sư cố truy cập cổng Quản trị
        P2-->>P1: Chặn truy cập & thông báo không đủ quyền hạn
    else 4.3 Tài khoản Quản trị viên đang bị khóa
        P2-->>P1: Từ chối đăng nhập & thông báo tài khoản bị khóa
    end
```

### 6. UC-01.2.1: Đổi mật khẩu cá nhân

- **File draw.io (BCE):** [SEQ_01_2_1_Doi_Mat_Khau_Ca_Nhan.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_2_Mat_Khau_Va_Thong_Bao/SEQ_01_2_1_Doi_Mat_Khau_Ca_Nhan.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh / Gia sư / Quản trị viên *(Actor)* → View Cài đặt Tài khoản *(View (Boundary))* → Controller Xác thực *(Controller)* → DB Tài khoản *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh / Gia sư /<br/>Quản trị viên
    participant P1 as View Cài đặt<br/>Tài khoản
    participant P2 as Controller<br/>Xác thực
    participant P3 as DB Tài khoản
    P0->>P1: Mở biểu mẫu Đổi mật khẩu
    P1->>P1: Hiển thị các trường Mật khẩu hiện tại, Mật khẩu mới & Xác nhận
    P0->>P1: Nhập đầy đủ thông tin và bấm Lưu thay đổi
    P1->>P2: Gửi yêu cầu đổi mật khẩu kèm phiên đăng nhập hiện tại
    P2->>P3: Truy vấn mật khẩu hiện tại (băm) của tài khoản đang đăng nhập
    P3-->>P2: Trả về mật khẩu băm hiện hành
    alt Mật khẩu hiện tại đúng & mật khẩu mới hợp lệ, khác mật khẩu cũ
        P2->>P3: Cập nhật mật khẩu mới đã mã hóa vào tài khoản
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Thông báo đổi mật khẩu cá nhân thành công
    else 4.1 Mật khẩu hiện tại nhập sai
        P2-->>P1: Từ chối cập nhật & báo lỗi mật khẩu hiện tại không đúng
    else 4.2 Mật khẩu mới trùng mật khẩu cũ hoặc không khớp ô xác nhận
        P2-->>P1: Báo lỗi & yêu cầu nhập lại mật khẩu mới hợp lệ
    end
```

### 7. UC-01.2.2: Xem danh sách thông báo & Đánh dấu đã đọc

- **File draw.io (BCE):** [SEQ_01_2_2_Xem_Danh_Sach_Thong_Bao.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_2_Mat_Khau_Va_Thong_Bao/SEQ_01_2_2_Xem_Danh_Sach_Thong_Bao.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh / Gia sư / Quản trị viên *(Actor)* → View Thông báo *(View (Boundary))* → Controller Thông báo *(Controller)* → DB Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh / Gia sư /<br/>Quản trị viên
    participant P1 as View Thông báo
    participant P2 as Controller<br/>Thông báo
    participant P3 as DB Thông báo
    P0->>P1: Bấm biểu tượng chuông thông báo trên thanh tiêu đề
    P1->>P2: Yêu cầu tải danh sách thông báo của tài khoản đang đăng nhập
    P2->>P3: Truy vấn danh sách thông báo mới nhất & đếm số chưa đọc
    alt Có dữ liệu thông báo
        P3-->>P2: Trả về danh sách thông báo (mới nhất lên đầu) & số chưa đọc
        P2-->>P1: Hiển thị danh sách thông báo, làm nổi bật mục chưa đọc
        P0->>P1: Bấm vào một thông báo cụ thể
        P1->>P2: Yêu cầu đánh dấu đã đọc thông báo đã chọn
        P2->>P3: Cập nhật trạng thái đã đọc cho thông báo
        P3-->>P2: Xác nhận cập nhật đã đọc
        P2-->>P1: Giảm bộ đếm chưa đọc & điều hướng tới màn hình nghiệp vụ liên quan
        opt 5.1 [«extend» Đánh dấu đã đọc thông báo] Bấm Đánh dấu tất cả đã đọc
            P0->>P1: Bấm nút Đánh dấu tất cả đã đọc
            P1->>P2: Gửi yêu cầu đánh dấu toàn bộ thông báo là đã đọc
            P2->>P3: Cập nhật trạng thái đã đọc cho mọi thông báo chưa đọc của tài khoản
            P3-->>P2: Xác nhận cập nhật toàn bộ
            P2-->>P1: Đưa bộ đếm chưa đọc về 0 & làm mới giao diện
        end
    else 2.1 Tài khoản chưa có thông báo nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống 'Chưa có thông báo mới'
    end
```

---

# PHẦN 2: PHÂN HỆ 02 — QUẢN LÝ HỒ SƠ NGƯỜI DÙNG VÀ KYC (29 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_02_Ho_So_Nguoi_Dung_Va_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/_Tong_Hop_02_Ho_So_Nguoi_Dung_Va_KYC.drawio)

### 8. UC-02.1.1: Xem tổng quan học tập gia đình

- **File draw.io (BCE):** [SEQ_02_1_1_Xem_Tong_Quan_Hoc_Tap_Gia_Dinh.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_1_Xem_Tong_Quan_Hoc_Tap_Gia_Dinh.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Tổng quan Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Học sinh & Lớp học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Tổng quan<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Học sinh &<br/>Lớp học
    P0->>P1: Chọn mục Tổng quan học tập
    P1->>P2: Yêu cầu dữ liệu tổng quan của tài khoản Phụ huynh hiện tại
    P2->>P3: Truy vấn hồ sơ gia đình, danh sách con, lớp đang học & yêu cầu tìm GS
    alt Tải dữ liệu thành công
        P3-->>P2: Trả về thống kê số con, lớp đang học, buổi chờ xác nhận & yêu cầu
        P2-->>P1: Phản hồi dữ liệu bảng điều khiển tổng quan
        opt 2.1 Gia đình chưa thêm hồ sơ con nào
            P1->>P1: Hiển thị gợi ý tạo hồ sơ con đầu tiên trước khi đăng tìm gia sư
        end
        P1->>P1: Hiển thị thẻ thống kê, lịch học sắp tới & lối tắt thao tác nhanh
    else 2.2 Lỗi tải dữ liệu tạm thời
        P3-->>P2: Báo lỗi kết nối truy vấn
        P2-->>P1: Thông báo lỗi & hiển thị nút tải lại trang
    end
```

### 9. UC-02.1.2: Cập nhật hồ sơ gia đình

- **File draw.io (BCE):** [SEQ_02_1_2_Cap_Nhat_Ho_So_Gia_Dinh.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_2_Cap_Nhat_Ho_So_Gia_Dinh.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Hồ sơ Gia đình *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Phụ huynh *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Hồ sơ<br/>Gia đình
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Phụ huynh
    P0->>P1: Mở phần thông tin hồ sơ gia đình
    P1->>P2: Lấy thông tin họ tên, SĐT, địa chỉ & khu vực hiện tại
    P2->>P3: Truy vấn bản ghi hồ sơ Phụ huynh
    P3-->>P2: Trả về thông tin hồ sơ gia đình
    P2-->>P1: Hiển thị biểu mẫu chứa dữ liệu hiện tại
    P0->>P1: Chỉnh sửa thông tin liên hệ / địa chỉ và bấm Lưu
    P1->>P2: Gửi dữ liệu cập nhật hồ sơ gia đình
    P2->>P2: Kiểm tra họ tên không rỗng, định dạng SĐT & địa chỉ hợp lệ
    alt Dữ liệu hợp lệ
        P2->>P3: Cập nhật thông tin hồ sơ Phụ huynh
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Hiển thị thông báo lưu hồ sơ thành công
    else 4.1 SĐT sai định dạng hoặc bỏ trống họ tên
        P2-->>P1: Từ chối lưu & hiển thị thông báo lỗi tại trường không hợp lệ
    end
```

### 10. UC-02.1.3: Xem danh sách hồ sơ con

- **File draw.io (BCE):** [SEQ_02_1_3_Xem_Danh_Sach_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_3_Xem_Danh_Sach_Ho_So_Con.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Quản lý Hồ sơ con *(View (Boundary))* → Controller Học sinh *(Controller)* → DB Học sinh *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Quản lý<br/>Hồ sơ con
    participant P2 as Controller<br/>Học sinh
    participant P3 as DB Học sinh
    P0->>P1: Chọn mục Quản lý hồ sơ con
    P1->>P2: Yêu cầu danh sách hồ sơ con thuộc phụ huynh hiện tại
    P2->>P3: Truy vấn các học sinh chưa bị xóa mềm kèm số lớp liên quan
    alt Có hồ sơ con
        P3-->>P2: Trả về danh sách học sinh (tên, ngày sinh, khối, trường, học lực)
        P2-->>P1: Hiển thị danh sách thẻ hồ sơ con
    else 2.1 Phụ huynh chưa có hồ sơ con nào
        P3-->>P2: Trả về danh sách rỗng
        P2-->>P1: Hiển thị danh sách trống cùng nút Thêm mới hồ sơ con
    else 2.2 Lỗi kết nối khi tải danh sách
        P3-->>P2: Báo lỗi kết nối CSDL
        P2-->>P1: Thông báo lỗi & cho phép thử lại
    end
```

### 11. UC-02.1.4: Thêm mới hồ sơ con

- **File draw.io (BCE):** [SEQ_02_1_4_Them_Moi_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_4_Them_Moi_Ho_So_Con.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Quản lý Hồ sơ con *(View (Boundary))* → Controller Học sinh *(Controller)* → DB Học sinh *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Quản lý<br/>Hồ sơ con
    participant P2 as Controller<br/>Học sinh
    participant P3 as DB Học sinh
    P0->>P1: Bấm nút Thêm hồ sơ con
    P1->>P1: Mở biểu mẫu nhập thông tin học sinh mới
    P0->>P1: Nhập Họ tên, Ngày sinh, Khối lớp, Trường, Học lực, Ghi chú & bấm Lưu
    P1->>P2: Gửi dữ liệu tạo mới hồ sơ học sinh
    P2->>P2: Kiểm tra họ tên (1–100 ký tự), ngày sinh không ở tương lai & tuổi 4–25
    alt Dữ liệu học sinh hợp lệ
        P2->>P3: Tạo mới bản ghi Học sinh gắn với tài khoản Phụ huynh
        P3-->>P2: Trả về hồ sơ học sinh vừa khởi tạo
        P2-->>P1: Thông báo thêm mới thành công & làm mới danh sách con
    else 4.1 Họ tên rỗng / vượt 100 ký tự hoặc 4.2 Ngày sinh tương lai / ngoài 4–25 tuổi
        P2-->>P1: Từ chối lưu & hiển thị thông báo lỗi cụ thể
    end
```

### 12. UC-02.1.5: Cập nhật thông tin hồ sơ con

- **File draw.io (BCE):** [SEQ_02_1_5_Cap_Nhat_Thong_Tin_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_5_Cap_Nhat_Thong_Tin_Ho_So_Con.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Quản lý Hồ sơ con *(View (Boundary))* → Controller Học sinh *(Controller)* → DB Học sinh *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Quản lý<br/>Hồ sơ con
    participant P2 as Controller<br/>Học sinh
    participant P3 as DB Học sinh
    P0->>P1: Chọn nút Chỉnh sửa trên thẻ hồ sơ con cần cập nhật
    P1->>P1: Mở biểu mẫu điền sẵn dữ liệu hiện tại của học sinh
    P0->>P1: Chỉnh sửa thông tin cần thiết và bấm Lưu
    P1->>P2: Gửi yêu cầu cập nhật hồ sơ học sinh
    P2->>P3: Kiểm tra tồn tại & quyền sở hữu hồ sơ học sinh
    P3-->>P2: Trả về bản ghi học sinh hợp lệ
    alt Đúng chủ sở hữu & dữ liệu hợp lệ (tên ≤ 100 ký tự, tuổi 4–25)
        P2->>P3: Cập nhật thông tin mới vào bản ghi Học sinh
        P3-->>P2: Trả về dữ liệu học sinh đã cập nhật
        P2-->>P1: Thông báo cập nhật thành công & hiển thị thẻ mới
    else 2.1 Không thuộc quyền sở hữu hoặc 4.1 Vi phạm quy tắc tên / độ tuổi
        P2-->>P1: Từ chối thao tác & báo lỗi tương ứng
    end
```

### 13. UC-02.1.6: Xóa mềm hồ sơ con (kiểm tra ràng buộc lớp & yêu cầu)

- **File draw.io (BCE):** [SEQ_02_1_6_Xoa_Mem_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_6_Xoa_Mem_Ho_So_Con.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Quản lý Hồ sơ con *(View (Boundary))* → Controller Học sinh *(Controller)* → DB Học sinh & Lớp / Yêu cầu *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Quản lý<br/>Hồ sơ con
    participant P2 as Controller<br/>Học sinh
    participant P3 as DB Học sinh &<br/>Lớp / Yêu cầu
    P0->>P1: Bấm nút Xóa tại hồ sơ con và xác nhận trên hộp thoại cảnh báo
    P1->>P2: Gửi yêu cầu xóa mềm hồ sơ con
    P2->>P3: [«include»] Kiểm tra còn lớp đang hoạt động hoặc yêu cầu tìm GS đang mở không
    P3-->>P2: Trả về số lượng lớp & yêu cầu đang hoạt động của học sinh
    alt Không còn lớp học và yêu cầu tìm gia sư hoạt động
        P2->>P3: Cập nhật mốc xóa mềm (deletedAt) cho hồ sơ học sinh
        P3-->>P2: Xác nhận xóa mềm thành công
        P2-->>P1: Ẩn hồ sơ con khỏi danh sách & thông báo xóa thành công
    else 2.1 Học sinh vẫn còn lớp đang học hoặc yêu cầu tìm GS chưa kết thúc
        P2-->>P1: Chặn xóa & yêu cầu đóng lớp / hủy yêu cầu trước khi xóa
    end
```

### 14. UC-02.2.1: Xem tổng quan giảng dạy

- **File draw.io (BCE):** [SEQ_02_2_1_Xem_Tong_Quan_Giang_Day.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_1_Xem_Tong_Quan_Giang_Day.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Tổng quan Gia sư *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS & Lớp dạy *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Tổng quan<br/>Gia sư
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS &<br/>Lớp dạy
    P0->>P1: Mở màn hình Tổng quan giảng dạy
    P1->>P2: Yêu cầu số liệu tổng quan cho tài khoản Gia sư
    P2->>P3: Truy vấn trạng thái KYC, điểm Karma, lớp đang dạy, đơn ứng tuyển & TK ngân hàng
    alt Tải dữ liệu thành công
        P3-->>P2: Trả về chỉ số cá nhân & trạng thái các đầu việc cần xử lý
        P2-->>P1: Hiển thị thẻ thống kê & lối tắt nghiệp vụ
        opt 2.1 Gia sư chưa hoàn tất duyệt KYC
            P1->>P1: Hiển thị banner nhắc hoàn thiện 3 mục hồ sơ & gửi duyệt KYC
        end
    else 2.2 Lỗi tải dữ liệu
        P3-->>P2: Báo lỗi kết nối
        P2-->>P1: Thông báo lỗi & cho phép tải lại
    end
```

### 15. UC-02.2.2: Liên kết hoặc xóa tài khoản ngân hàng (tối đa 3 TK)

- **File draw.io (BCE):** [SEQ_02_2_2_Lien_Ket_Hoac_Xoa_Tai_Khoan_Ngan_Hang.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_2_Lien_Ket_Hoac_Xoa_Tai_Khoan_Ngan_Hang.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Tài khoản Ngân hàng *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Tài khoản Ngân hàng GS *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Tài khoản<br/>Ngân hàng
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Tài khoản<br/>Ngân hàng GS
    P0->>P1: Mở khu vực Tài khoản ngân hàng
    P1->>P2: Tải danh sách tài khoản ngân hàng đã liên kết
    P2->>P3: Truy vấn danh sách TK ngân hàng của gia sư
    P3-->>P2: Trả về danh sách TK ngân hàng (đã che số tài khoản)
    P2-->>P1: Hiển thị danh sách TK & trạng thái mặc định
    alt Thêm tài khoản ngân hàng mới
        P0->>P1: Bấm Thêm TK ngân hàng, nhập Ngân hàng, STK, Chủ TK & bấm Lưu
        P1->>P2: Gửi thông tin liên kết tài khoản ngân hàng mới
        P2->>P3: Đếm số tài khoản ngân hàng hiện có của gia sư
        P3-->>P2: Trả về số lượng hiện có
        alt Số TK hiện có < 3 & đủ thông tin hợp lệ
            P2->>P2: Mã hóa bảo mật số tài khoản ngân hàng
            P2->>P3: Lưu tài khoản ngân hàng mới vào CSDL
            P3-->>P2: Xác nhận lưu thành công
            P2-->>P1: Cập nhật danh sách & thông báo liên kết thành công
        else 4.1 Đã đủ tối đa 3 TK hoặc 4.2 Thiếu thông tin bắt buộc
            P2-->>P1: Từ chối thêm mới & hiển thị thông báo lỗi tương ứng
        end
    else 3.1 Xóa tài khoản ngân hàng đã liên kết
        P0->>P1: Bấm Xóa tại một tài khoản ngân hàng và xác nhận
        P1->>P2: Yêu cầu gỡ tài khoản ngân hàng đã chọn
        P2->>P3: Xóa bản ghi tài khoản & cập nhật mặc định nếu cần
        P3-->>P2: Xác nhận xóa thành công
        P2-->>P1: Cập nhật lại danh sách tài khoản ngân hàng
    end
```

### 16. UC-02.2.3: Cập nhật thông tin cá nhân & chuyên môn (Maker-Checker)

- **File draw.io (BCE):** [SEQ_02_2_3_Cap_Nhat_Thong_Tin_Ca_Nhan_Va_Chuyen_Mon.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_3_Cap_Nhat_Thong_Tin_Ca_Nhan_Va_Chuyen_Mon.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Hồ sơ Năng lực & KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS & Bản nháp Sửa *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Hồ sơ<br/>Năng lực & KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS &<br/>Bản nháp Sửa
    P0->>P1: Mở tab Thông tin cá nhân & Chuyên môn, chỉnh sửa & bấm Lưu
    P1->>P2: Gửi dữ liệu cập nhật thông tin cá nhân & chuyên môn
    P2->>P3: Kiểm tra trạng thái KYC & yêu cầu chỉnh sửa đang chờ duyệt
    P3-->>P2: Trả về trạng thái KYC hiện tại của gia sư
    alt Chưa có yêu cầu đang khóa chờ duyệt & dữ liệu hợp lệ
        alt Gia sư chưa duyệt KYC lần đầu
            P2->>P3: Lưu trực tiếp thông tin vào Hồ sơ Gia sư
            P3-->>P2: Xác nhận lưu thành công
            P2-->>P1: Thông báo cập nhật hồ sơ thành công
        else Gia sư đã duyệt KYC (áp dụng cơ chế Maker-Checker)
            P2->>P3: Tạo / cập nhật Bản nháp thay đổi hồ sơ (giữ nguyên hồ sơ chính)
            P3-->>P2: Trả về trạng thái Bản nháp thay đổi
            P2-->>P1: Thông báo đã lưu Bản nháp chờ gửi duyệt
            opt 5.1 [«extend» Hủy bản nháp thay đổi hồ sơ]
                P0->>P1: Bấm Hủy bản nháp thay đổi
                P1->>P2: Yêu cầu xóa bản nháp chưa gửi duyệt
                P2->>P3: Xóa bản nháp & bảo toàn hồ sơ đã duyệt hiện hành
                P3-->>P2: Xác nhận hủy bản nháp
                P2-->>P1: Khôi phục hiển thị hồ sơ đã duyệt hiện hành
            end
        end
    else 2.1 Đang có yêu cầu chờ Admin duyệt hoặc 4.1 Thiếu trường bắt buộc
        P2-->>P1: Chặn chỉnh sửa & hiển thị cảnh báo tương ứng
    end
```

### 17. UC-02.2.4: Thêm hoặc xóa môn dạy

- **File draw.io (BCE):** [SEQ_02_2_4_Them_Hoac_Xoa_Mon_Day.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_4_Them_Hoac_Xoa_Mon_Day.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Hồ sơ Năng lực & KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Môn dạy & Bản nháp Sửa *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Hồ sơ<br/>Năng lực & KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Môn dạy &<br/>Bản nháp Sửa
    alt Thêm môn dạy mới
        P0->>P1: Chọn Môn học, Khối lớp và bấm Thêm môn dạy
        P1->>P2: Gửi cặp Môn học – Khối lớp cần thêm
        P2->>P3: Kiểm tra trùng lặp Môn học – Khối lớp & trạng thái KYC
        P3-->>P2: Trả về kết quả kiểm tra trùng
        alt Chưa bị trùng
            P2->>P3: Thêm môn dạy vào hồ sơ chính (chưa KYC) hoặc Bản nháp Maker-Checker (đã KYC)
            P3-->>P2: Xác nhận lưu môn dạy
            P2-->>P1: Cập nhật danh sách môn dạy trên giao diện
        else 2.1 Trùng cặp Môn học – Khối lớp đã tồn tại
            P2-->>P1: Cảnh báo trùng lặp & không thêm bản ghi dư
        end
    else 1.1 Xóa môn dạy không còn nhận dạy
        P0->>P1: Bấm Xóa trên một môn dạy và xác nhận
        P1->>P2: Yêu cầu gỡ môn dạy khỏi hồ sơ / bản nháp
        P2->>P3: Cập nhật xóa môn dạy tương ứng
        P3-->>P2: Xác nhận đã gỡ môn dạy
        P2-->>P1: Làm mới danh sách môn dạy
    end
```

### 18. UC-02.2.5: Cấu hình lịch rảnh theo khung giờ

- **File draw.io (BCE):** [SEQ_02_2_5_Cau_Hinh_Lich_Ranh_Theo_Khung_Gio.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_5_Cau_Hinh_Lich_Ranh_Theo_Khung_Gio.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Hồ sơ Năng lực & KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Lịch rảnh & Bản nháp Sửa *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Hồ sơ<br/>Năng lực & KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Lịch rảnh &<br/>Bản nháp Sửa
    P0->>P1: Chọn ngày trong tuần, khung giờ bắt đầu – kết thúc & bấm Lưu lịch rảnh
    P1->>P2: Gửi danh sách khung giờ rảnh
    P2->>P2: Kiểm tra giờ kết thúc > giờ bắt đầu & không chồng chéo khung giờ cùng ngày
    alt Các khung giờ hợp lệ & không chồng chéo
        P2->>P3: Lưu lịch rảnh vào hồ sơ chính (chưa KYC) hoặc Bản nháp Maker-Checker (đã KYC)
        P3-->>P2: Xác nhận cập nhật lịch rảnh
        P2-->>P1: Hiển thị bảng lịch rảnh mới & thông báo lưu thành công
    else 2.1 Giờ kết thúc ≤ giờ bắt đầu hoặc 2.2 Hai khung giờ cùng ngày chồng chéo
        P2-->>P1: Báo lỗi khung giờ không hợp lệ / xung đột khung giờ
    end
```

### 19. UC-02.2.6: Tải ảnh minh chứng KYC

- **File draw.io (BCE):** [SEQ_02_2_6_Tai_Anh_Minh_Chung_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_6_Tai_Anh_Minh_Chung_KYC.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Hồ sơ Năng lực & KYC *(View (Boundary))* → Controller Tải tệp & CRM *(Controller)* → DB Hồ sơ GS & Kho tệp ảnh *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Hồ sơ<br/>Năng lực & KYC
    participant P2 as Controller<br/>Tải tệp & CRM
    participant P3 as DB Hồ sơ GS &<br/>Kho tệp ảnh
    P0->>P1: Chọn loại giấy tờ (Ảnh đại diện, CCCD, Thẻ SV/Bằng cấp) & chọn tệp ảnh
    P1->>P2: Tải tệp ảnh minh chứng KYC lên hệ thống
    P2->>P2: Kiểm tra định dạng tệp ảnh hợp lệ & dung lượng trong giới hạn
    alt Tệp ảnh hợp lệ
        P2->>P3: Lưu tệp ảnh an toàn & gắn đường dẫn vào hồ sơ KYC / bản nháp
        P3-->>P2: Trả về đường dẫn bản xem trước ảnh
        P2-->>P1: Hiển thị ảnh xem trước & cập nhật tiến độ đủ mục minh chứng
    else 2.1 Sai định dạng tệp hoặc vượt dung lượng cho phép
        P2-->>P1: Từ chối tải lên & hiển thị cảnh báo định dạng / dung lượng
    end
```

### 20. UC-02.2.7: Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật

- **File draw.io (BCE):** [SEQ_02_2_7_Gui_Yeu_Cau_Duyet_Ho_So_KYC_Hoac_Ban_Cap_Nhat.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_7_Gui_Yeu_Cau_Duyet_Ho_So_KYC_Hoac_Ban_Cap_Nhat.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Hồ sơ Năng lực & KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Hồ sơ<br/>Năng lực & KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS &<br/>Thông báo
    P0->>P1: Bấm nút Gửi duyệt hồ sơ KYC (hoặc Gửi duyệt bản cập nhật)
    P1->>P2: Yêu cầu nộp thẩm định hồ sơ / bản nháp thay đổi
    P2->>P3: [«include»] Kiểm tra đủ 3 mục KYC (Cá nhân, Môn & Lịch, Ảnh) & thay đổi thực tế
    P3-->>P2: Trả về kết quả kiểm tra điều kiện 3 phân mục
    alt Đủ cả 3 phân mục KYC (và có thay đổi nếu là Maker-Checker)
        P2->>P3: Chuyển trạng thái sang Chờ duyệt, khóa sửa tạm & tạo thông báo cho Admin
        P3-->>P2: Xác nhận nộp duyệt thành công
        P2-->>P1: Hiển thị trạng thái Chờ Quản trị viên thẩm định
        opt 4.1 [«extend» Rút lại yêu cầu chờ duyệt]
            P0->>P1: Bấm Rút lại yêu cầu chờ duyệt
            P1->>P2: Yêu cầu rút bản nộp đang chờ Admin duyệt
            P2->>P3: Chuyển yêu cầu về trạng thái Bản nháp / Chỉnh sửa
            P3-->>P2: Xác nhận rút lại thành công
            P2-->>P1: Mở lại quyền chỉnh sửa hồ sơ cho gia sư
        end
    else 2.1 Thiếu mục trong 3 mục KYC hoặc 2.2 Bản cập nhật rỗng không có thay đổi
        P2-->>P1: Từ chối nộp duyệt & liệt kê rõ các mục còn thiếu
    end
```

### 21. UC-02.2.8: Tra cứu điểm và lịch sử tín nhiệm Karma

- **File draw.io (BCE):** [SEQ_02_2_8_Tra_Cuu_Diem_Va_Lich_Su_Tin_Nhiem_Karma.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_8_Tra_Cuu_Diem_Va_Lich_Su_Tin_Nhiem_Karma.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Điểm Tín nhiệm Karma *(View (Boundary))* → Controller Tín nhiệm Karma *(Controller)* → DB Gia sư & KarmaLog *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Điểm<br/>Tín nhiệm Karma
    participant P2 as Controller<br/>Tín nhiệm Karma
    participant P3 as DB Gia sư &<br/>KarmaLog
    P0->>P1: Chọn mục Điểm tín nhiệm Karma
    P1->>P2: Yêu cầu điểm Karma hiện tại & lịch sử biến động điểm
    P2->>P3: Truy vấn karmaScore (0–150) và danh sách bản ghi KarmaLog gần nhất
    alt Tải dữ liệu thành công
        P3-->>P2: Trả về điểm Karma hiện hành & nhật ký cộng/trừ điểm
        P2->>P2: Phân loại trạng thái (≥110 Uy tín cao, 60–109 Bình thường, 40–59 Cảnh báo, <40 Khóa)
        P2-->>P1: Hiển thị điểm Karma, huy hiệu trạng thái & danh sách lý do biến động
    else 2.2 Lỗi kết nối tải dữ liệu
        P3-->>P2: Báo lỗi kết nối
        P2-->>P1: Hiển thị thông báo lỗi & nút thử lại
    end
```

### 22. UC-02.3.1: Xem danh sách người dùng & Tìm kiếm/Lọc

- **File draw.io (BCE):** [SEQ_02_3_1_Xem_Danh_Sach_Nguoi_Dung.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_1_Xem_Danh_Sach_Nguoi_Dung.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Người dùng *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Tài khoản *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Người dùng
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Tài khoản
    P0->>P1: Chọn menu Quản lý người dùng
    P1->>P2: Yêu cầu danh sách tài khoản phân trang (mới nhất lên đầu)
    P2->>P3: Truy vấn danh sách tài khoản kèm vai trò & trạng thái hoạt động
    P3-->>P2: Trả về danh sách người dùng
    P2-->>P1: Hiển thị bảng tài khoản người dùng
    opt 3.1 [«extend» Tìm kiếm và lọc theo vai trò, trạng thái]
        P0->>P1: Nhập từ khóa (tên/email/SĐT) hoặc chọn bộ lọc Vai trò / Trạng thái
        P1->>P2: Gửi truy vấn lọc danh sách người dùng
        P2->>P3: Truy vấn các tài khoản khớp tiêu chí lọc
        alt Có bản ghi phù hợp
            P3-->>P2: Trả về kết quả lọc
            P2-->>P1: Cập nhật bảng danh sách khớp tiêu chí
        else 4.1 Không có tài khoản nào khớp bộ lọc
            P3-->>P2: Trả về danh sách rỗng
            P2-->>P1: Thông báo không tìm thấy bản ghi phù hợp
        end
    end
```

### 23. UC-02.3.2: Tạo tài khoản người dùng mới

- **File draw.io (BCE):** [SEQ_02_3_2_Tao_Tai_Khoan_Nguoi_Dung_Moi.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_2_Tao_Tai_Khoan_Nguoi_Dung_Moi.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Người dùng *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Tài khoản & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Người dùng
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Tài khoản &<br/>Audit Log
    P0->>P1: Bấm Thêm người dùng, chọn Vai trò & nhập Họ tên, Email, SĐT, Mật khẩu
    P1->>P2: Gửi dữ liệu khởi tạo tài khoản mới
    P2->>P3: Kiểm tra Email không trùng lặp & định dạng mật khẩu hợp lệ
    P3-->>P2: Trả về kết quả kiểm tra Email
    alt Email chưa tồn tại & dữ liệu hợp lệ
        P2->>P3: Tạo Tài khoản mới, khởi tạo hồ sơ theo vai trò & ghi Audit Log
        P3-->>P2: Trả về tài khoản vừa tạo
        P2-->>P1: Thông báo tạo tài khoản thành công & làm mới bảng
    else 4.1 Email đã tồn tại hoặc 4.2 Thiếu trường / mật khẩu không hợp lệ
        P2-->>P1: Từ chối tạo mới & hiển thị thông báo lỗi cụ thể
    end
```

### 24. UC-02.3.3: Cập nhật thông tin tài khoản

- **File draw.io (BCE):** [SEQ_02_3_3_Cap_Nhat_Thong_Tin_Tai_Khoan.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_3_Cap_Nhat_Thong_Tin_Tai_Khoan.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Người dùng *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Tài khoản & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Người dùng
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Tài khoản &<br/>Audit Log
    P0->>P1: Chọn nút Chỉnh sửa tại dòng người dùng, sửa thông tin & bấm Lưu
    P1->>P2: Gửi dữ liệu cập nhật tài khoản
    P2->>P3: Kiểm tra tính hợp lệ dữ liệu & không trùng email tài khoản khác
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Dữ liệu cập nhật hợp lệ
        P2->>P3: Cập nhật thông tin tài khoản & ghi Audit Log đối chiếu trước – sau
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Thông báo cập nhật thành công & làm mới danh sách
    else 4.1 Dữ liệu sai định dạng hoặc trùng email tài khoản khác
        P2-->>P1: Từ chối lưu & hiển thị thông báo lỗi
    end
```

### 25. UC-02.3.4: Khóa tài khoản người dùng & Đồng bộ trạng thái gia sư

- **File draw.io (BCE):** [SEQ_02_3_4_Khoa_Tai_Khoan_Nguoi_Dung.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_4_Khoa_Tai_Khoan_Nguoi_Dung.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Người dùng *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Tài khoản, GS & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Người dùng
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Tài khoản, GS<br/>& Audit Log
    P0->>P1: Bấm Khóa tài khoản, nhập lý do khóa & bấm Xác nhận
    P1->>P2: [«include»] Gửi yêu cầu khóa tài khoản kèm lý do bắt buộc
    P2->>P2: Kiểm tra không tự khóa chính mình & lý do khóa không để trống
    alt Hợp lệ (không phải tài khoản đang thao tác & có lý do khóa)
        P2->>P3: Khóa tài khoản, đồng bộ trạng thái Gia sư bị khóa (nếu là GS), gửi thông báo & ghi Audit Log
        P3-->>P2: Xác nhận khóa tài khoản thành công
        P2-->>P1: Cập nhật trạng thái Đã khóa trên bảng & thông báo hoàn tất
    else 2.1 Cố tự khóa tài khoản chính mình hoặc 4.1 Bỏ trống lý do khóa
        P2-->>P1: Chặn thao tác & hiển thị cảnh báo yêu cầu hợp lệ
    end
```

### 26. UC-02.3.5: Mở khóa tài khoản người dùng

- **File draw.io (BCE):** [SEQ_02_3_5_Mo_Khoa_Tai_Khoan_Nguoi_Dung.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_5_Mo_Khoa_Tai_Khoan_Nguoi_Dung.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Người dùng *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Tài khoản, GS & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Người dùng
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Tài khoản, GS<br/>& Audit Log
    P0->>P1: Bấm nút Mở khóa tại dòng tài khoản đang bị khóa & xác nhận
    P1->>P2: Gửi yêu cầu mở khóa tài khoản
    P2->>P3: Kiểm tra tài khoản hiện đang ở trạng thái Đã khóa
    P3-->>P2: Trả về trạng thái tài khoản
    alt Tài khoản đang bị khóa
        P2->>P3: Chuyển trạng thái sang Hoạt động, đồng bộ trạng thái Gia sư & ghi Audit Log
        P3-->>P2: Xác nhận mở khóa thành công
        P2-->>P1: Thông báo mở khóa thành công & cập nhật bảng
    else 2.1 Tài khoản đã ở trạng thái Hoạt động từ trước
        P2-->>P1: Thông báo tài khoản hiện đã hoạt động
    end
```

### 27. UC-02.4.1: Xem danh sách hồ sơ gia sư chờ duyệt KYC

- **File draw.io (BCE):** [SEQ_02_4_1_Xem_Danh_Sach_Ho_So_Gia_Su_Cho_Duyet_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_1_Xem_Danh_Sach_Ho_So_Gia_Su_Cho_Duyet_KYC.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Duyệt Hồ sơ KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ Gia sư *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Duyệt<br/>Hồ sơ KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ Gia sư
    P0->>P1: Chọn menu Duyệt hồ sơ KYC
    P1->>P2: Yêu cầu danh sách hồ sơ gia sư ưu tiên nhóm Chờ duyệt KYC
    P2->>P3: Truy vấn hồ sơ gia sư theo trạng thái KYC & thời điểm nộp
    alt Có hồ sơ trong hàng đợi
        P3-->>P2: Trả về danh sách gia sư (trình độ, môn, Karma, trạng thái KYC)
        P2-->>P1: Hiển thị bảng danh sách phân loại theo trạng thái KYC
    else 2.1 Không có hồ sơ nào đang chờ duyệt
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị thông báo danh sách trống
    end
```

### 28. UC-02.4.2: Xem chi tiết hồ sơ và minh chứng KYC

- **File draw.io (BCE):** [SEQ_02_4_2_Xem_Chi_Tiet_Ho_So_Va_Minh_Chung_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_2_Xem_Chi_Tiet_Ho_So_Va_Minh_Chung_KYC.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Duyệt Hồ sơ KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS & Ảnh KYC *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Duyệt<br/>Hồ sơ KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS &<br/>Ảnh KYC
    P0->>P1: Chọn một hồ sơ gia sư từ danh sách duyệt KYC
    P1->>P2: Yêu cầu chi tiết 3 phân mục hồ sơ & bộ ảnh minh chứng KYC
    P2->>P3: Truy vấn thông tin cá nhân, môn dạy, lịch rảnh, ảnh CCCD/bằng cấp & ghi chú cũ
    P3-->>P2: Trả về toàn bộ hồ sơ chi tiết kèm checklist 3 mục
    P2-->>P1: Hiển thị hồ sơ 3 phân mục & phóng to ảnh minh chứng
    opt 4.1 Ảnh minh chứng bị lỗi tải / mờ không khả dụng
        P1->>P1: Hiển thị cảnh báo ảnh lỗi để Quản trị viên yêu cầu bổ sung
    end
```

### 29. UC-02.4.3: Phê duyệt hồ sơ KYC

- **File draw.io (BCE):** [SEQ_02_4_3_Phe_Duyet_Ho_So_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_3_Phe_Duyet_Ho_So_KYC.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Duyệt Hồ sơ KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Duyệt<br/>Hồ sơ KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS, TB<br/>& Audit Log
    P0->>P1: Bấm nút Phê duyệt KYC (kèm nhận xét tùy chọn) và xác nhận
    P1->>P2: Gửi quyết định phê duyệt hồ sơ KYC lần đầu
    P2->>P3: [«include»] Kiểm tra đủ 3 mục hồ sơ & minh chứng KYC bắt buộc
    P3-->>P2: Trả về kết quả xác minh đủ 3 phân mục
    alt Đủ cả 3 phân mục & đang ở trạng thái Chờ duyệt
        P2->>P3: Chuyển KYC thành Đã duyệt, kích hoạt Gia sư Hoạt động, gửi thông báo & ghi Audit Log
        P3-->>P2: Xác nhận phê duyệt thành công
        P2-->>P1: Thông báo phê duyệt thành công & cập nhật trạng thái hồ sơ
    else 2.1 Thiếu bất kỳ phân mục / minh chứng KYC bắt buộc nào
        P2-->>P1: Chặn phê duyệt & thông báo rõ phân mục còn thiếu
    end
```

### 30. UC-02.4.4: Yêu cầu bổ sung hồ sơ theo phân mục

- **File draw.io (BCE):** [SEQ_02_4_4_Yeu_Cau_Bo_Sung_Ho_So_Theo_Phan_Muc.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_4_Yeu_Cau_Bo_Sung_Ho_So_Theo_Phan_Muc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Duyệt Hồ sơ KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Duyệt<br/>Hồ sơ KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS, TB<br/>& Audit Log
    P0->>P1: Bấm Yêu cầu bổ sung, chọn phân mục thiếu/sai, nhập ghi chú & xác nhận
    P1->>P2: Gửi yêu cầu bổ sung hồ sơ theo danh sách phân mục
    P2->>P2: Kiểm tra nội dung hướng dẫn bổ sung không bỏ trống
    alt Ghi chú hướng dẫn hợp lệ
        P2->>P3: Chuyển trạng thái KYC sang Cần bổ sung, mở khóa sửa, gửi thông báo GS & ghi Audit Log
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Thông báo đã gửi yêu cầu bổ sung tới gia sư
    else 4.1 Bỏ trống nội dung yêu cầu bổ sung
        P2-->>P1: Báo lỗi & yêu cầu ghi rõ hướng dẫn cần sửa
    end
```

### 31. UC-02.4.5: Từ chối hồ sơ KYC kèm lý do

- **File draw.io (BCE):** [SEQ_02_4_5_Tu_Choi_Ho_So_KYC_Kem_Ly_Do.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_5_Tu_Choi_Ho_So_KYC_Kem_Ly_Do.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Duyệt Hồ sơ KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Duyệt<br/>Hồ sơ KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS, TB<br/>& Audit Log
    P0->>P1: Bấm Từ chối hồ sơ, nhập lý do từ chối chi tiết & bấm Xác nhận
    P1->>P2: Gửi quyết định từ chối hồ sơ KYC kèm lý do
    P2->>P2: Kiểm tra lý do từ chối không để trống
    alt Có lý do từ chối hợp lệ
        P2->>P3: Chuyển KYC thành Bị từ chối, lưu lý do, gửi thông báo cho GS & ghi Audit Log
        P3-->>P2: Xác nhận xử lý thành công
        P2-->>P1: Cập nhật trạng thái Bị từ chối & thông báo hoàn tất
    else 4.1 Không nhập lý do từ chối
        P2-->>P1: Chặn xác nhận & nhắc nhập lý do bắt buộc
    end
```

### 32. UC-02.4.6: Cập nhật trạng thái hoạt động gia sư

- **File draw.io (BCE):** [SEQ_02_4_6_Cap_Nhat_Trang_Thai_Hoat_Dong_Gia_Su.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_6_Cap_Nhat_Trang_Thai_Hoat_Dong_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Duyệt Hồ sơ KYC *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Duyệt<br/>Hồ sơ KYC
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS, TB<br/>& Audit Log
    P0->>P1: Chọn trạng thái hoạt động mới (Hoạt động / Tạm ngưng / Cấm) & xác nhận
    P1->>P2: Gửi yêu cầu cập nhật trạng thái hoạt động gia sư
    P2->>P3: Kiểm tra trạng thái duyệt KYC hiện tại của gia sư
    P3-->>P2: Trả về trạng thái KYC hiện hành
    alt Chuyển trạng thái hợp lệ (kích hoạt chỉ khi đã duyệt KYC)
        P2->>P3: Lưu trạng thái hoạt động mới, gửi thông báo gia sư & ghi Audit Log
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Hiển thị trạng thái mới của gia sư
    else 2.1 Cố kích hoạt Đang hoạt động cho gia sư chưa vượt qua duyệt KYC
        P2-->>P1: Cảnh báo phải hoàn tất phê duyệt KYC trước khi kích hoạt
    end
```

### 33. UC-02.5.1: Xem lịch sử phiên bản cập nhật hồ sơ (Maker-Checker)

- **File draw.io (BCE):** [SEQ_02_5_1_Xem_Lich_Su_Phien_Ban_Cap_Nhat_Ho_So.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_1_Xem_Lich_Su_Phien_Ban_Cap_Nhat_Ho_So.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Maker-Checker Hồ sơ GS *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Yêu cầu Sửa Hồ sơ GS *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Maker-Checker<br/>Hồ sơ GS
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Yêu cầu Sửa<br/>Hồ sơ GS
    P0->>P1: Chọn tab Yêu cầu chỉnh sửa hồ sơ (Maker-Checker)
    P1->>P2: Yêu cầu danh sách các phiên bản chỉnh sửa hồ sơ (ưu tiên Chờ duyệt)
    P2->>P3: Truy vấn lịch sử TutorProfileChangeRequest theo trạng thái & thời gian
    alt Có yêu cầu chỉnh sửa
        P3-->>P2: Trả về danh sách phiên bản (tên GS, số trường đổi, trạng thái)
        P2-->>P1: Hiển thị danh sách yêu cầu chỉnh sửa & lịch sử theo gia sư
    else 2.1 Không có yêu cầu chỉnh sửa nào đang chờ duyệt
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 34. UC-02.5.2: Đối chiếu thay đổi giữa bản cũ và bản mới

- **File draw.io (BCE):** [SEQ_02_5_2_Doi_Chieu_Thay_Doi_Giua_Ban_Cu_Va_Ban_Moi.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_2_Doi_Chieu_Thay_Doi_Giua_Ban_Cu_Va_Ban_Moi.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Maker-Checker Hồ sơ GS *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS & Bản đề xuất *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Maker-Checker<br/>Hồ sơ GS
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS &<br/>Bản đề xuất
    P0->>P1: Mở chi tiết một yêu cầu chỉnh sửa hồ sơ
    P1->>P2: Yêu cầu dữ liệu đối chiếu bản hồ sơ đã duyệt (cũ) & bản đề xuất (mới)
    P2->>P3: Tải song song hồ sơ hiện hành & dữ liệu đề xuất thay đổi
    alt Yêu cầu vẫn đang ở trạng thái hợp lệ
        P3-->>P2: Trả về cặp dữ liệu bản cũ – bản mới (cá nhân, môn, lịch, ảnh)
        P2-->>P1: Hiển thị bảng so sánh làm nổi bật từng trường có thay đổi
    else 2.1 Yêu cầu đã bị gia sư rút lại trước khi mở
        P3-->>P2: Trả về trạng thái đã rút
        P2-->>P1: Thông báo yêu cầu không còn ở trạng thái chờ duyệt
    end
```

### 35. UC-02.5.3: Phê duyệt bản cập nhật hồ sơ (áp dụng đồng bộ)

- **File draw.io (BCE):** [SEQ_02_5_3_Phe_Duyet_Ban_Cap_Nhat_Ho_So.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_3_Phe_Duyet_Ban_Cap_Nhat_Ho_So.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Maker-Checker Hồ sơ GS *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Hồ sơ GS, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Maker-Checker<br/>Hồ sơ GS
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Hồ sơ GS, TB<br/>& Audit Log
    P0->>P1: Bấm Phê duyệt cập nhật (kèm ghi chú tùy chọn) & xác nhận
    P1->>P2: Gửi quyết định phê duyệt yêu cầu chỉnh sửa hồ sơ
    P2->>P3: Kiểm tra yêu cầu vẫn đang ở trạng thái Chờ duyệt
    P3-->>P2: Trả về trạng thái yêu cầu
    alt Đang ở trạng thái Chờ duyệt
        P2->>P3: [«include»] Áp dụng đồng bộ hồ sơ, môn dạy, lịch rảnh & ảnh trong 1 giao dịch
        P2->>P3: Đánh dấu Đã duyệt, gửi thông báo gia sư & ghi Audit Log
        P3-->>P2: Xác nhận đồng bộ hoàn tất
        P2-->>P1: Thông báo phê duyệt thành công & làm mới danh sách
    else 2.1 Yêu cầu đã được xử lý trước đó hoặc gia sư đã rút
        P2-->>P1: Báo xung đột trạng thái & không áp dụng trùng
    end
```

### 36. UC-02.5.4: Từ chối bản cập nhật kèm lý do (giữ bản cũ)

- **File draw.io (BCE):** [SEQ_02_5_4_Tu_Choi_Ban_Cap_Nhat_Kem_Ly_Do.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_4_Tu_Choi_Ban_Cap_Nhat_Kem_Ly_Do.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Maker-Checker Hồ sơ GS *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Yêu cầu Sửa, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Maker-Checker<br/>Hồ sơ GS
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Yêu cầu Sửa,<br/>TB & Audit Log
    P0->>P1: Bấm Từ chối cập nhật, nhập lý do từ chối & xác nhận
    P1->>P2: Gửi quyết định từ chối bản cập nhật kèm lý do
    P2->>P2: Kiểm tra lý do từ chối không để trống
    alt Có lý do từ chối hợp lệ
        P2->>P3: [«include»] Đánh dấu yêu cầu Từ chối, giữ nguyên hồ sơ đã duyệt hiện tại
        P2->>P3: Gửi thông báo lý do tới gia sư & ghi Audit Log
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Thông báo đã từ chối bản cập nhật & giữ nguyên hồ sơ cũ
    else 3.2 Không nhập lý do từ chối
        P2-->>P1: Báo lỗi yêu cầu điền lý do từ chối bắt buộc
    end
```

---

# PHẦN 3: PHÂN HỆ 03 — QUẢN LÝ TUYỂN CHỌN, GHÉP LỚP VÀ DẠY THỬ (28 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/_Tong_Hop_03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu.drawio)

### 37. UC-03.1.1: Tạo yêu cầu tìm gia sư (chống trùng môn & lịch con)

- **File draw.io (BCE):** [SEQ_03_1_1_Tao_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_1_Tao_Yeu_Cau_Tim_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đăng tìm Gia sư *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Lớp học & TB *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đăng tìm<br/>Gia sư
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu,<br/>Lớp học & TB
    P0->>P1: Chọn hồ sơ con, nhập Môn, Khối, Lịch, Học phí/buổi, Hình thức & Yêu cầu GS
    alt Gửi duyệt ngay
        P0->>P1: Bấm Gửi yêu cầu tìm gia sư
        P1->>P2: Gửi dữ liệu yêu cầu mới kèm tự tính mức cọc 40%
        P2->>P3: [«include»] Kiểm tra trùng môn đang học & trùng khung giờ của con
        P3-->>P2: Trả về kết quả kiểm tra xung đột môn & lịch
        alt Không trùng môn & không trùng khung giờ
            P2->>P3: Lưu Yêu cầu trạng thái Chờ duyệt & gửi thông báo tới Quản trị viên
            P3-->>P2: Trả về yêu cầu vừa tạo
            P2-->>P1: Thông báo gửi thành công & chuyển sang danh sách theo dõi
        else 4.1 Trùng môn đang học / trùng lịch con hoặc 1.1 Chưa có hồ sơ con
            P2-->>P1: Chặn gửi yêu cầu & thông báo chi tiết xung đột
        end
    else 3.1 [«extend» Lưu bản nháp yêu cầu]
        P0->>P1: Bấm Lưu bản nháp
        P1->>P2: Gửi lưu yêu cầu ở trạng thái Bản nháp (chưa gửi Admin)
        P2->>P3: Lưu bản ghi Yêu cầu trạng thái Bản nháp
        P3-->>P2: Xác nhận lưu nháp
        P2-->>P1: Thông báo đã lưu bản nháp để chỉnh sửa tiếp sau
    end
```

### 38. UC-03.1.2: Chỉnh sửa và gửi duyệt bản nháp yêu cầu

- **File draw.io (BCE):** [SEQ_03_1_2_Chinh_Sua_Va_Gui_Duyet_Ban_Nhap.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_2_Chinh_Sua_Va_Gui_Duyet_Ban_Nhap.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Yêu cầu Tìm gia sư *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Lớp học & TB *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Yêu cầu<br/>Tìm gia sư
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu,<br/>Lớp học & TB
    P0->>P1: Mở yêu cầu ở trạng thái Bản nháp, chỉnh sửa & bấm Lưu và gửi duyệt
    P1->>P2: Gửi cập nhật bản nháp kèm yêu cầu chuyển Chờ duyệt
    P2->>P3: Kiểm tra đang là Bản nháp & [«include»] Kiểm tra trùng môn / trùng lịch con
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Đúng Bản nháp & không trùng môn / khung giờ của con
        P2->>P3: Cập nhật nội dung, chuyển sang Chờ duyệt & thông báo cho Admin
        P3-->>P2: Xác nhận chuyển Chờ duyệt
        P2-->>P1: Thông báo gửi duyệt thành công
    else 1.1 Không còn là Bản nháp hoặc 4.1 Trùng lịch / môn của con
        P2-->>P1: Chặn gửi duyệt & thông báo nguyên nhân lỗi
    end
```

### 39. UC-03.1.3: Theo dõi tiến trình yêu cầu tìm gia sư

- **File draw.io (BCE):** [SEQ_03_1_3_Theo_Doi_Tien_Trinh_Yeu_Cau.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_3_Theo_Doi_Tien_Trinh_Yeu_Cau.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Yêu cầu Tìm gia sư *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu & Dạy thử *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Yêu cầu<br/>Tìm gia sư
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu &<br/>Dạy thử
    P0->>P1: Mở mục Yêu cầu tìm gia sư
    P1->>P2: Yêu cầu danh sách yêu cầu của gia đình (có thể lọc theo trạng thái)
    P2->>P3: Truy vấn danh sách yêu cầu, gia sư đề xuất & tiến trình dạy thử
    alt Có yêu cầu tìm gia sư
        P3-->>P2: Trả về danh sách yêu cầu (ẩn SĐT gia sư trước khi xác nhận cọc)
        P2-->>P1: Hiển thị thanh tiến trình & nút thao tác theo từng giai đoạn
    else 2.2 Gia đình chưa có yêu cầu nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống cùng nút Đăng tìm gia sư
    end
```

### 40. UC-03.1.4: Hủy yêu cầu tìm gia sư & Tự động lập phiếu hoàn cọc

- **File draw.io (BCE):** [SEQ_03_1_4_Huy_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_4_Huy_Yeu_Cau_Tim_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Yêu cầu Tìm gia sư *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Hoàn cọc & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Yêu cầu<br/>Tìm gia sư
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Hoàn<br/>cọc & Thông báo
    P0->>P1: Bấm Hủy yêu cầu, nhập lý do hủy và bấm Xác nhận
    P1->>P2: Gửi yêu cầu hủy yêu cầu tìm gia sư
    P2->>P3: Kiểm tra trạng thái yêu cầu (chưa mở lớp) & kiểm tra trạng thái cọc
    P3-->>P2: Trả về trạng thái yêu cầu & cờ đã nộp cọc
    alt Yêu cầu được phép hủy (chưa mở lớp chính thức)
        P2->>P3: Chuyển yêu cầu sang Đã hủy, gỡ khỏi bảng tin tuyển
        opt 3.1 [«extend» Tự động lập phiếu hoàn cọc nếu đã cọc]
            P2->>P3: Tự động tạo Phiếu hoàn cọc 100% trạng thái Chờ chuyển khoản cho GS
        end
        P2->>P3: Gửi thông báo hủy yêu cầu (và hoàn cọc nếu có) cho Admin & Gia sư
        P3-->>P2: Xác nhận hủy hoàn tất
        P2-->>P1: Cập nhật trạng thái Đã hủy & thông báo thành công
    else 2.1 Yêu cầu đã mở thành lớp chính thức
        P2-->>P1: Chặn hủy yêu cầu & hướng dẫn dùng chức năng Yêu cầu hủy lớp
    end
```

### 41. UC-03.1.5: Phản hồi hồ sơ gia sư đề xuất (Đồng ý / Từ chối)

- **File draw.io (BCE):** [SEQ_03_1_5_Phan_Hoi_Ho_So_Gia_Su_De_Xuat.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_5_Phan_Hoi_Ho_So_Gia_Su_De_Xuat.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Yêu cầu Tìm gia sư *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Yêu cầu<br/>Tìm gia sư
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu &<br/>Thông báo
    P0->>P1: Xem hồ sơ năng lực gia sư do Admin đề xuất (ẩn SĐT cá nhân)
    alt Đồng ý chọn gia sư đề xuất
        P0->>P1: Bấm Đồng ý chọn gia sư này và xác nhận
        P1->>P2: Gửi xác nhận chấp thuận gia sư đề xuất
        P2->>P3: Chuyển trạng thái yêu cầu sang Chờ gia sư nộp cọc 40% & thông báo GS
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Thông báo đã duyệt gia sư, chờ gia sư nộp cọc cam kết
    else 3.1 [«extend» Từ chối gia sư đề xuất kèm lý do]
        P0->>P1: Bấm Từ chối gia sư và nhập lý do
        P1->>P2: Gửi quyết định từ chối gia sư kèm lý do
        alt Có lý do từ chối hợp lệ
            P2->>P3: Lưu lý do, gỡ gia sư đề xuất & thông báo Admin ghép gia sư khác
            P3-->>P2: Xác nhận từ chối thành công
            P2-->>P1: Cập nhật trạng thái chờ Admin ghép lại gia sư khác
        else 3.2 Bỏ trống lý do từ chối
            P2-->>P1: Yêu cầu nhập rõ lý do từ chối làm căn cứ ghép lại
        end
    end
```

### 42. UC-03.1.6: Thỏa thuận lịch dạy thử (Phụ huynh)

- **File draw.io (BCE):** [SEQ_03_1_6_Thoa_Thuan_Lich_Day_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_6_Thoa_Thuan_Lich_Day_Thu.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Yêu cầu & Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Dạy thử & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Yêu cầu<br/>& Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Dạy thử &<br/>Thông báo
    alt Phụ huynh đề xuất khung giờ dạy thử mới
        P0->>P1: Chọn ngày, khung giờ dạy thử, ghi chú địa điểm/link & bấm Gửi
        P1->>P2: Gửi đề xuất lịch dạy thử
        P2->>P3: Kiểm tra thời gian ở tương lai & không trùng lịch học khác của con
        P3-->>P2: Trả về kết quả kiểm tra lịch
        alt Khung giờ hợp lệ & không trùng lịch
            P2->>P3: Lưu đề xuất lịch dạy thử & gửi thông báo cho Gia sư xác nhận
            P3-->>P2: Xác nhận lưu đề xuất
            P2-->>P1: Hiển thị trạng thái Chờ gia sư xác nhận lịch dạy thử
        else 2.1 Thời gian trong quá khứ hoặc trùng khung giờ học của con
            P2-->>P1: Báo lỗi lịch không hợp lệ & yêu cầu chọn khung giờ khác
        end
    else 3.1 [«extend» Đồng ý lịch dạy thử gia sư đề xuất đổi]
        P0->>P1: Xem khung giờ gia sư đề nghị đổi & bấm Đồng ý lịch đề xuất
        P1->>P2: Gửi xác nhận chốt lịch dạy thử theo đề xuất của gia sư
        P2->>P3: Chốt chính thức lịch dạy thử & thông báo tới Gia sư
        P3-->>P2: Xác nhận chốt lịch thành công
        P2-->>P1: Hiển thị lịch dạy thử đã chốt chính thức
    end
```

### 43. UC-03.1.7: Đánh giá buổi dạy thử & Đề xuất lịch chính thức

- **File draw.io (BCE):** [SEQ_03_1_7_Danh_Gia_Buoi_Day_Thu_Va_De_Xuat_Lich_Chinh_Thuc.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_7_Danh_Gia_Buoi_Day_Thu_Va_De_Xuat_Lich_Chinh_Thuc.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Yêu cầu & Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Dạy thử, Lớp & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Yêu cầu<br/>& Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Dạy thử, Lớp<br/>& Thông báo
    P0->>P1: Xem nhận xét buổi dạy thử của gia sư và chọn kết quả đánh giá
    alt ĐẠT — Đồng ý mở lớp chính thức
        P0->>P1: Thiết lập thời khóa biểu cố định (thứ, khung giờ, số buổi/tuần) & bấm Gửi
        P1->>P2: Gửi kết quả ĐẠT kèm đề xuất lịch cố định hàng tuần
        P2->>P3: Kiểm tra khung lịch đề xuất không trùng các lớp khác của con
        P3-->>P2: Trả về kết quả kiểm tra trùng lịch
        alt Lịch cố định hợp lệ & không trùng
            P2->>P3: Lưu đề xuất lịch chính thức & gửi thông báo cho Gia sư chốt lớp 2 chiều
            P3-->>P2: Xác nhận lưu thành công
            P2-->>P1: Hiển thị trạng thái Chờ gia sư xác nhận mở lớp chính thức
        else 4.1 Chưa chọn khung giờ hoặc khung giờ trùng lịch con
            P2-->>P1: Báo lỗi xung đột lịch & yêu cầu điều chỉnh lại
        end
    else 1.1 KHÔNG ĐẠT — Yêu cầu Quản trị viên phân xử
        P0->>P1: Chọn KHÔNG ĐẠT, nhập lý do chi tiết & bấm Gửi
        P1->>P2: Gửi phản hồi dạy thử KHÔNG ĐẠT kèm lý do
        alt Có lý do cụ thể
            P2->>P3: Tạm giữ cọc, chuyển hàng đợi Admin phân xử dạy thử & thông báo Admin
            P3-->>P2: Xác nhận chuyển phân xử
            P2-->>P1: Thông báo đã gửi kết quả chờ Quản trị viên phân xử
        else 1.2 Bỏ trống lý do khi chọn KHÔNG ĐẠT
            P2-->>P1: Yêu cầu nhập rõ lý do làm căn cứ phân xử công bằng
        end
    end
```

### 44. UC-03.2.1: Xem bảng tin lớp tuyển công khai

- **File draw.io (BCE):** [SEQ_03_2_1_Xem_Bang_Tin_Lop_Tuyen_Cong_Khai.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_1_Xem_Bang_Tin_Lop_Tuyen_Cong_Khai.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Danh sách Lớp tuyển *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu Tuyển GS *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Danh sách<br/>Lớp tuyển
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu<br/>Tuyển GS
    P0->>P1: Mở mục Danh sách lớp tuyển (có thể lọc môn, khu vực, hình thức)
    P1->>P2: Yêu cầu danh sách các lớp ở trạng thái Đang tuyển công khai
    P2->>P3: Truy vấn yêu cầu Đang tuyển kèm học phí & mức cọc 40% dự kiến
    alt Có lớp đang mở tuyển
        P3-->>P2: Trả về danh sách lớp tuyển (ẩn thông tin liên hệ phụ huynh)
        P2-->>P1: Hiển thị thẻ lớp tuyển & nút Ứng tuyển ngay
    else 2.1 Không có lớp tuyển nào phù hợp / đang mở
        P3-->>P2: Trả về danh sách rỗng
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 45. UC-03.2.2: Nộp đơn ứng tuyển lớp dạy (kiểm tra KYC, Karma & Lịch)

- **File draw.io (BCE):** [SEQ_03_2_2_Nop_Don_Ung_Tuyen_Lop_Day.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_2_Nop_Don_Ung_Tuyen_Lop_Day.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Danh sách Lớp tuyển *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Gia sư, Lớp, Ứng tuyển & TB *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Danh sách<br/>Lớp tuyển
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Gia sư, Lớp,<br/>Ứng tuyển & TB
    P0->>P1: Bấm Ứng tuyển ngay, nhập lời nhắn ứng tuyển & bấm Xác nhận
    P1->>P2: Gửi đơn ứng tuyển lớp dạy
    P2->>P3: [«include»] Kiểm tra KYC đã duyệt, trạng thái Hoạt động, Karma ≥ 40, chưa ứng tuyển & không trùng lịch
    P3-->>P2: Trả về kết quả kiểm tra đầy đủ các điều kiện cứng
    alt Thỏa mãn tất cả điều kiện (KYC + Hoạt động + Karma ≥ 40 + Không trùng lịch)
        P2->>P3: Tạo bản ghi Đơn ứng tuyển mới & gửi thông báo tới Quản trị viên
        P3-->>P2: Xác nhận nộp đơn thành công
        P2-->>P1: Thông báo ứng tuyển thành công & đổi nút sang Đã ứng tuyển
    else 2.1 Chưa duyệt KYC / bị khóa hoặc 2.2 Karma < 40 hoặc 2.3 Trùng lịch / đã ứng tuyển
        P2-->>P1: Từ chối ứng tuyển & hiển thị rõ lý do vi phạm điều kiện
    end
```

### 46. UC-03.2.3: Theo dõi danh sách đơn đã ứng tuyển

- **File draw.io (BCE):** [SEQ_03_2_3_Theo_Doi_Danh_Sach_Don_Da_Ung_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_3_Theo_Doi_Danh_Sach_Don_Da_Ung_Tuyen.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Đơn đã Ứng tuyển *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Đơn Ứng tuyển *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Đơn đã<br/>Ứng tuyển
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Đơn Ứng tuyển
    P0->>P1: Mở mục Đơn đã ứng tuyển
    P1->>P2: Yêu cầu lịch sử đơn ứng tuyển của tài khoản Gia sư
    P2->>P3: Truy vấn các đơn ứng tuyển sắp xếp theo ngày nộp mới nhất
    alt Có đơn ứng tuyển
        P3-->>P2: Trả về danh sách đơn (mã lớp, môn, học phí, kết quả xét chọn)
        P2-->>P1: Hiển thị danh sách & nút đi nhanh tới Lớp được chọn nếu trúng tuyển
    else 2.1 Chưa có đơn ứng tuyển nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống & gợi ý mở Danh sách lớp tuyển
    end
```

### 47. UC-03.2.4: Xem lớp được chọn, quét VietQR nộp cọc 40% & tải biên lai

- **File draw.io (BCE):** [SEQ_03_2_4_Xem_Lop_Duoc_Chon_Va_Nop_Coc_Cam_Ket.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_4_Xem_Lop_Duoc_Chon_Va_Nop_Coc_Cam_Ket.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp được chọn & Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Cấu hình & KarmaLog *(DB (Entity))* → VietQR *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp được chọn<br/>& Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Cấu<br/>hình & KarmaLog
    participant P4 as «external» VietQR
    P0->>P1: Mở chi tiết lớp đang ở trạng thái Chờ nộp cọc cam kết
    P1->>P2: Lấy thông tin mức cọc 40% & cấu hình tài khoản ngân hàng trung tâm
    P2->>P3: Truy vấn thông tin yêu cầu & tài khoản ngân hàng nhận cọc
    P3-->>P2: Trả về số tiền cọc 40%, nội dung CK & thông tin ngân hàng trung tâm
    alt Đã cấu hình ngân hàng nhận cọc
        P2->>P4: [«include»] Sinh liên kết ảnh mã VietQR theo STK, số tiền & nội dung
        P4-->>P2: Trả về mã QR chuyển khoản VietQR
        P2-->>P1: Hiển thị mã VietQR, số tiền cọc 40% & ô tải ảnh biên lai
        alt Gia sư chuyển khoản & nộp biên lai cọc
            P0->>P1: Quét VietQR chuyển khoản, tải ảnh biên lai & bấm Xác nhận đã nộp cọc
            P1->>P2: Gửi ảnh biên lai nộp cọc lên hệ thống
            alt Có ảnh biên lai định dạng hợp lệ
                P2->>P3: Lưu ảnh biên lai, chuyển trạng thái Chờ Admin đối soát & thông báo Admin
                P3-->>P2: Xác nhận lưu biên lai thành công
                P2-->>P1: Hiển thị trạng thái Chờ Quản trị viên xác nhận tiền cọc
            else 5.1 Chưa tải ảnh biên lai hoặc ảnh lỗi định dạng
                P2-->>P1: Báo lỗi yêu cầu đính kèm ảnh biên lai chuyển khoản
            end
        else 3.1 [«extend» Từ chối phân công lớp]
            P0->>P1: Bấm Từ chối nhận lớp và nhập lý do
            P1->>P2: Gửi yêu cầu từ chối phân công lớp
            P2->>P3: Giải phóng lớp cho Admin ghép lại, nếu PH đã duyệt chọn thì trừ -10 Karma
            P3-->>P2: Xác nhận giải phóng lớp & ghi nhận KarmaLog (nếu bị trừ)
            P2-->>P1: Thông báo đã từ chối nhận lớp
        end
    else 2.1 Quản trị viên chưa cấu hình tài khoản ngân hàng nhận cọc
        P2-->>P1: Hiển thị cảnh báo liên hệ trung tâm để hỗ trợ chuyển khoản
    end
```

### 48. UC-03.2.5: Phản hồi lịch dạy thử (Gia sư)

- **File draw.io (BCE):** [SEQ_03_2_5_Phan_Hoi_Lich_Day_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_5_Phan_Hoi_Lich_Day_Thu.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp được chọn & Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Dạy thử, Lớp & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp được chọn<br/>& Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Dạy thử, Lớp<br/>& Thông báo
    P0->>P1: Xem SĐT/địa chỉ phụ huynh đã mở khóa & khung giờ dạy thử đề xuất
    alt Đồng ý lịch dạy thử Phụ huynh đề xuất
        P0->>P1: Bấm Đồng ý lịch dạy thử
        P1->>P2: Gửi xác nhận đồng ý lịch dạy thử
        P2->>P3: Chốt chính thức lịch dạy thử & gửi thông báo tới Phụ huynh
        P3-->>P2: Xác nhận chốt lịch thành công
        P2-->>P1: Hiển thị lịch dạy thử đã chốt chính thức
    else 3.1 Gia sư bận và đề xuất đổi giờ dạy thử khác
        P0->>P1: Bấm Đề xuất đổi giờ, chọn khung giờ thay thế & bấm Gửi
        P1->>P2: Gửi khung giờ dạy thử đề xuất đổi
        P2->>P3: Kiểm tra giờ ở tương lai & không trùng lịch dạy lớp khác của gia sư
        P3-->>P2: Trả về kết quả kiểm tra lịch
        alt Khung giờ hợp lệ & không trùng lịch
            P2->>P3: Lưu đề xuất đổi giờ & gửi thông báo cho Phụ huynh đồng ý
            P3-->>P2: Xác nhận gửi đề xuất đổi giờ
            P2-->>P1: Hiển thị trạng thái Chờ phụ huynh đồng ý giờ mới
        else 3.2 Giờ đề xuất trong quá khứ hoặc trùng lớp khác
            P2-->>P1: Báo lỗi xung đột & yêu cầu chọn khung giờ khác
        end
    end
```

### 49. UC-03.2.6: Xác nhận hoàn thành và nhận xét buổi thử

- **File draw.io (BCE):** [SEQ_03_2_6_Xac_Nhan_Hoan_Thanh_Va_Nhan_Xet_Buoi_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_6_Xac_Nhan_Hoan_Thanh_Va_Nhan_Xet_Buoi_Thu.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp được chọn & Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Dạy thử & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp được chọn<br/>& Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Dạy thử &<br/>Thông báo
    P0->>P1: Mở buổi dạy thử, nhập nhận xét học lực, kế hoạch học & bấm Xác nhận hoàn thành
    P1->>P2: Gửi xác nhận hoàn thành buổi dạy thử kèm nhận xét
    P2->>P3: Kiểm tra buổi dạy thử đã chốt lịch, đã đến giờ & chưa xác nhận trước đó
    P3-->>P2: Trả về trạng thái hợp lệ
    alt Buổi thử hợp lệ để xác nhận hoàn thành
        P2->>P3: Lưu nhận xét, chuyển trạng thái Chờ phụ huynh đánh giá & gửi thông báo PH
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Thông báo hoàn thành buổi thử & chờ Phụ huynh đánh giá
    else 3.1 Chưa tới giờ dạy thử hoặc đã xác nhận trước đó
        P2-->>P1: Báo lỗi trạng thái không hợp lệ
    end
```

### 50. UC-03.2.7: Xác nhận hoặc từ chối mở lớp chính thức (chốt 2 chiều)

- **File draw.io (BCE):** [SEQ_03_2_7_Xac_Nhan_Hoac_Tu_Choi_Mo_Lop_Chinh_Thuc.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_7_Xac_Nhan_Hoac_Tu_Choi_Mo_Lop_Chinh_Thuc.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp được chọn & Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Lớp, KarmaLog, Hoàn cọc & TB *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp được chọn<br/>& Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Lớp, KarmaLog,<br/>Hoàn cọc & TB
    P0->>P1: Xem lịch học cố định & số buổi/tuần Phụ huynh đề xuất
    alt Xác nhận mở lớp chính thức
        P0->>P1: Bấm Xác nhận mở lớp chính thức
        P1->>P2: Gửi xác nhận chốt lớp 2 chiều
        P2->>P3: Kiểm tra khung giờ cố định không trùng lớp dạy khác của gia sư
        P3-->>P2: Trả về kết quả kiểm tra trùng lịch
        alt Không trùng lịch dạy
            P2->>P3: Tạo Lớp học chính thức (ACTIVE), lưu TKB cố định & cộng +5 điểm Karma
            opt 4.1 [«extend» Tự động lập phiếu hoàn cọc chênh lệch giảm buổi]
                P2->>P3: Nếu số buổi/tuần chốt giảm so với ban đầu: tự động tạo Phiếu hoàn cọc chênh lệch
            end
            P2->>P3: Gửi thông báo khai giảng lớp tới Phụ huynh & Quản trị viên
            P3-->>P2: Trả về thông tin lớp chính thức vừa tạo
            P2-->>P1: Thông báo mở lớp thành công (+5 Karma) & chuyển sang Quản lý lớp dạy
        else 4.2 Khung lịch cố định trùng với lớp khác gia sư đang dạy
            P2-->>P1: Báo lỗi xung đột lịch để hai bên điều chỉnh trước khi chốt
        end
    else 3.1 Gia sư từ chối mở lớp theo lịch đề xuất
        P0->>P1: Bấm Từ chối mở lớp và nhập lý do
        P1->>P2: Gửi từ chối mở lớp kèm lý do
        P2->>P3: Chuyển trạng thái chờ Quản trị viên hỗ trợ điều phối / phân xử
        P3-->>P2: Xác nhận ghi nhận
        P2-->>P1: Thông báo đã gửi phản hồi tới Quản trị viên
    end
```

### 51. UC-03.3.1: Xem danh sách yêu cầu tìm gia sư & Lọc ưu tiên

- **File draw.io (BCE):** [SEQ_03_3_1_Xem_Danh_Sach_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_1_Xem_Danh_Sach_Yeu_Cau_Tim_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu & Ứng tuyển *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu &<br/>Ứng tuyển
    P0->>P1: Mở mục Điều phối ghép lớp
    P1->>P2: Yêu cầu danh sách yêu cầu tìm gia sư kèm số ứng viên & cảnh báo SLA
    P2->>P3: Truy vấn danh sách yêu cầu & thống kê thẻ đếm theo trạng thái ưu tiên
    P3-->>P2: Trả về danh sách yêu cầu & số lượng từng nhóm ưu tiên
    P2-->>P1: Hiển thị danh sách điều phối & bộ thẻ lọc nhanh
    opt 3.1 [«extend» Tìm kiếm và lọc theo trạng thái ưu tiên]
        P0->>P1: Nhập từ khóa hoặc chọn lọc Chờ duyệt / Đang tuyển / Chờ cọc / Phân xử
        P1->>P2: Gửi truy vấn lọc danh sách yêu cầu
        P2->>P3: Truy vấn các bản ghi khớp bộ lọc
        alt Có yêu cầu khớp
            P3-->>P2: Trả về kết quả lọc
            P2-->>P1: Cập nhật bảng điều phối
        else 2.1 Không có yêu cầu nào khớp bộ lọc
            P3-->>P2: Trả về rỗng
            P2-->>P1: Hiển thị trạng thái trống
        end
    end
```

### 52. UC-03.3.2: Xem chi tiết yêu cầu tìm gia sư

- **File draw.io (BCE):** [SEQ_03_3_2_Xem_Chi_Tiet_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_2_Xem_Chi_Tiet_Yeu_Cau_Tim_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Ứng tuyển & Cọc *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu,<br/>Ứng tuyển & Cọc
    P0->>P1: Bấm chọn một yêu cầu trong danh sách Điều phối ghép lớp
    P1->>P2: Yêu cầu hồ sơ chi tiết yêu cầu tìm gia sư
    P2->>P3: Truy vấn thông tin con, phụ huynh, ứng viên, biên lai cọc & lịch sử ghép
    P3-->>P2: Trả về đầy đủ hồ sơ yêu cầu & mức cọc 40% tự tính
    alt Yêu cầu đang mở / xử lý
        P2-->>P1: Hiển thị chi tiết yêu cầu & các công cụ điều phối phù hợp trạng thái
    else 2.1 Yêu cầu đã bị phụ huynh hủy trước khi mở
        P2-->>P1: Hiển thị trạng thái Đã hủy ở chế độ chỉ đọc
    end
```

### 53. UC-03.3.3: Duyệt đăng yêu cầu lên bảng tin tuyển

- **File draw.io (BCE):** [SEQ_03_3_3_Duyet_Dang_Yeu_Cau_Len_Bang_Tin_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_3_Duyet_Dang_Yeu_Cau_Len_Bang_Tin_Tuyen.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, TB<br/>& Audit Log
    P0->>P1: Kiểm tra thông tin yêu cầu & bấm Duyệt đăng tin tuyển
    P1->>P2: Gửi yêu cầu công khai tin lên bảng tin Cổng Gia sư
    P2->>P3: Kiểm tra yêu cầu đang ở trạng thái hợp lệ để công khai
    P3-->>P2: Trả về trạng thái yêu cầu
    alt Trạng thái hợp lệ (Chờ duyệt / Đã gỡ tin)
        P2->>P3: Chuyển sang Đang tuyển công khai, thông báo Phụ huynh & ghi Audit Log
        P3-->>P2: Xác nhận công khai thành công
        P2-->>P1: Thông báo tin đã hiển thị trên bảng tin tuyển gia sư
    else 2.1 Yêu cầu đã bị phụ huynh hủy trước khi duyệt
        P2-->>P1: Từ chối đăng tuyển & thông báo trạng thái đã thay đổi
    end
```

### 54. UC-03.3.4: Gỡ yêu cầu khỏi bảng tin tuyển

- **File draw.io (BCE):** [SEQ_03_3_4_Go_Yeu_Cau_Khoi_Bang_Tin_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_4_Go_Yeu_Cau_Khoi_Bang_Tin_Tuyen.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu &<br/>Audit Log
    P0->>P1: Bấm Gỡ khỏi bảng tin và xác nhận
    P1->>P2: Gửi yêu cầu tạm ẩn tin khỏi bảng tin công khai
    P2->>P3: Kiểm tra yêu cầu đang ở trạng thái Đang tuyển công khai
    P3-->>P2: Trả về trạng thái hiện tại
    alt Đang hiển thị công khai trên bảng tin
        P2->>P3: Ẩn khỏi bảng tin tuyển (giữ nguyên đơn ứng tuyển cũ) & ghi Audit Log
        P3-->>P2: Xác nhận gỡ tin thành công
        P2-->>P1: Thông báo đã gỡ khỏi bảng tin tuyển
    else 2.1 Yêu cầu đã sang giai đoạn ghép lớp / dạy thử
        P2-->>P1: Báo không áp dụng thao tác gỡ bảng tin ở giai đoạn này
    end
```

### 55. UC-03.3.5: Từ chối yêu cầu tìm gia sư kèm lý do & Hoàn cọc

- **File draw.io (BCE):** [SEQ_03_3_5_Tu_Choi_Yeu_Cau_Tim_Gia_Su_Kem_Ly_Do.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_5_Tu_Choi_Yeu_Cau_Tim_Gia_Su_Kem_Ly_Do.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Hoàn cọc & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Hoàn<br/>cọc & Audit Log
    P0->>P1: Bấm Từ chối yêu cầu, nhập lý do từ chối & bấm Xác nhận
    P1->>P2: Gửi quyết định từ chối đóng yêu cầu kèm lý do
    P2->>P2: Kiểm tra lý do từ chối không bỏ trống
    alt Có lý do từ chối hợp lệ
        P2->>P3: Chuyển yêu cầu sang Bị từ chối, gỡ khỏi bảng tin & kiểm tra đã cọc
        opt 4.1 [«extend» Tự động lập phiếu hoàn cọc nếu đã cọc]
            P2->>P3: Tự động tạo Phiếu hoàn cọc 100% Chờ chuyển khoản cho gia sư
        end
        P2->>P3: Gửi thông báo tới Phụ huynh / Gia sư & ghi Audit Log
        P3-->>P2: Xác nhận xử lý thành công
        P2-->>P1: Thông báo đã từ chối yêu cầu (và tạo phiếu hoàn cọc nếu có)
    else 3.1 Bỏ trống lý do từ chối
        P2-->>P1: Báo lỗi yêu cầu nhập rõ lý do từ chối
    end
```

### 56. UC-03.4.1: Xem danh sách gia sư đã ứng tuyển

- **File draw.io (BCE):** [SEQ_03_4_1_Xem_Danh_Sach_Gia_Su_Da_Ung_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_1_Xem_Danh_Sach_Gia_Su_Da_Ung_Tuyen.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Ứng tuyển, Gia sư & Lớp *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Ứng tuyển,<br/>Gia sư & Lớp
    P0->>P1: Mở tab Ứng viên đã nộp đơn trong chi tiết yêu cầu
    P1->>P2: Yêu cầu danh sách gia sư ứng tuyển kèm kiểm tra lịch & Karma
    P2->>P3: Truy vấn danh sách ứng viên, lời nhắn, đánh giá, Karma & lịch dạy hiện tại
    alt Có ứng viên đã nộp đơn
        P3-->>P2: Trả về danh sách ứng viên kèm cờ cảnh báo trùng lịch / Karma thấp
        P2-->>P1: Hiển thị danh sách ứng viên so sánh trực quan
    else 2.1 Chưa có gia sư nào ứng tuyển
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Gợi ý chuyển sang chạy Smart Matching trên toàn kho gia sư
    end
```

### 57. UC-03.4.2: Chấm điểm gợi ý Smart Matching 5 tiêu chí (thang 100)

- **File draw.io (BCE):** [SEQ_03_4_2_Cham_Diem_Goi_Y_Smart_Matching_5_Tieu_Chi.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_2_Cham_Diem_Goi_Y_Smart_Matching_5_Tieu_Chi.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Smart Matching *(Controller)* → DB Gia sư, Môn, Lịch & Karma *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Smart Matching
    participant P3 as DB Gia sư, Môn,<br/>Lịch & Karma
    P0->>P1: Bấm nút Gợi ý Smart Matching trên chi tiết yêu cầu
    P1->>P2: Kích hoạt thuật toán chấm điểm phù hợp đa tiêu chí
    P2->>P3: Tải yêu cầu & toàn bộ gia sư đã duyệt KYC đang hoạt động kèm lịch dạy, đánh giá, tỉ lệ đậu thử
    P3-->>P2: Trả về tập dữ liệu gia sư ứng viên
    P2->>P2: Chấm thang 100đ: Môn/Khối(30) + Lịch(25) + Khu vực(15) + Cá nhân(15) + Uy tín/Karma(15)
    P2->>P2: Xếp hạng ưu tiên: Đã ứng tuyển → Không trùng lịch → Karma ≥ 40 → Tổng điểm giảm dần
    alt Có danh sách gia sư phù hợp
        P2-->>P1: Hiển thị bảng xếp hạng kèm phân rã 5 tiêu chí & cảnh báo rủi ro
    else 2.1 Không có gia sư phù hợp môn / khu vực
        P2-->>P1: Thông báo gợi ý mở rộng tiêu chí hoặc tiếp tục đăng tuyển
    end
```

### 58. UC-03.4.3: Đề xuất gán gia sư cho yêu cầu

- **File draw.io (BCE):** [SEQ_03_4_3_De_Xuat_Gan_Gia_Su_Cho_Yeu_Cau.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_3_De_Xuat_Gan_Gia_Su_Cho_Yeu_Cau.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, GS, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, GS,<br/>TB & Audit Log
    P0->>P1: Chọn gia sư từ danh sách gợi ý, nhập ghi chú giới thiệu & bấm Đề xuất
    P1->>P2: Gửi yêu cầu đề xuất gán gia sư cho yêu cầu
    P2->>P3: [«include»] Kiểm tra KYC đã duyệt, Karma ≥ 40, không trùng lịch & yêu cầu chưa có cọc khác
    P3-->>P2: Trả về kết quả xác minh đủ điều kiện ghép
    alt Gia sư & Yêu cầu đều thỏa mãn điều kiện
        P2->>P3: Gán gia sư đề xuất, tính cọc 40%, chuyển Chờ PH duyệt, thông báo PH & ghi Audit Log
        P3-->>P2: Xác nhận đề xuất thành công
        P2-->>P1: Thông báo đã gửi hồ sơ gia sư đề xuất tới Phụ huynh
    else 2.1 Chưa KYC / 2.2 Karma < 40 / 2.3 Trùng lịch / 2.4 Đang có gia sư khác đã nộp cọc
        P2-->>P1: Chặn gán đề xuất & hiển thị rõ nguyên nhân vi phạm
    end
```

### 59. UC-03.4.4: Ghép lại gia sư khác (Rematch) & Hoàn cọc 100%

- **File draw.io (BCE):** [SEQ_03_4_4_Ghep_Lai_Gia_Su_Khac_Rematch.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_4_Ghep_Lai_Gia_Su_Khac_Rematch.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Điều phối Ghép lớp *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Hoàn cọc & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Điều phối<br/>Ghép lớp
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Hoàn<br/>cọc & Audit Log
    P0->>P1: Bấm Ghép lại gia sư khác (Rematch), nhập lý do & xác nhận
    P1->>P2: Gửi yêu cầu Rematch kèm lý do
    P2->>P3: Kiểm tra lý do không rỗng, chưa mở lớp chính thức & trạng thái cọc gia sư cũ
    P3-->>P2: Trả về trạng thái yêu cầu & tình trạng tiền cọc cũ
    alt Hợp lệ (có lý do & chưa mở lớp chính thức)
        P2->>P3: Gỡ liên kết gia sư cũ & mở lại trạng thái chờ ghép gia sư mới
        opt 4.1 [«extend» Tự động lập phiếu hoàn cọc 100% nếu đã cọc]
            P2->>P3: Tự động tạo Phiếu hoàn cọc 100% Chờ chuyển khoản cho gia sư cũ
        end
        P2->>P3: Gửi thông báo tới các bên liên quan & ghi Audit Log
        P3-->>P2: Xác nhận Rematch hoàn tất
        P2-->>P1: Thông báo đã mở lại ghép gia sư mới
    else 1.1 Bỏ trống lý do hoặc 2.1 Yêu cầu đã mở thành lớp chính thức
        P2-->>P1: Từ chối Rematch & báo rõ nguyên nhân
    end
```

### 60. UC-03.5.1: Xem ảnh biên lai nộp cọc của gia sư

- **File draw.io (BCE):** [SEQ_03_5_1_Xem_Anh_Bien_Lai_Nop_Coc_Cua_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_1_Xem_Anh_Bien_Lai_Nop_Coc_Cua_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đối soát Tiền cọc *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu & Ảnh biên lai *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đối soát<br/>Tiền cọc
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu &<br/>Ảnh biên lai
    P0->>P1: Mở khu vực đối soát tiền cọc trên yêu cầu Chờ xác nhận cọc
    P1->>P2: Tải ảnh biên lai chuyển khoản, số tiền cọc 40% & thông tin gia sư
    P2->>P3: Truy vấn thông tin cọc & tệp ảnh biên lai mới nhất
    P3-->>P2: Trả về ảnh biên lai & số tiền cần đối chiếu
    P2-->>P1: Hiển thị ảnh biên lai phóng to cùng nút Xác nhận / Từ chối biên lai
    opt 3.1 Ảnh biên lai mờ không đọc được thông tin
        P1->>P1: Quản trị viên chọn nút Từ chối biên lai (UC-03.5.3) yêu cầu gửi lại
    end
```

### 61. UC-03.5.2: Xác nhận đã nhận tiền cọc & Mở khóa SĐT phụ huynh

- **File draw.io (BCE):** [SEQ_03_5_2_Xac_Nhan_Da_Nhan_Tien_Coc.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_2_Xac_Nhan_Da_Nhan_Tien_Coc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đối soát Tiền cọc *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Giao dịch & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đối soát<br/>Tiền cọc
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Giao<br/>dịch & Audit Log
    P0->>P1: Sau khi đối chiếu sao kê ngân hàng, bấm Xác nhận đã nhận tiền cọc
    P1->>P2: Gửi xác nhận đã nhận đủ tiền cọc cam kết
    P2->>P3: Kiểm tra yêu cầu đang ở trạng thái Chờ xác nhận cọc (chống ghi trùng)
    P3-->>P2: Trả về trạng thái hợp lệ
    alt Chưa được xác nhận cọc trước đó
        P2->>P3: [«include»] Mở khóa SĐT & địa chỉ chi tiết phụ huynh cho gia sư
        P2->>P3: Ghi sổ Giao dịch ký quỹ (DEPOSIT_PAID), chuyển giai đoạn Dạy thử, thông báo 2 bên & ghi Audit Log
        P3-->>P2: Xác nhận hoàn tất đối soát cọc
        P2-->>P1: Thông báo xác nhận cọc thành công & đã mở khóa liên hệ
    else 1.2 Yêu cầu đã được xác nhận cọc trước đó
        P2-->>P1: Chặn ghi nhận trùng giao dịch ký quỹ
    end
```

### 62. UC-03.5.3: Từ chối biên lai nộp cọc yêu cầu gửi lại

- **File draw.io (BCE):** [SEQ_03_5_3_Tu_Choi_Bien_Lai_Nop_Coc_Yeu_Cau_Gui_Lai.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_3_Tu_Choi_Bien_Lai_Nop_Coc_Yeu_Cau_Gui_Lai.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đối soát Tiền cọc *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đối soát<br/>Tiền cọc
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, TB<br/>& Audit Log
    P0->>P1: Bấm Từ chối biên lai, nhập lý do (ảnh mờ / thiếu tiền / chưa về) & xác nhận
    P1->>P2: Gửi quyết định từ chối biên lai cọc kèm lý do
    P2->>P2: Kiểm tra lý do từ chối không bỏ trống
    alt Có lý do từ chối hợp lệ
        P2->>P3: Mở lại quyền tải biên lai cho gia sư (giữ khóa SĐT PH), gửi thông báo & ghi Audit Log
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Thông báo đã yêu cầu gia sư tải lại biên lai cọc
    else 2.1 Không nhập lý do từ chối
        P2-->>P1: Báo lỗi yêu cầu nhập rõ lý do từ chối biên lai
    end
```

### 63. UC-03.5.4: Phân xử dạy thử không do lỗi gia sư (Hoàn cọc 100%)

- **File draw.io (BCE):** [SEQ_03_5_4_Phan_Xu_Day_Thu_Khong_Do_Loi_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_4_Phan_Xu_Day_Thu_Khong_Do_Loi_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Phân xử Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Hoàn cọc & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Phân xử<br/>Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Hoàn<br/>cọc & Audit Log
    P0->>P1: Xem tường trình 2 bên, chọn Phân xử không do lỗi gia sư, nhập kết luận & xác nhận
    P1->>P2: Gửi phán quyết không do lỗi gia sư kèm kết luận phân xử
    P2->>P3: Kiểm tra trạng thái chờ phân xử & kết luận không bỏ trống
    P3-->>P2: Trả về trạng thái hợp lệ
    alt Hợp lệ (đang chờ phân xử & có kết luận)
        P2->>P3: [«include»] Lập Phiếu hoàn cọc 100% Chờ chuyển khoản (giữ nguyên Karma), gỡ GS cũ & mở lại bảng tin
        P2->>P3: Gửi thông báo kết quả phân xử cho PH & GS, ghi Audit Log
        P3-->>P2: Xác nhận hoàn tất phân xử
        P2-->>P1: Thông báo đã lập phiếu hoàn cọc 100% & mở lại tin tuyển
    else 1.1 Không ở trạng thái chờ phân xử hoặc 3.1 Bỏ trống kết luận
        P2-->>P1: Chặn thao tác & hiển thị thông báo lỗi tương ứng
    end
```

### 64. UC-03.5.5: Phân xử dạy thử do lỗi gia sư (Tịch thu cọc & -15 Karma)

- **File draw.io (BCE):** [SEQ_03_5_5_Phan_Xu_Day_Thu_Do_Loi_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_5_Phan_Xu_Day_Thu_Do_Loi_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Phân xử Dạy thử *(View (Boundary))* → Controller Yêu cầu & Ghép *(Controller)* → DB Yêu cầu, Giao dịch & KarmaLog *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Phân xử<br/>Dạy thử
    participant P2 as Controller<br/>Yêu cầu & Ghép
    participant P3 as DB Yêu cầu, Giao<br/>dịch & KarmaLog
    P0->>P1: Xem đối chứng 2 bên, chọn Phân xử do lỗi gia sư, nhập kết luận & xác nhận
    P1->>P2: Gửi phán quyết do lỗi gia sư kèm kết luận phân xử
    P2->>P2: Kiểm tra nội dung kết luận phân xử không bỏ trống
    alt Có căn cứ kết luận phân xử hợp lệ
        P2->>P3: [«include»] Ghi giao dịch tịch thu cọc, trừ -15 điểm Karma (KarmaLog), gỡ GS cũ & mở lại bảng tin
        opt 4.1 Điểm Karma sau khi trừ rơi xuống dưới 40
            P2->>P2: Áp dụng tự động trạng thái tạm khóa nhận lớp mới cho gia sư
        end
        P2->>P3: Gửi thông báo kết quả chính thức cho PH & GS, ghi Audit Log
        P3-->>P2: Xác nhận hoàn tất chế tài
        P2-->>P1: Thông báo đã tịch thu cọc, trừ 15 Karma & mở lại tin tuyển
    else 3.1 Bỏ trống lý do kết luận phân xử
        P2-->>P1: Chặn xác nhận & yêu cầu nhập đầy đủ căn cứ phân xử
    end
```

---

# PHẦN 4: PHÂN HỆ 04 — QUẢN LÝ LỚP HỌC, ĐIỂM DANH VÀ NGHỈ BÙ (19 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/_Tong_Hop_04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu.drawio)

### 65. UC-04.1.1: Xem danh sách và chi tiết lớp học của con

- **File draw.io (BCE):** [SEQ_04_1_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Hoc_Cua_Con.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_1_Lop_Hoc_Va_Xac_Nhan_Diem_Danh_PH/SEQ_04_1_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Hoc_Cua_Con.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Danh sách Lớp học *(View (Boundary))* → Controller Lớp học *(Controller)* → DB Lớp học & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Danh sách<br/>Lớp học
    participant P2 as Controller<br/>Lớp học
    participant P3 as DB Lớp học &<br/>Buổi học
    P0->>P1: Chọn mục Danh sách lớp học (có thể lọc theo con / trạng thái lớp)
    P1->>P2: Yêu cầu danh sách lớp học gắn với tài khoản Phụ huynh
    P2->>P3: Truy vấn lớp học, thông tin gia sư, TKB cố định & tiến độ buổi học
    alt Có lớp học của gia đình
        P3-->>P2: Trả về danh sách lớp học & lịch sử buổi học theo tháng
        P2-->>P1: Hiển thị danh sách lớp học & màn hình chi tiết từng lớp
    else 2.2 Gia đình chưa có lớp học nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống & nút đi tới Đăng tìm gia sư
    end
```

### 66. UC-04.1.2: Sinh lịch buổi học theo tháng (Phụ huynh)

- **File draw.io (BCE):** [SEQ_04_1_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_PH.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_1_Lop_Hoc_Va_Xac_Nhan_Diem_Danh_PH/SEQ_04_1_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_PH.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Lịch học & Điểm danh *(View (Boundary))* → Controller Buổi học *(Controller)* → DB TKB cố định & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Lịch học<br/>& Điểm danh
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB TKB cố định<br/>& Buổi học
    P0->>P1: Chọn lớp học, chọn Tháng/Năm cần sinh lịch và bấm Sinh lịch tháng
    P1->>P2: Gửi yêu cầu sinh buổi học dự kiến theo tháng
    P2->>P3: Đọc TKB cố định của lớp, trạng thái lớp & các buổi đã tồn tại trong tháng
    P3-->>P2: Trả về TKB cố định & danh sách buổi đã có
    alt Lớp đang hoạt động & đã có TKB cố định
        P2->>P2: Tính danh sách các ngày học trong tháng & lọc bỏ ngày giờ đã tồn tại
        alt Có buổi học còn thiếu cần sinh mới
            P2->>P3: Tạo mới các buổi học trạng thái Đã lên lịch (SCHEDULED)
            P3-->>P2: Trả về số lượng buổi vừa tạo
            P2-->>P1: Thông báo số buổi đã sinh & làm mới lịch tháng
        else 2.1 Toàn bộ buổi học trong tháng đã được sinh trước đó
            P2-->>P1: Thông báo lịch tháng đã đầy đủ, không tạo bản ghi trùng
        end
    else 2.2 Lớp chưa có TKB cố định hoặc lớp đã đóng
        P2-->>P1: Chặn sinh lịch & báo rõ nguyên nhân
    end
```

### 67. UC-04.1.3: Xác nhận hoàn thành, chấm sao hoặc Khiếu nại buổi học

- **File draw.io (BCE):** [SEQ_04_1_3_Xac_Nhan_Hoan_Thanh_Va_Cham_Sao_Buoi_Hoc.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_1_Lop_Hoc_Va_Xac_Nhan_Diem_Danh_PH/SEQ_04_1_3_Xac_Nhan_Hoan_Thanh_Va_Cham_Sao_Buoi_Hoc.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Lịch học & Điểm danh *(View (Boundary))* → Controller Buổi học *(Controller)* → DB Buổi học & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Lịch học<br/>& Điểm danh
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB Buổi học &<br/>Thông báo
    P0->>P1: Mở buổi học trạng thái Chờ xác nhận, xem giờ thực tế & nhật ký bài giảng
    alt Xác nhận hoàn thành buổi học
        P0->>P1: Chọn 1–5 sao, nhập nhận xét (tùy chọn) & bấm Xác nhận hoàn thành
        P1->>P2: Gửi xác nhận hoàn thành & điểm sao buổi học
        P2->>P3: Kiểm tra buổi học vẫn đang Chờ xác nhận (chưa tự động chốt SLA 48h)
        P3-->>P2: Trả về trạng thái hợp lệ
        alt Chưa được xác nhận trước đó
            P2->>P3: Chuyển trạng thái sang Đã xác nhận, lưu điểm sao & cộng vào đối soát tháng
            P3-->>P2: Xác nhận lưu thành công
            P2-->>P1: Thông báo đã xác nhận buổi học thành công
        else 4.1 Buổi học đã được hệ thống tự động xác nhận quá SLA 48h
            P2-->>P1: Báo trạng thái buổi học đã chốt trước đó
        end
    else 3.1 [«extend» Gửi khiếu nại buổi học]
        P0->>P1: Bấm Khiếu nại buổi học & nhập lý do sai lệch
        P1->>P2: Gửi khiếu nại buổi học kèm lý do
        alt Có lý do khiếu nại rõ ràng
            P2->>P3: Chuyển buổi học sang Đang khiếu nại (tạm dừng SLA 48h) & cảnh báo Admin
            P3-->>P2: Xác nhận ghi nhận khiếu nại
            P2-->>P1: Thông báo đã gửi khiếu nại chờ Quản trị viên phân xử
        else 3.2 Bỏ trống lý do khiếu nại
            P2-->>P1: Báo lỗi yêu cầu nhập rõ lý do khiếu nại
        end
    end
```

### 68. UC-04.2.1: Xem danh sách đơn báo nghỉ (Phụ huynh)

- **File draw.io (BCE):** [SEQ_04_2_1_Xem_Danh_Sach_Don_Bao_Nghi_PH.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_1_Xem_Danh_Sach_Don_Bao_Nghi_PH.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đơn báo nghỉ & Học bù *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Đơn báo nghỉ *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đơn báo nghỉ<br/>& Học bù
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Đơn báo nghỉ
    P0->>P1: Mở màn hình Đơn báo nghỉ & học bù (có thể lọc Chờ duyệt)
    P1->>P2: Yêu cầu danh sách đơn con nghỉ & đơn gia sư xin nghỉ của gia đình
    P2->>P3: Truy vấn toàn bộ đơn báo nghỉ kèm lịch bù, cờ báo muộn & trạng thái
    alt Có đơn báo nghỉ
        P3-->>P2: Trả về 2 danh sách đơn (Đơn con nghỉ & Đơn gia sư xin nghỉ)
        P2-->>P1: Hiển thị danh sách đơn cùng nút Duyệt / Từ chối với đơn chờ duyệt
    else 2.1 Chưa có đơn báo nghỉ nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 69. UC-04.2.2: Gửi đơn báo nghỉ học cho con & Đề xuất lịch bù

- **File draw.io (BCE):** [SEQ_04_2_2_Gui_Don_Bao_Nghi_Hoc_Cho_Con.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_2_Gui_Don_Bao_Nghi_Hoc_Cho_Con.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đơn báo nghỉ & Học bù *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Buổi học, Đơn nghỉ & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đơn báo nghỉ<br/>& Học bù
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Buổi học, Đơn<br/>nghỉ & Thông báo
    P0->>P1: Chọn lớp, chọn buổi học sắp tới, nhập lý do nghỉ (& tùy chọn khung giờ bù)
    P1->>P2: Gửi đơn báo nghỉ học cho con
    P2->>P3: Kiểm tra buổi gốc ở trạng thái Đã lên lịch trong tương lai & tính mốc báo trước 4h
    opt 1.1 [«extend» Đề xuất lịch học bù không trùng lịch]
        P2->>P3: Kiểm tra khung giờ học bù không trùng lịch học của con & lịch dạy của gia sư
    end
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Buổi gốc hợp lệ & khung giờ học bù (nếu có) không bị trùng
        P2->>P3: Tạo đơn nghỉ Chờ gia sư duyệt (gắn nhắc nhở nếu < 4h, không phạt) & thông báo GS
        P3-->>P2: Xác nhận tạo đơn thành công
        P2-->>P1: Thông báo đã gửi đơn báo nghỉ chờ gia sư phê duyệt
    else 2.1 Buổi học đã qua / đã điểm danh hoặc 2.2 Khung giờ học bù bị trùng lịch
        P2-->>P1: Chặn gửi đơn & hiển thị rõ lỗi xung đột
    end
```

### 70. UC-04.2.3: Phê duyệt đơn báo nghỉ của gia sư (tạo buổi bù & -5 Karma nếu < 24h)

- **File draw.io (BCE):** [SEQ_04_2_3_Phe_Duyet_Don_Bao_Nghi_Cua_Gia_Su.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_3_Phe_Duyet_Don_Bao_Nghi_Cua_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đơn báo nghỉ & Học bù *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Đơn nghỉ, Buổi học & KarmaLog *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đơn báo nghỉ<br/>& Học bù
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Đơn nghỉ, Buổi<br/>học & KarmaLog
    P0->>P1: Xem lý do nghỉ, lịch dạy bù đề xuất & bấm Phê duyệt đơn của gia sư
    P1->>P2: Gửi xác nhận phê duyệt đơn nghỉ dạy của gia sư
    P2->>P3: Kiểm tra lại đơn đang Chờ duyệt, buổi gốc Đã lên lịch & lịch bù chưa bị trùng mới
    P3-->>P2: Trả về kết quả xác minh ràng buộc
    alt Đơn, buổi gốc và lịch bù (nếu có) đều hợp lệ
        P2->>P3: Cập nhật đơn Đã duyệt, chuyển buổi gốc sang Nghỉ/Đã dời
        opt 4.1 [«extend» Tự động tạo buổi dạy bù mới]
            P2->>P3: Tạo mới buổi dạy bù trạng thái Đã lên lịch (SCHEDULED) trên lịch lớp
        end
        opt Đơn gia sư báo muộn dưới 24 giờ trước buổi học
            P2->>P3: Tự động trừ -5 điểm Karma & ghi KarmaLog cho gia sư
        end
        P2->>P3: Gửi thông báo đã duyệt tới Gia sư
        P3-->>P2: Xác nhận hoàn tất
        P2-->>P1: Thông báo phê duyệt thành công & cập nhật lịch học
    else 2.1 Đơn / buổi gốc đã thay đổi trạng thái hoặc 2.2 Lịch dạy bù bị trùng mới
        P2-->>P1: Chặn duyệt & hiển thị thông báo xung đột
    end
```

### 71. UC-04.2.4: Từ chối đơn báo nghỉ của gia sư

- **File draw.io (BCE):** [SEQ_04_2_4_Tu_Choi_Don_Bao_Nghi_Cua_Gia_Su.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_4_Tu_Choi_Don_Bao_Nghi_Cua_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đơn báo nghỉ & Học bù *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Đơn báo nghỉ & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đơn báo nghỉ<br/>& Học bù
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Đơn báo nghỉ<br/>& Thông báo
    P0->>P1: Bấm Từ chối, nhập ghi chú lý do / đề nghị giờ bù khác & xác nhận
    P1->>P2: Gửi quyết định từ chối đơn nghỉ của gia sư
    P2->>P3: Kiểm tra đơn vẫn đang ở trạng thái Chờ duyệt
    P3-->>P2: Trả về trạng thái đơn
    alt Đang ở trạng thái Chờ duyệt
        P2->>P3: Cập nhật đơn thành Từ chối, giữ nguyên buổi học gốc & thông báo gia sư
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Thông báo đã từ chối đơn & giữ nguyên lịch học gốc
    else 2.1 Đơn đã được xử lý trước đó
        P2-->>P1: Thông báo đơn không còn ở trạng thái chờ duyệt
    end
```

### 72. UC-04.3.1: Xem danh sách và chi tiết lớp đang giảng dạy

- **File draw.io (BCE):** [SEQ_04_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Dang_Giang_Day.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_3_Lop_Day_Va_Diem_Danh_GS/SEQ_04_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Dang_Giang_Day.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp đang Giảng dạy *(View (Boundary))* → Controller Lớp học *(Controller)* → DB Lớp học & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp đang<br/>Giảng dạy
    participant P2 as Controller<br/>Lớp học
    participant P3 as DB Lớp học &<br/>Buổi học
    P0->>P1: Chọn mục Lớp đang giảng dạy (có thể lọc Đang dạy / Đã đóng)
    P1->>P2: Yêu cầu danh sách lớp phân công cho tài khoản Gia sư
    P2->>P3: Truy vấn danh sách lớp, thông tin học sinh, liên hệ PH, lịch dạy & cảnh báo
    alt Có lớp giảng dạy
        P3-->>P2: Trả về danh sách lớp dạy & chi tiết từng lớp
        P2-->>P1: Hiển thị danh sách lớp & màn hình chi tiết buổi dạy
    else 2.2 Gia sư chưa phụ trách lớp nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống kèm nút mở Danh sách lớp tuyển
    end
```

### 73. UC-04.3.2: Sinh lịch buổi học theo tháng (Gia sư)

- **File draw.io (BCE):** [SEQ_04_3_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_GS.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_3_Lop_Day_Va_Diem_Danh_GS/SEQ_04_3_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_GS.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lịch dạy & Điểm danh *(View (Boundary))* → Controller Buổi học *(Controller)* → DB TKB cố định & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lịch dạy<br/>& Điểm danh
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB TKB cố định<br/>& Buổi học
    P0->>P1: Chọn lớp dạy, chọn Tháng/Năm và bấm Sinh lịch tháng
    P1->>P2: Gửi yêu cầu sinh buổi dạy dự kiến trong tháng
    P2->>P3: Đọc TKB cố định, kiểm tra lớp đang hoạt động & đối chiếu buổi đã có
    P3-->>P2: Trả về TKB cố định & các buổi đã tồn tại
    alt Lớp đang hoạt động & có TKB cố định
        P2->>P3: Sinh mới các buổi học dự kiến còn thiếu (chống trùng lặp)
        P3-->>P2: Trả về số buổi vừa sinh (hoặc 0 nếu đã đủ)
        P2-->>P1: Thông báo kết quả sinh lịch & cập nhật lịch dạy tháng
    else 2.2 Lớp đã đóng hoặc chưa thiết lập TKB cố định
        P2-->>P1: Chặn thao tác & báo rõ nguyên nhân
    end
```

### 74. UC-04.3.3: Điểm danh và ghi nhật ký buổi học (30–360p, bổ sung ≤ 48h)

- **File draw.io (BCE):** [SEQ_04_3_3_Diem_Danh_Va_Ghi_Nhat_Ky_Buoi_Hoc.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_3_Lop_Day_Va_Diem_Danh_GS/SEQ_04_3_3_Diem_Danh_Va_Ghi_Nhat_Ky_Buoi_Hoc.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lịch dạy & Điểm danh *(View (Boundary))* → Controller Buổi học *(Controller)* → DB Buổi học & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lịch dạy<br/>& Điểm danh
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB Buổi học &<br/>Thông báo
    P0->>P1: Chọn buổi dạy (hoặc tạo buổi bổ sung), nhập giờ thực tế, nhật ký bài học & bấm Gửi
    P1->>P2: Gửi dữ liệu điểm danh & nhật ký buổi học
    P2->>P2: [«include»] Kiểm tra thời lượng 30–360 phút, không trước giờ kết thúc & bổ sung ≤ 48h
    P2->>P3: Kiểm tra lớp đang ACTIVE, đúng gia sư phụ trách & buổi chưa điểm danh / không trùng giờ
    P3-->>P2: Trả về kết quả xác minh trạng thái buổi học
    alt Khung thời gian hợp lệ & trạng thái buổi học hợp lệ
        P2->>P3: Lưu nhật ký, chuyển sang Đã điểm danh – Chờ PH xác nhận (SLA 48h) & thông báo PH
        P3-->>P2: Xác nhận điểm danh thành công
        P2-->>P1: Thông báo đã gửi điểm danh chờ Phụ huynh xác nhận trong 48 giờ
    else 2.1 Thời lượng ngoài 30–360p / 2.2 Trước giờ kết thúc hoặc quá 48h / 4.1 Đã điểm danh
        P2-->>P1: Từ chối điểm danh & hiển thị rõ lý do vi phạm quy định
    end
```

### 75. UC-04.4.1: Xem danh sách đơn dời lịch và báo nghỉ (Gia sư)

- **File draw.io (BCE):** [SEQ_04_4_1_Xem_Danh_Sach_Don_Doi_Lich_Va_Bao_Nghi_GS.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_1_Xem_Danh_Sach_Don_Doi_Lich_Va_Bao_Nghi_GS.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Quản lý Dời lịch *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Đơn báo nghỉ *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Quản lý<br/>Dời lịch
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Đơn báo nghỉ
    P0->>P1: Mở mục Quản lý dời lịch (có thể lọc đơn HS Chờ duyệt)
    P1->>P2: Yêu cầu danh sách đơn nghỉ của gia sư & đơn nghỉ của học sinh
    P2->>P3: Truy vấn đơn thuộc các lớp gia sư phụ trách kèm cảnh báo báo muộn 24h
    alt Có đơn dời lịch / báo nghỉ
        P3-->>P2: Trả về danh sách 2 chiều & trạng thái duyệt
        P2-->>P1: Hiển thị danh sách đơn cùng nút Duyệt / Từ chối đơn học sinh
    else 2.1 Chưa có đơn nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 76. UC-04.4.2: Gửi đơn báo nghỉ dạy (kiểm tra mốc 24h & trùng lịch bù)

- **File draw.io (BCE):** [SEQ_04_4_2_Gui_Don_Bao_Nghi_Day.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_2_Gui_Don_Bao_Nghi_Day.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Quản lý Dời lịch *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Buổi học, Đơn nghỉ & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Quản lý<br/>Dời lịch
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Buổi học, Đơn<br/>nghỉ & Thông báo
    P0->>P1: Chọn lớp, chọn buổi dạy sắp tới, nhập lý do (& tùy chọn khung giờ dạy bù) & bấm Gửi
    P1->>P2: Gửi đơn xin nghỉ dạy
    P2->>P3: Kiểm tra buổi gốc Đã lên lịch trong tương lai & tính mốc báo trước 24 giờ
    opt 1.1 [«extend» Đề xuất lịch dạy bù không trùng lịch]
        P2->>P3: Kiểm tra khung giờ bù không trùng lịch dạy khác của gia sư & lịch học của học sinh
    end
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Buổi gốc hợp lệ & giờ dạy bù (nếu có) không trùng lịch
        P2->>P3: Tạo đơn Chờ phụ huynh duyệt (gắn cờ báo muộn < 24h nếu có) & gửi thông báo PH
        P3-->>P2: Xác nhận lưu đơn thành công
        P2-->>P1: Thông báo gửi đơn thành công (nhắc trừ -5 Karma nếu báo muộn < 24h)
    else 2.1 Buổi dạy đã qua / đã điểm danh hoặc 2.2 Khung giờ dạy bù bị trùng lịch
        P2-->>P1: Chặn gửi đơn & thông báo rõ lớp / giờ bị trùng
    end
```

### 77. UC-04.4.3: Phê duyệt đơn báo nghỉ của học sinh & Tạo buổi học bù

- **File draw.io (BCE):** [SEQ_04_4_3_Phe_Duyet_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_3_Phe_Duyet_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Quản lý Dời lịch *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Đơn nghỉ, Buổi học & TB *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Quản lý<br/>Dời lịch
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Đơn nghỉ,<br/>Buổi học & TB
    P0->>P1: Kiểm tra lý do, lịch học bù đề xuất & bấm Phê duyệt đơn của học sinh
    P1->>P2: Gửi xác nhận phê duyệt đơn nghỉ học
    P2->>P3: Kiểm tra lại trạng thái đơn, buổi gốc & kiểm tra trùng lịch học bù lần cuối
    P3-->>P2: Trả về kết quả kiểm tra
    alt Đơn, buổi gốc và lịch bù (nếu có) đều hợp lệ
        P2->>P3: Cập nhật đơn Đã duyệt, đánh dấu buổi gốc Nghỉ/Dời lịch
        opt 4.1 [«extend» Tự động tạo buổi học bù mới]
            P2->>P3: Tạo mới buổi học bù trạng thái Đã lên lịch trên thời khóa biểu lớp
        end
        P2->>P3: Gửi thông báo xác nhận tới Phụ huynh
        P3-->>P2: Xác nhận duyệt hoàn tất
        P2-->>P1: Thông báo đã duyệt đơn nghỉ học & cập nhật lịch dạy
    else 2.1 Đơn / buổi gốc đã thay đổi hoặc 2.2 Lịch học bù phát sinh trùng mới
        P2-->>P1: Chặn duyệt & hiển thị thông báo xung đột
    end
```

### 78. UC-04.4.4: Từ chối đơn báo nghỉ của học sinh

- **File draw.io (BCE):** [SEQ_04_4_4_Tu_Choi_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_4_Tu_Choi_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Quản lý Dời lịch *(View (Boundary))* → Controller Báo nghỉ *(Controller)* → DB Đơn báo nghỉ & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Quản lý<br/>Dời lịch
    participant P2 as Controller<br/>Báo nghỉ
    participant P3 as DB Đơn báo nghỉ<br/>& Thông báo
    P0->>P1: Bấm Từ chối, nhập ghi chú lý do / gợi ý giờ bù khác & xác nhận
    P1->>P2: Gửi quyết định từ chối đơn báo nghỉ học
    P2->>P3: Kiểm tra đơn vẫn đang ở trạng thái Chờ duyệt
    P3-->>P2: Trả về trạng thái đơn
    alt Đang ở trạng thái Chờ duyệt
        P2->>P3: Cập nhật đơn sang Từ chối, giữ nguyên buổi gốc & gửi thông báo Phụ huynh
        P3-->>P2: Xác nhận cập nhật
        P2-->>P1: Thông báo đã từ chối đơn nghỉ học
    else 2.1 Đơn đã được xử lý trước đó
        P2-->>P1: Báo lỗi trạng thái đơn đã thay đổi
    end
```

### 79. UC-04.5.1: Xem danh sách lớp học & Tìm kiếm/Lọc (Admin)

- **File draw.io (BCE):** [SEQ_04_5_1_Xem_Danh_Sach_Lop_Hoc_Admin.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_1_Xem_Danh_Sach_Lop_Hoc_Admin.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Lớp học *(View (Boundary))* → Controller Lớp học *(Controller)* → DB Lớp học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Lớp học
    participant P2 as Controller<br/>Lớp học
    participant P3 as DB Lớp học
    P0->>P1: Mở mục Quản lý lớp học → Danh sách lớp học
    P1->>P2: Yêu cầu danh sách toàn bộ lớp học phân trang
    P2->>P3: Truy vấn lớp học kèm học sinh, gia sư, học phí/buổi & số buổi xác nhận
    P3-->>P2: Trả về danh sách lớp học
    P2-->>P1: Hiển thị bảng danh sách lớp học & nút mở hồ sơ 360 độ
    opt 3.1 [«extend» Lọc theo trạng thái và tìm kiếm lớp học]
        P0->>P1: Nhập từ khóa hoặc chọn lọc Đang học / Tạm dừng / Đã đóng
        P1->>P2: Gửi truy vấn lọc lớp học
        P2->>P3: Truy vấn các lớp khớp tiêu chí
        alt Có lớp khớp
            P3-->>P2: Trả về danh sách lọc
            P2-->>P1: Cập nhật bảng lớp học
        else 2.1 Không có lớp nào khớp bộ lọc
            P3-->>P2: Trả về rỗng
            P2-->>P1: Hiển thị trạng thái trống
        end
    end
```

### 80. UC-04.5.2: Tra cứu hồ sơ lớp học 360 độ

- **File draw.io (BCE):** [SEQ_04_5_2_Tra_Cuu_Ho_So_Lop_Hoc_360_Do.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_2_Tra_Cuu_Ho_So_Lop_Hoc_360_Do.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Hồ sơ Lớp 360 độ *(View (Boundary))* → Controller Lớp học *(Controller)* → DB Lớp, Buổi, Nghỉ, Đánh giá & Cọc *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Hồ sơ Lớp<br/>360 độ
    participant P2 as Controller<br/>Lớp học
    participant P3 as DB Lớp, Buổi, Nghỉ,<br/>Đánh giá & Cọc
    P0->>P1: Chọn mở chi tiết một lớp học từ danh sách hoặc cảnh báo sức khỏe
    P1->>P2: Yêu cầu dữ liệu toàn cảnh 360 độ của lớp học
    P2->>P3: Tổng hợp thông tin lớp, TKB, buổi học, đơn nghỉ, đánh giá, bảo hành & giao dịch cọc
    alt Lớp học tồn tại
        P3-->>P2: Trả về đầy đủ hồ sơ tổng hợp 360 độ của lớp
        P2-->>P1: Hiển thị các tab đối soát & công cụ quản trị (TKB, sinh lịch, đóng/đổi lớp)
    else 2.1 Lớp học không tồn tại
        P3-->>P2: Báo không tìm thấy lớp
        P2-->>P1: Hiển thị thông báo không tìm thấy lớp học
    end
```

### 81. UC-04.5.3: Thiết lập thời khóa biểu cố định của lớp (chống trùng 2 phía)

- **File draw.io (BCE):** [SEQ_04_5_3_Thiet_Lap_Thoi_Khoa_Bieu_Co_Dinh_Cua_Lop.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_3_Thiet_Lap_Thoi_Khoa_Bieu_Co_Dinh_Cua_Lop.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Hồ sơ Lớp 360 độ *(View (Boundary))* → Controller Lớp học *(Controller)* → DB TKB cố định, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Hồ sơ Lớp<br/>360 độ
    participant P2 as Controller<br/>Lớp học
    participant P3 as DB TKB cố định,<br/>TB & Audit Log
    P0->>P1: Chọn các thứ trong tuần, khung giờ bắt đầu – kết thúc & bấm Lưu thời khóa biểu
    P1->>P2: Gửi danh sách khung giờ cố định mới của lớp
    P2->>P2: Kiểm tra giờ kết thúc > giờ bắt đầu & không trùng khung giờ nội bộ trong lớp
    P2->>P3: [«include»] Kiểm tra trùng lịch với các lớp khác của học sinh & của gia sư
    P3-->>P2: Trả về kết quả kiểm tra xung đột 2 phía
    alt Khung giờ hợp lệ & không trùng lịch học sinh và gia sư
        P2->>P3: Lưu thời khóa biểu cố định mới, thông báo PH & GS, ghi Audit Log
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Thông báo cập nhật TKB cố định thành công
    else 2.1 Sai định dạng giờ / trùng nội bộ hoặc 2.2 Trùng lịch lớp khác của HS / GS
        P2-->>P1: Chặn lưu & hiển thị chi tiết lớp bị xung đột
    end
```

### 82. UC-04.5.4: Sinh lịch buổi học theo tháng (Quản trị viên)

- **File draw.io (BCE):** [SEQ_04_5_4_Sinh_Lich_Buoi_Hoc_Theo_Thang_Admin.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_4_Sinh_Lich_Buoi_Hoc_Theo_Thang_Admin.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Hồ sơ Lớp 360 độ *(View (Boundary))* → Controller Buổi học *(Controller)* → DB TKB cố định & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Hồ sơ Lớp<br/>360 độ
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB TKB cố định<br/>& Buổi học
    P0->>P1: Chọn Tháng/Năm trong hồ sơ lớp 360 độ và bấm Sinh lịch tháng
    P1->>P2: Gửi yêu cầu sinh các buổi học dự kiến theo tháng
    P2->>P3: Đọc TKB cố định, kiểm tra lớp đang hoạt động & đối chiếu buổi đã có
    P3-->>P2: Trả về thông tin TKB & buổi đã tồn tại
    alt Lớp đang hoạt động & có TKB cố định
        P2->>P3: Tạo mới các buổi dự kiến còn thiếu (chống trùng)
        P3-->>P2: Trả về số lượng buổi đã sinh
        P2-->>P1: Cập nhật bảng lịch lớp & thông báo kết quả
    else 2.2 Lớp chưa có TKB cố định hoặc đã đóng
        P2-->>P1: Chặn sinh lịch & thông báo nguyên nhân
    end
```

### 83. UC-04.5.5: Kích hoạt tự động xác nhận buổi quá 48 giờ (SLA 48h)

- **File draw.io (BCE):** [SEQ_04_5_5_Kich_Hoat_Tu_Dong_Xac_Nhan_Buoi_Qua_48_Gio.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_5_Kich_Hoat_Tu_Dong_Xac_Nhan_Buoi_Qua_48_Gio.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Quản lý Lớp học *(View (Boundary))* → Controller Buổi học & SLA *(Controller)* → DB Buổi học, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Quản lý<br/>Lớp học
    participant P2 as Controller<br/>Buổi học & SLA
    participant P3 as DB Buổi học, TB<br/>& Audit Log
    P0->>P1: Bấm nút Xác nhận tự động buổi quá 48h và xác nhận
    P1->>P2: Kích hoạt tác vụ quét SLA 48 giờ cho các buổi Đã điểm danh
    P2->>P3: Truy vấn các buổi trạng thái Đã điểm danh có mốc kết thúc & cập nhật quá 48 giờ (bỏ qua Đang khiếu nại)
    P3-->>P2: Trả về danh sách buổi hợp lệ quá 48 giờ
    alt Có buổi học đủ điều kiện quá hạn 48 giờ
        P2->>P3: Chuyển sang Đã xác nhận tự động, thông báo 2 bên & ghi Audit Log
        P3-->>P2: Trả về số buổi đã tự động xác nhận
        P2-->>P1: Hiển thị báo cáo số lượng buổi vừa được chốt tự động
    else 2.1 Không có buổi nào quá hạn 48 giờ (hoặc chỉ có buổi đang khiếu nại)
        P2-->>P1: Thông báo có 0 buổi cần tự động xác nhận
    end
```

---

# PHẦN 5: PHÂN HỆ 05 — QUẢN LÝ BẢO HÀNH LỚP, ĐÁNH GIÁ VÀ KHIẾU NẠI (21 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/_Tong_Hop_05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai.drawio)

### 84. UC-05.1.1: Xem danh sách đánh giá đã gửi (Phụ huynh)

- **File draw.io (BCE):** [SEQ_05_1_1_Xem_Danh_Sach_Danh_Gia_Da_Gui.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_1_Xem_Danh_Sach_Danh_Gia_Da_Gui.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đánh giá Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đánh giá<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá
    P0->>P1: Mở khu vực đánh giá gia sư trên màn hình quản lý lớp học
    P1->>P2: Yêu cầu danh sách đánh giá do tài khoản Phụ huynh đã gửi
    P2->>P3: Truy vấn đánh giá kèm lịch sử chỉnh sửa & phản hồi từ trung tâm
    alt Có đánh giá đã gửi
        P3-->>P2: Trả về danh sách đánh giá (số sao, nhận xét, phản hồi Admin)
        P2-->>P1: Hiển thị danh sách đánh giá & nút Cập nhật với lớp đang học
    else 2.1 Chưa gửi đánh giá nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 85. UC-05.1.2: Gửi hoặc cập nhật đánh giá gia sư (tính lại sao & +2 Karma 5★)

- **File draw.io (BCE):** [SEQ_05_1_2_Gui_Hoac_Cap_Nhat_Danh_Gia_Chat_Luong_Gia_Su.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_2_Gui_Hoac_Cap_Nhat_Danh_Gia_Chat_Luong_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đánh giá Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá, GS & KarmaLog *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đánh giá<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá, GS<br/>& KarmaLog
    P0->>P1: Chọn số sao (1–5 sao), nhập nhận xét & bấm Gửi đánh giá
    P1->>P2: Gửi đánh giá chất lượng gia sư cho lớp học
    P2->>P3: Kiểm tra quyền sở hữu lớp, số buổi thực tế (nếu lớp CLOSED) & lịch sử đánh giá cũ
    P3-->>P2: Trả về trạng thái đủ điều kiện đánh giá & cờ đã từng thưởng Karma 5★
    alt Đủ điều kiện đánh giá (đang học hoặc đã đóng có ≥ 1 buổi thực tế & chưa đánh giá)
        P2->>P3: Lưu mới (hoặc lưu lịch sử sửa & cập nhật đè nếu đang học)
        P2->>P3: [«include»] Tính lại điểm đánh giá trung bình gia sư trên các đánh giá đang hiện
        opt 3.1 [«extend» Thưởng điểm Karma khi đánh giá 5 sao lần đầu]
            P2->>P3: Nếu chấm 5 sao & lớp chưa từng thưởng Karma 5★: cộng +2 Karma & ghi KarmaLog
        end
        P2->>P3: Gửi thông báo tới Gia sư & Quản trị viên
        P3-->>P2: Xác nhận lưu đánh giá hoàn tất
        P2-->>P1: Thông báo gửi đánh giá thành công & cập nhật giao diện
    else 2.1 Lớp đóng chưa có buổi thực tế hoặc 2.2 Lớp đóng đã đánh giá trước đó
        P2-->>P1: Chặn gửi đánh giá & thông báo lý do cụ thể
    end
```

### 86. UC-05.1.3: Gửi hoặc rút lại yêu cầu đổi gia sư / hủy lớp (Bước 1/3)

- **File draw.io (BCE):** [SEQ_05_1_3_Gui_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_3_Gui_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Quản lý Lớp học *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành lớp & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Quản lý<br/>Lớp học
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành lớp<br/>& Thông báo
    P0->>P1: Chọn Đổi gia sư hoặc Hủy lớp, nhập lý do chi tiết & bấm Gửi
    P1->>P2: Gửi yêu cầu đổi gia sư / kết thúc lớp (Bước 1/3)
    P2->>P3: Kiểm tra lý do không bỏ trống & lớp chưa có yêu cầu Chờ xử lý nào
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Có lý do hợp lệ & chưa có yêu cầu Chờ xử lý trùng
        P2->>P3: Tạo WarrantyClaim trạng thái Chờ xử lý, gửi thông báo Gia sư đối chứng & Admin
        P3-->>P2: Trả về yêu cầu vừa khởi tạo
        P2-->>P1: Hiển thị trạng thái Chờ gia sư phản hồi đối chứng
        opt 4.1 [«extend» Rút lại yêu cầu đổi gia sư hoặc hủy lớp]
            P0->>P1: Bấm Rút lại yêu cầu khi đang Chờ xử lý
            P1->>P2: Gửi yêu cầu rút lại đơn bảo hành / hủy lớp
            P2->>P3: Chuyển yêu cầu sang Đã rút (DISMISSED), thông báo GS & giữ lớp hoạt động
            P3-->>P2: Xác nhận rút lại thành công
            P2-->>P1: Thông báo lớp học tiếp tục hoạt động bình thường
        end
    else 1.1 Bỏ trống lý do hoặc 2.1 Lớp đang có sẵn yêu cầu chờ xử lý
        P2-->>P1: Chặn gửi & hiển thị thông báo lỗi tương ứng
    end
```

### 87. UC-05.1.4: Theo dõi trạng thái xử lý đổi gia sư / hủy lớp

- **File draw.io (BCE):** [SEQ_05_1_4_Theo_Doi_Trang_Thai_Xu_Ly_Doi_Gia_Su_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_4_Theo_Doi_Trang_Thai_Xu_Ly_Doi_Gia_Su_Huy_Lop.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Quản lý Lớp học *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành lớp *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Quản lý<br/>Lớp học
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành lớp
    P0->>P1: Mở chi tiết lớp học có yêu cầu đổi gia sư hoặc hủy lớp
    P1->>P2: Yêu cầu trạng thái xử lý yêu cầu bảo hành gần nhất của lớp
    P2->>P3: Truy vấn bản ghi WarrantyClaim kèm ý kiến đối chứng GS & kết luận Admin
    alt Có yêu cầu bảo hành / hủy lớp
        P3-->>P2: Trả về trạng thái 3 bước (PH gửi / GS phản hồi / Admin chốt)
        P2-->>P1: Hiển thị tiến độ xử lý & liên kết yêu cầu tuyển mới (nếu duyệt Đổi GS)
    else 2.1 Lớp không có yêu cầu đổi / hủy nào
        P3-->>P2: Trả về không có yêu cầu
        P2-->>P1: Ẩn khung theo dõi bảo hành
    end
```

### 88. UC-05.2.1: Xem danh sách đánh giá từ phụ huynh (Gia sư)

- **File draw.io (BCE):** [SEQ_05_2_1_Xem_Danh_Sach_Danh_Gia_Tu_Phu_Huynh.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_1_Xem_Danh_Sach_Danh_Gia_Tu_Phu_Huynh.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Đánh giá từ Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Đánh giá<br/>từ Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá
    P0->>P1: Chọn mục Đánh giá từ phụ huynh
    P1->>P2: Yêu cầu danh sách đánh giá đang hiển thị & điểm trung bình của gia sư
    P2->>P3: Truy vấn các đánh giá công khai (không bị Admin ẩn) của gia sư
    alt Tải dữ liệu thành công
        P3-->>P2: Trả về điểm trung bình, phân bố sao & danh sách nhận xét
        P2-->>P1: Hiển thị điểm uy tín và chi tiết từng đánh giá
    else 2.2 Lỗi tải dữ liệu
        P3-->>P2: Báo lỗi kết nối
        P2-->>P1: Thông báo lỗi & cho phép tải lại
    end
```

### 89. UC-05.2.2: Xem yêu cầu đổi gia sư hoặc hủy lớp liên quan (Gia sư)

- **File draw.io (BCE):** [SEQ_05_2_2_Xem_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop_Lien_Quan.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_2_Xem_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop_Lien_Quan.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp đang Giảng dạy *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành lớp & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp đang<br/>Giảng dạy
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành lớp<br/>& Buổi học
    P0->>P1: Mở chi tiết lớp có cảnh báo yêu cầu đổi gia sư / hủy lớp
    P1->>P2: Tải chi tiết yêu cầu bảo hành & số buổi đã dạy để đối chứng
    P2->>P3: Truy vấn WarrantyClaim hiện tại của lớp
    alt Yêu cầu vẫn đang Chờ xử lý
        P3-->>P2: Trả về loại yêu cầu, lý do PH & trạng thái phản hồi đối chứng
        P2-->>P1: Hiển thị nội dung đối chứng cùng 2 nút Đồng ý / Phản đối & Giải trình
    else 2.2 Phụ huynh đã rút lại yêu cầu trước khi gia sư xem
        P3-->>P2: Trả về trạng thái Đã rút
        P2-->>P1: Thông báo yêu cầu đã hủy bỏ, lớp tiếp tục học bình thường
    end
```

### 90. UC-05.2.3: Đồng ý yêu cầu đổi gia sư hoặc hủy lớp (Bước 2/3)

- **File draw.io (BCE):** [SEQ_05_2_3_Dong_Y_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_3_Dong_Y_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp đang Giảng dạy *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành lớp & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp đang<br/>Giảng dạy
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành lớp<br/>& Thông báo
    P0->>P1: Bấm Đồng ý yêu cầu, nhập ghi chú đối soát buổi cuối (tùy chọn) & gửi
    P1->>P2: Gửi quyết định Đồng ý đối chứng (agree = true)
    P2->>P3: Kiểm tra đúng gia sư phụ trách, đơn Chờ xử lý & chưa phản hồi trước đó
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Hợp lệ (chưa từng gửi quyết định phản hồi)
        P2->>P3: Lưu quyết định AGREED kèm thời điểm & gửi thông báo Admin duyệt bước 3/3
        P3-->>P2: Xác nhận ghi nhận thành công
        P2-->>P1: Hiển thị trạng thái Đã đồng ý — chờ Quản trị viên chốt cuối cùng
    else 2.1 Gia sư đã phản hồi trước đó hoặc đơn không còn Chờ xử lý
        P2-->>P1: Chặn gửi lại & thông báo trạng thái đã được ghi nhận
    end
```

### 91. UC-05.2.4: Phản đối yêu cầu đổi gia sư / hủy lớp kèm giải trình (Bước 2/3)

- **File draw.io (BCE):** [SEQ_05_2_4_Phan_Doi_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_4_Phan_Doi_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Lớp đang Giảng dạy *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành lớp & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Lớp đang<br/>Giảng dạy
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành lớp<br/>& Thông báo
    P0->>P1: Bấm Phản đối & Giải trình, [«include»] nhập rõ lý do đối chứng & xác nhận
    P1->>P2: Gửi quyết định Phản đối kèm giải trình (agree = false)
    P2->>P2: Kiểm tra nội dung giải trình không được để trống
    P2->>P3: Kiểm tra yêu cầu đang Chờ xử lý & gia sư chưa phản hồi trước đó
    P3-->>P2: Trả về kết quả xác minh
    alt Có lý do giải trình & chưa phản hồi trước đó
        P2->>P3: Lưu quyết định DISPUTED kèm giải trình & gửi cảnh báo tranh chấp tới Admin
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Hiển thị trạng thái Đã phản đối — chờ Quản trị viên hòa giải / phân xử
    else 4.1 Bỏ trống lý do giải trình hoặc 2.1 Đã phản hồi trước đó
        P2-->>P1: Chặn gửi & thông báo lỗi tương ứng
    end
```

### 92. UC-05.3.1: Xem danh sách yêu cầu đổi gia sư và hủy lớp (Admin)

- **File draw.io (BCE):** [SEQ_05_3_1_Xem_Danh_Sach_Yeu_Cau_Doi_Gia_Su_Va_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_1_Xem_Danh_Sach_Yeu_Cau_Doi_Gia_Su_Va_Huy_Lop.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Yêu cầu Hủy / Đổi GS *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành lớp *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Yêu cầu<br/>Hủy / Đổi GS
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành lớp
    P0->>P1: Mở mục Quản lý lớp học → Yêu cầu Hủy / Đổi GS
    P1->>P2: Yêu cầu danh sách yêu cầu bảo hành ưu tiên Chờ xử lý
    P2->>P3: Truy vấn danh sách WarrantyClaim kèm trạng thái đối chứng của gia sư
    alt Có yêu cầu trong danh sách
        P3-->>P2: Trả về danh sách (làm nổi bật yêu cầu có Gia sư Phản đối)
        P2-->>P1: Hiển thị bảng yêu cầu bảo hành & bộ lọc trạng thái
    else 2.1 Không có yêu cầu nào đang chờ xử lý
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 93. UC-05.3.2: Xem đối soát buổi học và phản hồi gia sư trước phân xử

- **File draw.io (BCE):** [SEQ_05_3_2_Xem_Doi_Soat_Buoi_Hoc_Va_Phan_Hoi_Gia_Su.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_2_Xem_Doi_Soat_Buoi_Hoc_Va_Phan_Hoi_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Yêu cầu Hủy / Đổi GS *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành, Buổi học & Giao dịch *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Yêu cầu<br/>Hủy / Đổi GS
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành, Buổi<br/>học & Giao dịch
    P0->>P1: Mở chi tiết một yêu cầu Hủy / Đổi gia sư
    P1->>P2: Yêu cầu dữ liệu đối chiếu 2 bên & mức hoàn cọc gợi ý theo tỷ lệ
    P2->>P3: Tải lý do PH, đối chứng GS, tổng buổi đã xác nhận & tiền cọc gốc
    P3-->>P2: Trả về số liệu buổi học, tiền cọc gốc & phản hồi 2 bên
    P2->>P2: Tính mức hoàn cọc gợi ý theo tỷ lệ buổi chưa dạy trong tháng đầu (≤ cọc gốc)
    alt Yêu cầu đang Chờ xử lý
        P2-->>P1: Hiển thị bảng đối soát đầy đủ & 3 nút: Duyệt đổi GS / Đóng lớp / Hòa giải
    else 2.2 Yêu cầu đã được xử lý trước đó
        P2-->>P1: Hiển thị kết quả phân xử đã chốt ở chế độ chỉ đọc
    end
```

### 94. UC-05.3.3: Duyệt đổi gia sư mới (đóng lớp cũ, mở tuyển mới, Karma / Hoàn cọc)

- **File draw.io (BCE):** [SEQ_05_3_3_Duyet_Doi_Gia_Su_Moi.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_3_Duyet_Doi_Gia_Su_Moi.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Yêu cầu Hủy / Đổi GS *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Lớp, Yêu cầu, Karma & Hoàn cọc *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Yêu cầu<br/>Hủy / Đổi GS
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Lớp, Yêu cầu,<br/>Karma & Hoàn cọc
    P0->>P1: Chọn Duyệt đổi gia sư mới, nhập kết luận, mức trừ Karma / hoàn cọc tỷ lệ & xác nhận
    P1->>P2: Gửi phán quyết Duyệt đổi gia sư mới (Bước 3/3)
    P2->>P3: Kiểm tra đơn đang Chờ xử lý & số tiền hoàn cọc (nếu chọn) ≤ tiền cọc gốc
    P3-->>P2: Trả về kết quả kiểm tra hợp lệ
    alt Đủ điều kiện xử lý & số tiền hoàn ≤ cọc gốc
        P2->>P3: [«include»] Đóng lớp cũ (CLOSED), hủy mềm buổi tương lai & tự tạo Yêu cầu tìm GS mới
        opt 4.1 [«extend» Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ]
            P2->>P3: Nếu lỗi GS: trừ Karma theo mức phạt, nếu không lỗi & chọn hoàn: tạo Phiếu hoàn cọc tỷ lệ
        end
        P2->>P3: Đánh dấu đơn đã giải quyết, thông báo PH & GS, ghi Audit Log
        P3-->>P2: Xác nhận hoàn tất đổi gia sư
        P2-->>P1: Thông báo đã đóng lớp cũ & mở yêu cầu tuyển gia sư thay thế
    else 2.1 Số tiền hoàn cọc vượt cọc gốc hoặc 3.1 Yêu cầu đã giải quyết trước đó
        P2-->>P1: Chặn xử lý & báo lỗi tương ứng
    end
```

### 95. UC-05.3.4: Đóng kết thúc lớp học (CLOSED) & Xử lý Karma / Hoàn cọc tỷ lệ

- **File draw.io (BCE):** [SEQ_05_3_4_Dong_Ket_Thuc_Lop_Hoc_CLOSED.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_4_Dong_Ket_Thuc_Lop_Hoc_CLOSED.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Yêu cầu Hủy / Đổi GS *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Lớp, Buổi, Karma & Hoàn cọc *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Yêu cầu<br/>Hủy / Đổi GS
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Lớp, Buổi,<br/>Karma & Hoàn cọc
    P0->>P1: Chọn Đóng lớp học, nhập kết luận, tùy chọn trừ Karma / hoàn cọc tỷ lệ & xác nhận
    P1->>P2: Gửi quyết định đóng kết thúc lớp học (CLOSED)
    P2->>P3: Kiểm tra lớp chưa đóng & số tiền hoàn cọc (nếu có) ≤ cọc gốc
    P3-->>P2: Trả về trạng thái hợp lệ
    alt Lớp đang hoạt động & số tiền hoàn ≤ tiền cọc gốc
        P2->>P3: Chuyển lớp sang CLOSED, hủy mềm các buổi Đã lên lịch tương lai & đóng đơn bảo hành
        opt 4.1 [«extend» Trừ điểm Karma hoặc lập phiếu hoàn cọc tỷ lệ]
            P2->>P3: Áp dụng trừ Karma (nếu lỗi GS) hoặc lập Phiếu hoàn cọc tỷ lệ chưa dạy
        end
        P2->>P3: Gửi thông báo tới Phụ huynh & Gia sư, ghi Audit Log
        P3-->>P2: Xác nhận đóng lớp hoàn tất
        P2-->>P1: Thông báo đã đóng kết thúc lớp học thành công
    else 2.1 Tiền hoàn vượt cọc gốc hoặc 2.2 Lớp đã ở trạng thái CLOSED trước đó
        P2-->>P1: Chặn thao tác & hiển thị thông báo lỗi
    end
```

### 96. UC-05.3.5: Hòa giải giữ lớp tiếp tục hoạt động

- **File draw.io (BCE):** [SEQ_05_3_5_Hoa_Giai_Giu_Lop_Tiep_Tuc_Hoat_Dong.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_5_Hoa_Giai_Giu_Lop_Tiep_Tuc_Hoat_Dong.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Yêu cầu Hủy / Đổi GS *(View (Boundary))* → Controller Tài chính & BH *(Controller)* → DB Bảo hành, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Yêu cầu<br/>Hủy / Đổi GS
    participant P2 as Controller<br/>Tài chính & BH
    participant P3 as DB Bảo hành, TB<br/>& Audit Log
    P0->>P1: Bấm Hòa giải giữ lớp, nhập ghi chú kết quả trao đổi 2 bên & xác nhận
    P1->>P2: Gửi quyết định hòa giải giữ nguyên lớp hoạt động
    P2->>P2: Kiểm tra ghi chú hòa giải không bỏ trống
    alt Có ghi chú hòa giải & yêu cầu đang Chờ xử lý
        P2->>P3: Đóng yêu cầu theo hướng hòa giải, giữ lớp ACTIVE, thông báo 2 bên & ghi Audit Log
        P3-->>P2: Xác nhận hoàn tất
        P2-->>P1: Thông báo đã hòa giải thành công, lớp tiếp tục học bình thường
    else 1.1 Bỏ trống ghi chú hòa giải
        P2-->>P1: Nhắc nhập ghi chú kết quả trao đổi để lưu hồ sơ
    end
```

### 97. UC-05.4.1: Xem danh sách đánh giá chất lượng & Lọc (Admin)

- **File draw.io (BCE):** [SEQ_05_4_1_Xem_Danh_Sach_Danh_Gia_Chat_Luong_Admin.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_1_Xem_Danh_Sach_Danh_Gia_Chat_Luong_Admin.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đánh giá Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đánh giá<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá
    P0->>P1: Mở mục Đánh giá & Khiếu nại → Đánh giá phụ huynh
    P1->>P2: Yêu cầu danh sách toàn bộ đánh giá (gồm cả đánh giá đang ẩn)
    P2->>P3: Truy vấn đánh giá kèm sao, lịch sử sửa, trạng thái Ẩn/Hiện, Ghim & phản hồi
    P3-->>P2: Trả về danh sách đánh giá
    P2-->>P1: Hiển thị bảng kiểm duyệt đánh giá
    opt 3.1 [«extend» Lọc đánh giá theo số sao và trạng thái]
        P0->>P1: Lọc theo số sao (1★–5★), Ẩn/Hiện hoặc Đang ghim
        P1->>P2: Gửi bộ lọc danh sách đánh giá
        P2->>P3: Truy vấn đánh giá khớp tiêu chí
        alt Có kết quả
            P3-->>P2: Trả về danh sách lọc
            P2-->>P1: Cập nhật bảng đánh giá
        else 2.1 Không có đánh giá nào khớp bộ lọc
            P3-->>P2: Trả về rỗng
            P2-->>P1: Hiển thị trạng thái trống
        end
    end
```

### 98. UC-05.4.2: Ẩn hoặc hiện đánh giá & Tính lại điểm trung bình gia sư

- **File draw.io (BCE):** [SEQ_05_4_2_An_Hoac_Hien_Danh_Gia.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_2_An_Hoac_Hien_Danh_Gia.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đánh giá Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá, GS & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đánh giá<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá, GS<br/>& Audit Log
    P0->>P1: Bấm nút chuyển đổi Ẩn/Hiện trên một đánh giá và xác nhận
    P1->>P2: Gửi yêu cầu đảo trạng thái hiển thị của đánh giá
    P2->>P3: Kiểm tra tồn tại bản ghi đánh giá
    P3-->>P2: Trả về bản ghi đánh giá
    alt Đánh giá tồn tại
        P2->>P3: Đảo trạng thái Ẩn/Hiện (nếu ẩn đồng thời gỡ cờ Ghim trang chủ)
        P2->>P3: [«include»] Tính lại điểm đánh giá trung bình gia sư trên các đánh giá đang hiện & ghi Audit Log
        P3-->>P2: Trả về trạng thái mới & điểm sao trung bình vừa tính lại
        P2-->>P1: Cập nhật trạng thái hiển thị & điểm trung bình trên giao diện
    else 2.1 Đánh giá không tồn tại
        P2-->>P1: Báo lỗi không tìm thấy bản ghi
    end
```

### 99. UC-05.4.3: Ghim hoặc bỏ ghim đánh giá lên trang chủ

- **File draw.io (BCE):** [SEQ_05_4_3_Ghim_Hoac_Bo_Ghim_Danh_Gia_Len_Trang_Chu.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_3_Ghim_Hoac_Bo_Ghim_Danh_Gia_Len_Trang_Chu.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đánh giá Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đánh giá<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá &<br/>Audit Log
    P0->>P1: Bấm nút Ghim trang chủ (hoặc Bỏ ghim) tại đánh giá mong muốn
    P1->>P2: Gửi yêu cầu thay đổi trạng thái ghim nổi bật
    P2->>P3: Kiểm tra đánh giá đang ở trạng thái Hiển thị công khai
    P3-->>P2: Trả về trạng thái hiển thị của đánh giá
    alt Đánh giá đang hiển thị công khai (hoặc thao tác Bỏ ghim)
        P2->>P3: Cập nhật cờ Ghim trang chủ & ghi Audit Log
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Cập nhật trạng thái ghim (phản ánh ngay lên trang chủ)
    else 2.1 Cố ghim một đánh giá đang bị ẩn
        P2-->>P1: Chặn thao tác & yêu cầu bật Hiển thị trước
    end
```

### 100. UC-05.4.4: Gửi phản hồi đánh giá phụ huynh

- **File draw.io (BCE):** [SEQ_05_4_4_Gui_Phan_Hoi_Danh_Gia_Phu_Huynh.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_4_Gui_Phan_Hoi_Danh_Gia_Phu_Huynh.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Đánh giá Phụ huynh *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Đánh giá, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Đánh giá<br/>Phụ huynh
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Đánh giá, TB<br/>& Audit Log
    P0->>P1: Bấm Phản hồi trên đánh giá, nhập nội dung trả lời & bấm Gửi phản hồi
    P1->>P2: Gửi nội dung phản hồi chính thức của trung tâm
    P2->>P2: Kiểm tra nội dung phản hồi không để trống
    alt Nội dung phản hồi hợp lệ
        P2->>P3: Lưu nội dung phản hồi kèm thời gian, thông báo Phụ huynh & ghi Audit Log
        P3-->>P2: Xác nhận lưu phản hồi
        P2-->>P1: Hiển thị nội dung phản hồi bên dưới đánh giá
    else 4.1 Để trống nội dung phản hồi
        P2-->>P1: Báo lỗi yêu cầu nhập nội dung phản hồi
    end
```

### 101. UC-05.5.1: Xem danh sách buổi học đang khiếu nại

- **File draw.io (BCE):** [SEQ_05_5_1_Xem_Danh_Sach_Buoi_Hoc_Dang_Khieu_Nai.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_1_Xem_Danh_Sach_Buoi_Hoc_Dang_Khieu_Nai.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Khiếu nại Ca dạy *(View (Boundary))* → Controller Buổi học *(Controller)* → DB Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Khiếu nại<br/>Ca dạy
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB Buổi học
    P0->>P1: Mở mục Đánh giá & Khiếu nại → Khiếu nại ca dạy
    P1->>P2: Yêu cầu danh sách các buổi học đang ở trạng thái Khiếu nại
    P2->>P3: Truy vấn buổi học DISPUTED sắp xếp theo thời gian phát sinh
    alt Có buổi học đang khiếu nại
        P3-->>P2: Trả về danh sách buổi khiếu nại (lớp, PH, GS, lý do tóm tắt)
        P2-->>P1: Hiển thị danh sách ưu tiên xử lý khiếu nại
    else 2.1 Không có khiếu nại tồn đọng hoặc 2.2 Lỗi tải dữ liệu
        P2-->>P1: Hiển thị trạng thái trống / thông báo thử lại
    end
```

### 102. UC-05.5.2: Xem chi tiết lý do khiếu nại và nhật ký buổi học

- **File draw.io (BCE):** [SEQ_05_5_2_Xem_Chi_Tiet_Ly_Do_Va_Nhat_Ky_Buoi_Hoc.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_2_Xem_Chi_Tiet_Ly_Do_Va_Nhat_Ky_Buoi_Hoc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Khiếu nại Ca dạy *(View (Boundary))* → Controller Buổi học *(Controller)* → DB Buổi học & Lớp học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Khiếu nại<br/>Ca dạy
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB Buổi học &<br/>Lớp học
    P0->>P1: Mở chi tiết một buổi học bị khiếu nại
    P1->>P2: Tải giờ dự kiến, giờ điểm danh thực tế, nhật ký bài học & lý do khiếu nại PH
    P2->>P3: Truy vấn thông tin đối chứng hai chiều của buổi học
    P3-->>P2: Trả về đầy đủ căn cứ đối chiếu & trạng thái buổi
    alt Đang ở trạng thái Khiếu nại
        P2-->>P1: Hiển thị căn cứ 2 bên & 2 nút phán quyết: Công nhận hợp lệ / Hủy do lỗi GS
    else 2.1 Khiếu nại đã được Quản trị viên khác phân xử trước đó
        P2-->>P1: Hiển thị kết quả phân xử đã chốt ở chế độ chỉ đọc
    end
```

### 103. UC-05.5.3: Phân xử công nhận buổi học hợp lệ

- **File draw.io (BCE):** [SEQ_05_5_3_Phan_Xu_Cong_Nhan_Buoi_Hoc_Hop_Le.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_3_Phan_Xu_Cong_Nhan_Buoi_Hoc_Hop_Le.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Khiếu nại Ca dạy *(View (Boundary))* → Controller Buổi học *(Controller)* → DB Buổi học, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Khiếu nại<br/>Ca dạy
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB Buổi học, TB<br/>& Audit Log
    P0->>P1: Bấm Công nhận buổi học hợp lệ, nhập ghi chú kết luận & xác nhận
    P1->>P2: Gửi phán quyết công nhận buổi dạy hợp lệ
    P2->>P3: Kiểm tra buổi học vẫn đang ở trạng thái Khiếu nại
    P3-->>P2: Trả về trạng thái hiện tại
    alt Đang ở trạng thái Khiếu nại
        P2->>P3: Chuyển sang Đã xác nhận (tính học phí tháng, không trừ Karma), thông báo 2 bên & ghi Audit Log
        P3-->>P2: Xác nhận lưu phán quyết
        P2-->>P1: Thông báo công nhận buổi học hợp lệ thành công
    else 2.1 Khiếu nại đã được xử lý trước đó
        P2-->>P1: Báo xung đột trạng thái & không xử lý lặp
    end
```

### 104. UC-05.5.4: Phân xử hủy buổi học do lỗi gia sư (-10 điểm Karma)

- **File draw.io (BCE):** [SEQ_05_5_4_Phan_Xu_Huy_Buoi_Hoc_Do_Loi_Gia_Su.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_4_Phan_Xu_Huy_Buoi_Hoc_Do_Loi_Gia_Su.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Khiếu nại Ca dạy *(View (Boundary))* → Controller Buổi học *(Controller)* → DB Buổi học, KarmaLog & Audit *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Khiếu nại<br/>Ca dạy
    participant P2 as Controller<br/>Buổi học
    participant P3 as DB Buổi học,<br/>KarmaLog & Audit
    P0->>P1: Bấm Hủy buổi học do lỗi gia sư, nhập kết luận chi tiết & xác nhận
    P1->>P2: Gửi phán quyết hủy buổi học do lỗi gia sư
    P2->>P3: Kiểm tra buổi đang Khiếu nại & ghi chú kết luận không bỏ trống
    P3-->>P2: Trả về trạng thái hợp lệ
    alt Hợp lệ (đang Khiếu nại & có lý do xử phạt)
        P2->>P3: Chuyển buổi học sang Đã hủy (không tính học phí tháng)
        P2->>P3: [«include»] Trừ -10 điểm tín nhiệm Karma của gia sư & ghi KarmaLog
        opt 4.1 Điểm Karma sau khi trừ rơi xuống dưới 40
            P2->>P2: Áp dụng tự động trạng thái tạm khóa nhận lớp mới cho gia sư
        end
        P2->>P3: Gửi thông báo tới PH & GS, ghi Audit Log
        P3-->>P2: Xác nhận lưu phán quyết
        P2-->>P1: Thông báo đã hủy buổi học & trừ 10 điểm Karma gia sư
    else 2.1 Khiếu nại đã xử lý trước đó hoặc 2.2 Bỏ trống kết luận phân xử
        P2-->>P1: Chặn xác nhận & báo lỗi tương ứng
    end
```

---

# PHẦN 6: PHÂN HỆ 06 — QUẢN LÝ TÀI CHÍNH, KÝ QUỸ VÀ HOÀN CỌC (13 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/_Tong_Hop_06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc.drawio)

### 105. UC-06.0.1: Xem bảng đối soát học phí tháng (Phụ huynh)

- **File draw.io (BCE):** [SEQ_06_0_1_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_PH.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_0_Doi_Soat_Hoc_Phi_Thang_PH/SEQ_06_0_1_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_PH.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → View Đối soát Học phí tháng *(View (Boundary))* → Controller Buổi học & TC *(Controller)* → DB Buổi học & Lớp học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    participant P1 as View Đối soát<br/>Học phí tháng
    participant P2 as Controller<br/>Buổi học & TC
    participant P3 as DB Buổi học &<br/>Lớp học
    P0->>P1: Mở mục Tổng hợp học phí tháng & chọn Tháng/Năm cần đối soát
    P1->>P2: Yêu cầu bảng tổng hợp học phí tháng theo từng lớp của gia đình
    P2->>P3: Truy vấn các buổi trạng thái Đã xác nhận trong kỳ & đơn giá từng lớp
    alt Có buổi học đã xác nhận trong tháng
        P3-->>P2: Trả về số buổi xác nhận, đơn giá/buổi & tổng tiền từng lớp
        P2-->>P1: Hiển thị bảng đối soát học phí tháng để thanh toán trực tiếp cho GS
    else 2.1 Tháng chọn chưa có buổi nào được xác nhận
        P3-->>P2: Trả về tổng = 0 & danh sách rỗng
        P2-->>P1: Hiển thị tổng bằng 0 và danh sách trống
    end
```

### 106. UC-06.1.1: Theo dõi trạng thái tiền cọc và lịch sử giao dịch (Gia sư)

- **File draw.io (BCE):** [SEQ_06_1_1_Theo_Doi_Trang_Thai_Tien_Coc_Va_Lich_Su_Giao_Dich.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_1_Theo_Doi_Trang_Thai_Tien_Coc_Va_Lich_Su_Giao_Dich.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Tiền cọc & Lịch sử ví *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Giao dịch Ký quỹ *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Tiền cọc<br/>& Lịch sử ví
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Giao dịch<br/>Ký quỹ
    P0->>P1: Mở mục Tiền cọc & Lịch sử ví (có thể lọc theo loại Nộp / Hoàn cọc)
    P1->>P2: Yêu cầu tổng quan ký quỹ & sổ lịch sử giao dịch của gia sư
    P2->>P3: Truy vấn các giao dịch ký quỹ, hoàn cọc, tịch thu mới nhất
    alt Có lịch sử giao dịch ký quỹ
        P3-->>P2: Trả về tổng tiền cọc, tổng đã hoàn & chi tiết từng giao dịch
        P2-->>P1: Hiển thị thẻ tổng hợp và bảng lịch sử giao dịch
    else 2.1 Gia sư chưa phát sinh giao dịch ký quỹ nào
        P3-->>P2: Trả về danh sách rỗng
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 107. UC-06.1.2: Xem danh sách và biên lai phiếu hoàn cọc (Gia sư)

- **File draw.io (BCE):** [SEQ_06_1_2_Xem_Danh_Sach_Va_Bien_Lai_Phieu_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_2_Xem_Danh_Sach_Va_Bien_Lai_Phieu_Hoan_Coc.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Phiếu Hoàn cọc GS *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Phiếu Hoàn cọc & TK NH *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Phiếu<br/>Hoàn cọc GS
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Phiếu Hoàn<br/>cọc & TK NH
    P0->>P1: Mở mục Phiếu hoàn cọc và chọn xem chi tiết phiếu
    P1->>P2: Yêu cầu danh sách phiếu hoàn cọc, đồng hồ SLA 72h & ảnh chứng từ Admin
    P2->>P3: Truy vấn phiếu hoàn cọc của gia sư & kiểm tra tài khoản ngân hàng mặc định
    alt Có phiếu hoàn cọc
        P3-->>P2: Trả về phiếu hoàn cọc (số tiền, lý do, ảnh biên lai, hạn SLA 72h)
        P2-->>P1: Hiển thị chi tiết phiếu & cảnh báo nếu gia sư chưa liên kết TK ngân hàng
    else 2.1 Gia sư chưa phát sinh phiếu hoàn cọc nào
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị trạng thái trống
    end
```

### 108. UC-06.1.3: Xác nhận đã nhận tiền hoàn cọc hoặc Khiếu nại chưa nhận tiền

- **File draw.io (BCE):** [SEQ_06_1_3_Xac_Nhan_Da_Nhan_Tien_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_3_Xac_Nhan_Da_Nhan_Tien_Hoan_Coc.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Phiếu Hoàn cọc GS *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Phiếu Hoàn cọc & Thông báo *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Phiếu<br/>Hoàn cọc GS
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Phiếu Hoàn<br/>cọc & Thông báo
    P0->>P1: Kiểm tra tài khoản ngân hàng & đối chiếu ảnh chứng từ chuyển khoản Admin gửi
    alt Đã nhận đủ tiền hoàn cọc
        P0->>P1: Bấm Xác nhận đã nhận tiền và xác nhận hộp thoại
        P1->>P2: Gửi xác nhận đã nhận tiền hoàn cọc
        P2->>P3: Kiểm tra phiếu đang Đã chuyển khoản (chưa quá SLA 72h tự động chốt)
        P3-->>P2: Trả về trạng thái hợp lệ
        alt Hợp lệ (đang ở trạng thái Đã chuyển khoản)
            P2->>P3: Chuyển phiếu sang Hoàn tất, lưu thời điểm & thông báo Admin
            P3-->>P2: Xác nhận hoàn tất
            P2-->>P1: Thông báo đóng phiếu hoàn cọc thành công
        else 4.1 Phiếu đã quá 72 giờ và tự động hoàn tất trước đó
            P2-->>P1: Thông báo phiếu đã hoàn tất trước đó
        end
    else 3.1 [«extend» Khiếu nại chưa nhận tiền hoàn cọc]
        P0->>P1: Bấm Khiếu nại chưa nhận tiền & nhập lý do chi tiết
        P1->>P2: Gửi khiếu nại phiếu hoàn cọc
        alt Có lý do cụ thể
            P2->>P3: Chuyển phiếu sang Đang khiếu nại (dừng SLA 72h) & cảnh báo khẩn Admin
            P3-->>P2: Xác nhận ghi nhận khiếu nại
            P2-->>P1: Thông báo đã gửi khiếu nại tới Quản trị viên đối soát lại
        else 3.2 Bỏ trống lý do khiếu nại
            P2-->>P1: Yêu cầu nhập rõ lý do chưa nhận được tiền
        end
    end
```

### 109. UC-06.1.4: Xem bảng đối soát thu nhập tháng (Gia sư)

- **File draw.io (BCE):** [SEQ_06_1_4_Xem_Bang_Doi_Soat_Thu_Nhap_Thang_GS.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_4_Xem_Bang_Doi_Soat_Thu_Nhap_Thang_GS.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → View Đối soát Thu nhập tháng *(View (Boundary))* → Controller Buổi học & TC *(Controller)* → DB Buổi học & Lớp dạy *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    participant P1 as View Đối soát<br/>Thu nhập tháng
    participant P2 as Controller<br/>Buổi học & TC
    participant P3 as DB Buổi học &<br/>Lớp dạy
    P0->>P1: Mở mục Đối soát thu nhập tháng & chọn Tháng/Năm cần tra cứu
    P1->>P2: Yêu cầu bảng kê thu nhập từ các buổi dạy đã xác nhận trong tháng
    P2->>P3: Tổng hợp số buổi Đã xác nhận & học phí/buổi theo từng lớp gia sư dạy
    alt Có buổi dạy đã xác nhận trong tháng
        P3-->>P2: Trả về bảng đối soát thu nhập khớp 100% với bảng của Phụ huynh
        P2-->>P1: Hiển thị tổng thu nhập tháng & chi tiết theo từng lớp
    else 2.1 Tháng chọn chưa có buổi dạy nào xác nhận
        P3-->>P2: Trả về tổng thu nhập = 0
        P2-->>P1: Hiển thị tổng bằng 0 và danh sách trống
    end
```

### 110. UC-06.2.1: Xem báo cáo tổng hợp doanh thu ký quỹ & Xuất CSV

- **File draw.io (BCE):** [SEQ_06_2_1_Xem_Bao_Cao_Tong_Hop_Doanh_Thu_Ky_Quy.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_1_Xem_Bao_Cao_Tong_Hop_Doanh_Thu_Ky_Quy.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Báo cáo & Ký quỹ *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Giao dịch Ký quỹ *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Báo cáo<br/>& Ký quỹ
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Giao dịch<br/>Ký quỹ
    P0->>P1: Mở mục Báo cáo & Ký quỹ và chọn khoảng thời gian phân tích
    P1->>P2: Yêu cầu tổng hợp thu cọc, hoàn cọc, tịch thu cọc & doanh thu ký quỹ ròng
    P2->>P3: Tổng hợp giao dịch ký quỹ theo kỳ báo cáo
    P3-->>P2: Trả về các chỉ số tài chính & chuỗi biến động theo tháng
    P2-->>P1: Hiển thị thẻ chỉ số & biểu đồ dòng tiền ký quỹ
    opt 4.1 [«extend» Xuất báo cáo tài chính định dạng CSV]
        P0->>P1: Bấm nút Xuất CSV
        P1->>P2: Yêu cầu kết xuất dữ liệu giao dịch tài chính theo bộ lọc hiện hành
        P2->>P2: Định dạng dữ liệu báo cáo sang chuẩn tệp CSV
        P2-->>P1: Trả về tệp CSV tải xuống máy tính
    end
```

### 111. UC-06.2.2: Tra cứu sổ chi tiết giao dịch ký quỹ

- **File draw.io (BCE):** [SEQ_06_2_2_Tra_Cuu_So_Chi_Tiet_Giao_Dich_Ky_Quy.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_2_Tra_Cuu_So_Chi_Tiet_Giao_Dich_Ky_Quy.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Báo cáo & Ký quỹ *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Giao dịch Ký quỹ *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Báo cáo<br/>& Ký quỹ
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Giao dịch<br/>Ký quỹ
    P0->>P1: Mở tab Sổ giao dịch ký quỹ, lọc loại giao dịch / tìm theo gia sư hoặc mã lớp
    P1->>P2: Gửi truy vấn sổ chi tiết giao dịch ký quỹ
    P2->>P3: Truy vấn các dòng giao dịch khớp bộ lọc (mới nhất lên đầu)
    alt Có dòng giao dịch khớp
        P3-->>P2: Trả về danh sách giao dịch kèm mã tham chiếu & liên kết lớp/phiếu
        P2-->>P1: Hiển thị sổ chi tiết giao dịch ký quỹ
    else 4.1 Không có giao dịch nào phù hợp điều kiện lọc
        P3-->>P2: Trả về danh sách rỗng
        P2-->>P1: Hiển thị bảng trống
    end
```

### 112. UC-06.2.3: Xem bảng đối soát học phí tháng theo lớp (Admin)

- **File draw.io (BCE):** [SEQ_06_2_3_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_Theo_Lop.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_3_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_Theo_Lop.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Báo cáo & Ký quỹ *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Lớp học & Buổi học *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Báo cáo<br/>& Ký quỹ
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Lớp học &<br/>Buổi học
    P0->>P1: Mở tab Đối soát học phí tháng, chọn Tháng/Năm (hoặc tìm lớp/gia sư)
    P1->>P2: Yêu cầu bảng đối soát buổi Đã xác nhận toàn hệ thống theo kỳ
    P2->>P3: Tổng hợp số buổi Đã xác nhận & tổng học phí tháng cho từng lớp
    alt Có dữ liệu buổi xác nhận trong kỳ
        P3-->>P2: Trả về bảng đối soát thống nhất 3 bên (Admin / PH / GS)
        P2-->>P1: Hiển thị bảng kê học phí tháng theo từng lớp
    else 2.1 Tháng chọn chưa có buổi nào xác nhận
        P3-->>P2: Trả về danh sách trống
        P2-->>P1: Hiển thị bảng trống
    end
```

### 113. UC-06.2.4: Cấu hình tài khoản ngân hàng nhận cọc & Xem trước VietQR

- **File draw.io (BCE):** [SEQ_06_2_4_Cau_Hinh_Tai_Khoan_Ngan_Hang_Nhan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_4_Cau_Hinh_Tai_Khoan_Ngan_Hang_Nhan_Coc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Cấu hình TK Nhận cọc *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Cấu hình & Audit Log *(DB (Entity))* → VietQR *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Cấu hình<br/>TK Nhận cọc
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Cấu hình<br/>& Audit Log
    participant P4 as «external» VietQR
    P0->>P1: Nhập / chỉnh sửa Mã ngân hàng, Số tài khoản & Tên chủ tài khoản trung tâm
    P1->>P4: [«include»] Tạo ảnh mã VietQR xem trước từ thông tin ngân hàng vừa nhập
    P4-->>P1: Trả về ảnh mã VietQR xem trước để Quản trị viên quét kiểm tra
    P0->>P1: Bấm Lưu cấu hình ngân hàng
    P1->>P2: Gửi cấu hình tài khoản ngân hàng nhận cọc
    P2->>P2: Kiểm tra đủ Mã ngân hàng, Số tài khoản & Tên chủ tài khoản
    alt Thông tin ngân hàng đầy đủ & hợp lệ
        P2->>P3: Lưu cấu hình tài khoản nhận cọc vào SystemSetting & ghi Audit Log
        P3-->>P2: Xác nhận lưu thành công
        P2-->>P1: Thông báo cập nhật thành công (áp dụng ngay cho mọi mã QR nộp cọc mới)
    else 4.1 Thiếu ngân hàng, số tài khoản hoặc tên chủ tài khoản
        P2-->>P1: Báo lỗi yêu cầu nhập đầy đủ thông tin bắt buộc
    end
```

### 114. UC-06.3.1: Xem danh sách & chi tiết phiếu hoàn cọc (Admin)

- **File draw.io (BCE):** [SEQ_06_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Phieu_Hoan_Coc_Admin.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Phieu_Hoan_Coc_Admin.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Phiếu Hoàn cọc Admin *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Phiếu Hoàn cọc & TK NH GS *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Phiếu<br/>Hoàn cọc Admin
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Phiếu Hoàn<br/>cọc & TK NH GS
    P0->>P1: Mở mục Phiếu hoàn cọc (có thể lọc theo trạng thái / lý do hoàn)
    P1->>P2: Yêu cầu danh sách phiếu hoàn cọc ưu tiên Chờ chuyển & Đang khiếu nại
    P2->>P3: Truy vấn danh sách phiếu & giải mã STK ngân hàng mặc định của gia sư
    P3-->>P2: Trả về danh sách phiếu hoàn cọc & thông tin ngân hàng nhận tiền
    P2-->>P1: Hiển thị danh sách phiếu & chi tiết biên lai / lịch sử khiếu nại
    opt 4.1 Gia sư chưa liên kết tài khoản ngân hàng mặc định
        P1->>P1: Hiển thị cảnh báo nhắc gia sư cập nhật tài khoản nhận tiền
    end
```

### 115. UC-06.3.2: Xác nhận chuyển khoản hoàn cọc (VietQR + biên lai + SLA 72h)

- **File draw.io (BCE):** [SEQ_06_3_2_Xac_Nhan_Chuyen_Khoan_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_2_Xac_Nhan_Chuyen_Khoan_Hoan_Coc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Phiếu Hoàn cọc Admin *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Phiếu Hoàn, TB & Audit Log *(DB (Entity))* → VietQR *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Phiếu<br/>Hoàn cọc Admin
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Phiếu Hoàn,<br/>TB & Audit Log
    participant P4 as «external» VietQR
    P0->>P1: Mở hộp thoại xử lý chuyển khoản trên phiếu ở trạng thái Chờ chuyển khoản
    P1->>P4: [«include»] Sinh mã VietQR hoàn tiền điền sẵn STK gia sư, số tiền & nội dung
    P4-->>P1: Trả về mã VietQR hoàn tiền chính xác
    P0->>P1: Quét QR chuyển khoản thực tế, tải ảnh biên lai & bấm Xác nhận đã chuyển khoản
    P1->>P2: Gửi xác nhận chuyển khoản kèm ảnh biên lai (và mã tham chiếu tùy chọn)
    P2->>P3: Kiểm tra có ảnh biên lai hợp lệ & phiếu vẫn đang Chờ chuyển khoản
    P3-->>P2: Trả về trạng thái hợp lệ
    alt Có ảnh chứng từ & phiếu đang Chờ chuyển khoản
        P2->>P3: Lưu biên lai, chuyển sang Đã chuyển khoản (bắt đầu SLA 72h), thông báo GS & ghi Audit Log
        P3-->>P2: Xác nhận cập nhật thành công
        P2-->>P1: Thông báo đã gửi biên lai hoàn cọc chờ gia sư xác nhận trong 72h
    else 4.1 Chưa tải ảnh biên lai hoặc 4.2 Phiếu không còn Chờ chuyển khoản
        P2-->>P1: Chặn xác nhận & báo lỗi tương ứng
    end
```

### 116. UC-06.3.3: Giải quyết khiếu nại hoàn cọc (Chốt hoàn tất / Mở lại chờ CK)

- **File draw.io (BCE):** [SEQ_06_3_3_Giai_Quyet_Khieu_Nai_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_3_Giai_Quyet_Khieu_Nai_Hoan_Coc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Phiếu Hoàn cọc Admin *(View (Boundary))* → Controller Tài chính *(Controller)* → DB Phiếu Hoàn, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Phiếu<br/>Hoàn cọc Admin
    participant P2 as Controller<br/>Tài chính
    participant P3 as DB Phiếu Hoàn,<br/>TB & Audit Log
    P0->>P1: Mở phiếu Đang khiếu nại, xem lý do gia sư & đối chiếu lại sao kê ngân hàng
    alt Chốt Hoàn tất (sao kê xác minh đã chuyển đủ và đúng)
        P0->>P1: Nhập kết luận xác minh & bấm Chốt hoàn tất
        P1->>P2: Gửi kết luận giải quyết khiếu nại hoàn cọc
        alt Có kết luận rõ ràng
            P2->>P3: Chuyển phiếu sang Hoàn tất, lưu kết luận, thông báo GS & ghi Audit Log
            P3-->>P2: Xác nhận lưu thành công
            P2-->>P1: Thông báo đã giải quyết & đóng phiếu hoàn cọc
        else 3.2 Bỏ trống nội dung kết luận xử lý
            P2-->>P1: Yêu cầu nhập kết luận rõ ràng trước khi xác nhận
        end
    else 3.1 [«extend» Mở lại trạng thái chờ chuyển khoản] (giao dịch lỗi / chuyển thiếu)
        P0->>P1: Nhập ghi chú lý do & bấm Mở lại Chờ chuyển khoản
        P1->>P2: Gửi yêu cầu mở lại phiếu sang Chờ chuyển khoản
        P2->>P3: Đặt lại trạng thái Chờ chuyển khoản để thực hiện chuyển lại, thông báo GS & ghi Audit Log
        P3-->>P2: Xác nhận mở lại thành công
        P2-->>P1: Chuyển phiếu về hàng đợi Chờ chuyển khoản (UC-06.3.2)
    end
```

### 117. UC-06.3.4: Kích hoạt tự động hoàn tất phiếu hoàn cọc quá 72 giờ (SLA 72h)

- **File draw.io (BCE):** [SEQ_06_3_4_Kich_Hoat_Tu_Dong_Hoan_Tat_Phieu_Qua_72_Gio.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_4_Kich_Hoat_Tu_Dong_Hoan_Tat_Phieu_Qua_72_Gio.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Phiếu Hoàn cọc Admin *(View (Boundary))* → Controller Tài chính & SLA *(Controller)* → DB Phiếu Hoàn, TB & Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Phiếu<br/>Hoàn cọc Admin
    participant P2 as Controller<br/>Tài chính & SLA
    participant P3 as DB Phiếu Hoàn,<br/>TB & Audit Log
    P0->>P1: Bấm nút Tự động hoàn tất phiếu quá 72h và xác nhận
    P1->>P2: Kích hoạt tác vụ quét SLA 72 giờ cho phiếu Đã chuyển khoản
    P2->>P3: Truy vấn các phiếu trạng thái Đã chuyển khoản quá 72 giờ (bỏ qua Đang khiếu nại & Chờ CK)
    P3-->>P2: Trả về danh sách phiếu đủ điều kiện chốt tự động
    alt Có phiếu hoàn cọc quá hạn 72 giờ không khiếu nại
        P2->>P3: Chuyển sang Hoàn tất, gửi thông báo gia sư & ghi Audit Log
        P3-->>P2: Trả về số phiếu vừa đóng tự động
        P2-->>P1: Hiển thị báo cáo số lượng phiếu đã tự động hoàn tất
    else 2.1 Không có phiếu nào quá hạn 72 giờ
        P2-->>P1: Thông báo có 0 phiếu cần xử lý
    end
```

---

# PHẦN 7: PHÂN HỆ 07 — QUẢN LÝ ĐIỀU HÀNH VÀ NHẬT KÝ HỆ THỐNG (5 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_07_Dieu_Hanh_Va_Nhat_Ky.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/_Tong_Hop_07_Dieu_Hanh_Va_Nhat_Ky.drawio)

### 118. UC-07.1.1: Xem chỉ số KPI điều hành tổng quan

- **File draw.io (BCE):** [SEQ_07_1_1_Xem_Chi_So_KPI_Dieu_Hanh_Tong_Quan.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_1_Tong_Quan_Va_Suc_Khoe_Lop/SEQ_07_1_1_Xem_Chi_So_KPI_Dieu_Hanh_Tong_Quan.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Tổng quan Điều hành *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Toàn hệ thống *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Tổng quan<br/>Điều hành
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Toàn hệ thống
    P0->>P1: Mở mục Tổng quan điều hành (hoặc bấm Làm mới số liệu)
    P1->>P2: Yêu cầu bộ chỉ số KPI vận hành thời gian thực
    P2->>P3: Tổng hợp số người dùng, KYC chờ duyệt, yêu cầu chờ ghép, lớp học, khiếu nại & hoàn cọc
    alt Tải dữ liệu thành công
        P3-->>P2: Trả về bộ chỉ số KPI thời gian thực
        P2-->>P1: Hiển thị thẻ KPI & lối tắt đi nhanh tới các đầu việc tồn đọng
    else 2.1 Lỗi kết nối tải số liệu
        P3-->>P2: Báo lỗi kết nối
        P2-->>P1: Hiển thị thông báo lỗi & nút thử lại
    end
```

### 119. UC-07.1.2: Xem biểu đồ xu hướng và phễu ghép lớp

- **File draw.io (BCE):** [SEQ_07_1_2_Xem_Bieu_Do_Xu_Huong_Va_Pheu_Ghep_Lop.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_1_Tong_Quan_Va_Suc_Khoe_Lop/SEQ_07_1_2_Xem_Bieu_Do_Xu_Huong_Va_Pheu_Ghep_Lop.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Tổng quan Điều hành *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Yêu cầu, Lớp & Giao dịch *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Tổng quan<br/>Điều hành
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Yêu cầu, Lớp<br/>& Giao dịch
    P0->>P1: Xem khu vực biểu đồ & chọn khoảng thời gian thống kê (tuần / tháng / quý)
    P1->>P2: Yêu cầu số liệu xu hướng & phễu chuyển đổi ghép lớp theo kỳ
    P2->>P3: Tổng hợp số lượng theo từng giai đoạn (Yêu cầu → Đăng tuyển → Cọc → Dạy thử → Mở lớp)
    alt Có dữ liệu trong kỳ chọn
        P3-->>P2: Trả về dữ liệu chuỗi thời gian & tỷ lệ chuyển đổi từng bước phễu
        P2-->>P1: Vẽ biểu đồ xu hướng & biểu đồ phễu ghép lớp trực quan
    else 2.1 Giai đoạn chọn chưa phát sinh dữ liệu
        P3-->>P2: Trả về chuỗi dữ liệu mức 0
        P2-->>P1: Hiển thị biểu đồ mức 0 rõ ràng
    end
```

### 120. UC-07.1.3: Giám sát cảnh báo sức khỏe lớp học (Xanh / Vàng / Đỏ)

- **File draw.io (BCE):** [SEQ_07_1_3_Giam_Sat_Canh_Bao_Suc_Khoe_Lop_Hoc.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_1_Tong_Quan_Va_Suc_Khoe_Lop/SEQ_07_1_3_Giam_Sat_Canh_Bao_Suc_Khoe_Lop_Hoc.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Sức khỏe Lớp học *(View (Boundary))* → Controller Quản trị CRM *(Controller)* → DB Lớp, Buổi, Nghỉ, KN & Bảo hành *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Sức khỏe<br/>Lớp học
    participant P2 as Controller<br/>Quản trị CRM
    participant P3 as DB Lớp, Buổi, Nghỉ,<br/>KN & Bảo hành
    P0->>P1: Xem khối Cảnh báo sức khỏe lớp học (có thể lọc Đỏ / Vàng)
    P1->>P2: Yêu cầu đánh giá tự động chỉ số sức khỏe các lớp đang hoạt động
    P2->>P3: Truy vấn khiếu nại, đơn bảo hành chờ xử lý, đánh giá thấp, nghỉ/dời lịch & buổi quá hạn
    P3-->>P2: Trả về dữ liệu dấu hiệu rủi ro của từng lớp
    P2->>P2: [«include»] Phân loại mức rủi ro từng lớp: Xanh (Ổn định), Vàng (Lưu ý), Đỏ (Nguy cơ cao)
    alt Có lớp cảnh báo Vàng / Đỏ
        P2-->>P1: Hiển thị danh sách lớp ưu tiên theo mức rủi ro kèm nguyên nhân cảnh báo
        P0->>P1: Bấm vào một lớp cảnh báo Đỏ / Vàng để can thiệp sớm
        P1->>P1: Điều hướng trực tiếp tới Hồ sơ lớp học 360 độ (UC-04.5.2)
    else 2.1 Toàn bộ lớp đang hoạt động đều ổn định (mức Xanh)
        P2-->>P1: Hiển thị trạng thái an toàn không có lớp rủi ro
    end
```

### 121. UC-07.2.1: Xem danh sách nhật ký kiểm toán (Audit Log) & Lọc / Xuất CSV

- **File draw.io (BCE):** [SEQ_07_2_1_Xem_Danh_Sach_Nhat_Ky_Kiem_Toan_Nghiep_Vu.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_2_Tra_Cuu_Audit_Log/SEQ_07_2_1_Xem_Danh_Sach_Nhat_Ky_Kiem_Toan_Nghiep_Vu.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Nhật ký Hệ thống *(View (Boundary))* → Controller Audit Log *(Controller)* → DB Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Nhật ký<br/>Hệ thống
    participant P2 as Controller<br/>Audit Log
    participant P3 as DB Audit Log
    P0->>P1: Chọn menu Nhật ký hệ thống
    P1->>P2: Yêu cầu danh sách bản ghi Audit Log phân trang (chỉ đọc, bất biến)
    P2->>P3: Truy vấn bản ghi kiểm toán sắp xếp từ mới nhất đến cũ nhất
    P3-->>P2: Trả về danh sách nhật ký (thời gian, người thực hiện, hành động, đối tượng)
    P2-->>P1: Hiển thị bảng nhật ký kiểm toán bất biến
    opt 3.1 [«extend» Lọc nhật ký theo phân hệ và thời gian]
        P0->>P1: Chọn bộ lọc Phân hệ / Hành động / Khoảng ngày
        P1->>P2: Gửi truy vấn lọc nhật ký kiểm toán
        P2->>P3: Truy vấn bản ghi khớp bộ lọc
        alt Có bản ghi khớp
            P3-->>P2: Trả về kết quả lọc
            P2-->>P1: Cập nhật bảng nhật ký
        else 2.1 Không có bản ghi nào khớp điều kiện lọc
            P3-->>P2: Trả về rỗng
            P2-->>P1: Hiển thị bảng trống
        end
    end
    opt 3.2 [«extend» Xuất nhật ký kiểm toán định dạng CSV]
        P0->>P1: Bấm nút Xuất CSV
        P1->>P2: Yêu cầu kết xuất tập nhật ký theo bộ lọc hiện tại
        P2->>P2: Định dạng dữ liệu nhật ký sang tệp CSV
        P2-->>P1: Trả về tệp CSV tải xuống
    end
```

### 122. UC-07.2.2: Xem chi tiết đối chiếu giá trị trước và sau (Audit Log)

- **File draw.io (BCE):** [SEQ_07_2_2_Xem_Chi_Tiet_Doi_Chieu_Gia_Tri_Truoc_Va_Sau.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_2_Tra_Cuu_Audit_Log/SEQ_07_2_2_Xem_Chi_Tiet_Doi_Chieu_Gia_Tri_Truoc_Va_Sau.drawio)
- **Chuỗi đối tượng BCE:** Quản trị viên *(Actor)* → View Nhật ký Hệ thống *(View (Boundary))* → Controller Audit Log *(Controller)* → DB Audit Log *(DB (Entity))*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Quản trị viên
    participant P1 as View Nhật ký<br/>Hệ thống
    participant P2 as Controller<br/>Audit Log
    participant P3 as DB Audit Log
    P0->>P1: Chọn một dòng bản ghi trong danh sách Nhật ký hệ thống
    P1->>P2: Yêu cầu chi tiết bản ghi kiểm toán kèm dữ liệu trước – sau
    P2->>P3: Truy vấn đầy đủ siêu dữ liệu, oldValues & newValues (đã lọc bỏ mật khẩu/STK)
    alt Bản ghi tồn tại
        P3-->>P2: Trả về siêu dữ liệu & cặp giá trị trước – sau thay đổi
        P2-->>P1: Hiển thị bảng đối chiếu trực quan từng thuộc tính đã thay đổi
    else 2.1 Bản ghi không tồn tại
        P3-->>P2: Báo không tìm thấy bản ghi
        P2-->>P1: Hiển thị thông báo không tìm thấy dòng nhật ký
    end
```

---

# PHẦN 8: PHÂN HỆ 08 — QUY TRÌNH LIÊN HOÀN XUYÊN VAI TRÒ (END-TO-END) (2 SƠ ĐỒ)

- **File tổng hợp phân hệ:** [_Tong_Hop_08_Quy_Trinh_Lien_Hoan_E2E.drawio](drawio/sequence/08_Quy_Trinh_Lien_Hoan_E2E/_Tong_Hop_08_Quy_Trinh_Lien_Hoan_E2E.drawio)

### 123. E2E-01: Quy trình liên hoàn từ Đăng tìm gia sư → Smart Matching → Cọc VietQR → Dạy thử → Khai giảng lớp

- **File draw.io (BCE):** [SEQ_08_01_E2E_Vong_Doi_Ghep_Lop_Den_Khai_Giang.drawio](drawio/sequence/08_Quy_Trinh_Lien_Hoan_E2E/SEQ_08_01_E2E_Vong_Doi_Ghep_Lop_Den_Khai_Giang.drawio)
- **Chuỗi đối tượng BCE:** Phụ huynh *(Actor)* → Quản trị viên *(Actor)* → Gia sư *(Actor)* → Hệ thống CRM Ghép lớp & Cọc *(Controller)* → DB Yêu cầu, Lớp, Cọc & Karma *(DB (Entity))* → VietQR *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Phụ huynh
    actor P1 as Quản trị viên
    actor P2 as Gia sư
    participant P3 as Hệ thống CRM<br/>Ghép lớp & Cọc
    participant P4 as DB Yêu cầu, Lớp,<br/>Cọc & Karma
    participant P5 as «external» VietQR
    P0->>P3: Đăng yêu cầu tìm gia sư cho hồ sơ con
    P3->>P4: Kiểm tra chống trùng môn/lịch con, tính cọc 40% & lưu Chờ duyệt
    P4-->>P3: Đã lưu yêu cầu & gửi thông báo Quản trị viên
    P1->>P3: Duyệt đăng yêu cầu công khai lên bảng tin tuyển
    P3->>P4: Chuyển trạng thái Đang tuyển công khai
    P2->>P3: Nộp đơn ứng tuyển lớp dạy
    P3->>P4: Kiểm tra KYC + Hoạt động + Karma ≥ 40 + Không trùng lịch & lưu đơn
    P1->>P3: Chạy Smart Matching (5 tiêu chí / 100đ) & Đề xuất gán Gia sư
    P3->>P4: Gán gia sư đề xuất & gửi hồ sơ năng lực cho Phụ huynh
    P0->>P3: Duyệt đồng ý chọn gia sư đề xuất
    P3->>P5: Sinh mã VietQR thu cọc 40% tài khoản trung tâm
    P5-->>P3: Trả về mã VietQR nộp cọc
    P3-->>P2: Thông báo nộp cọc cam kết kèm mã VietQR
    P2->>P3: Chuyển khoản cọc 40% & tải lên ảnh biên lai
    P1->>P3: Đối chiếu sao kê & Xác nhận đã nhận tiền cọc
    P3->>P4: Ghi sổ giao dịch ký quỹ & Mở khóa SĐT/địa chỉ phụ huynh cho Gia sư
    P0->>P3: Đề xuất lịch dạy thử
    P2->>P3: Đồng ý lịch thử & Xác nhận hoàn thành kèm nhận xét buổi thử
    alt Phụ huynh đánh giá dạy thử ĐẠT
        P0->>P3: Đánh giá ĐẠT & Đề xuất thời khóa biểu cố định hàng tuần
        P2->>P3: Xác nhận mở lớp chính thức (chốt lớp 2 chiều)
        P3->>P4: Tạo Lớp học ACTIVE, lưu TKB cố định, cộng +5 Karma (& lập phiếu hoàn chênh lệch nếu giảm buổi)
        P4-->>P3: Xác nhận khai giảng lớp chính thức thành công
    else Phụ huynh đánh giá dạy thử KHÔNG ĐẠT
        P0->>P3: Gửi kết quả KHÔNG ĐẠT kèm lý do
        P1->>P3: Phân xử dạy thử: Không lỗi GS (Hoàn cọc 100%) hoặc Lỗi GS (Tịch thu & -15 Karma)
        P3->>P4: Cập nhật hoàn cọc / tịch thu, KarmaLog & mở lại bảng tin tuyển
    end
```

### 124. E2E-02: Quy trình liên hoàn Điểm danh (SLA 48h) → Đổi/Đóng lớp 3 bước → Hoàn cọc VietQR (SLA 72h)

- **File draw.io (BCE):** [SEQ_08_02_E2E_Diem_Danh_Bao_Hanh_Va_Hoan_Coc.drawio](drawio/sequence/08_Quy_Trinh_Lien_Hoan_E2E/SEQ_08_02_E2E_Diem_Danh_Bao_Hanh_Va_Hoan_Coc.drawio)
- **Chuỗi đối tượng BCE:** Gia sư *(Actor)* → Phụ huynh *(Actor)* → Quản trị viên *(Actor)* → Hệ thống CRM Lớp & Tài chính *(Controller)* → DB Buổi, BH, Hoàn cọc & Karma *(DB (Entity))* → VietQR *(External)*

```mermaid
sequenceDiagram
    autonumber
    actor P0 as Gia sư
    actor P1 as Phụ huynh
    actor P2 as Quản trị viên
    participant P3 as Hệ thống CRM<br/>Lớp & Tài chính
    participant P4 as DB Buổi, BH,<br/>Hoàn cọc & Karma
    participant P5 as «external» VietQR
    P0->>P3: Điểm danh buổi dạy & ghi nhật ký (30–360p, bổ sung ≤ 48h)
    P3->>P4: Chuyển buổi sang Chờ xác nhận (mở đồng hồ SLA 48h)
    alt Phụ huynh xác nhận hoặc quá SLA 48 giờ tự động chốt
        P1->>P3: Xác nhận hoàn thành & chấm sao buổi học (hoặc hệ thống tự chốt sau 48h)
        P3->>P4: Cập nhật Đã xác nhận & cộng vào bảng đối soát học phí / thu nhập tháng
    else Phụ huynh gửi khiếu nại ca dạy
        P1->>P3: Gửi khiếu nại buổi học kèm lý do (tạm dừng SLA 48h)
        P2->>P3: Phân xử: Công nhận hợp lệ hoặc Hủy buổi trừ -10 Karma gia sư
        P3->>P4: Cập nhật trạng thái buổi, KarmaLog & Audit Log
    end
    opt Phát sinh yêu cầu Đổi gia sư hoặc Hủy lớp (Đối chứng 3 bước)
        P1->>P3: Bước 1/3: Gửi yêu cầu Đổi gia sư hoặc Hủy lớp kèm lý do
        P0->>P3: Bước 2/3: Phản hồi Đồng ý hoặc Phản đối kèm giải trình đối chứng
        P2->>P3: Bước 3/3: Duyệt đổi GS (đóng lớp cũ + mở tuyển mới) hoặc Đóng lớp + lập Phiếu hoàn cọc tỷ lệ
        P3->>P4: Đóng lớp cũ (CLOSED), hủy mềm buổi tương lai & tạo Phiếu hoàn cọc Chờ chuyển khoản
    end
    opt Xử lý hoàn cọc qua VietQR & Đối soát SLA 72 giờ
        P2->>P5: Tạo mã VietQR hoàn tiền theo STK mặc định của Gia sư
        P5-->>P2: Trả về mã VietQR hoàn tiền
        P2->>P3: Chuyển khoản hoàn cọc, tải biên lai & Xác nhận đã chuyển (mở SLA 72h)
        P3->>P4: Cập nhật Đã chuyển khoản & gửi biên lai cho Gia sư
        alt Gia sư xác nhận đã nhận tiền (hoặc quá SLA 72 giờ tự động chốt)
            P0->>P3: Xác nhận đã nhận tiền hoàn cọc
            P3->>P4: Chuyển phiếu sang Hoàn tất & ghi Audit Log
        else Gia sư khiếu nại chưa nhận tiền
            P0->>P3: Gửi khiếu nại chưa nhận tiền (tạm dừng SLA 72h)
            P2->>P3: Đối chiếu sao kê: Chốt hoàn tất hoặc Mở lại Chờ chuyển khoản
        end
    end
```

---

# PHẦN 9: BẢNG MA TRẬN ĐỐI CHIẾU TOÀN BỘ 124 SƠ ĐỒ SEQUENCE

| STT | Mã Tab | Tên Sơ đồ Sequence | Phân hệ | File draw.io |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `SEQ_01_0_1_Trang_Cong_Khai` | UC-01.0.1: Xem trang giới thiệu công khai | 01. Quản lý xác thực và tài khoản | [SEQ_01_0_1_Xem_Trang_Gioi_Thieu_Cong_Khai.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_0_Trang_Cong_Khai/SEQ_01_0_1_Xem_Trang_Gioi_Thieu_Cong_Khai.drawio) |
| 2 | `SEQ_01_1_1_Dang_Ky_OTP` | UC-01.1.1: Đăng ký tài khoản Phụ huynh hoặc Gia sư (OTP Email) | 01. Quản lý xác thực và tài khoản | [SEQ_01_1_1_Dang_Ky_Tai_Khoan_Phu_Huynh_Hoac_Gia_Su.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_1_Dang_Ky_Tai_Khoan_Phu_Huynh_Hoac_Gia_Su.drawio) |
| 3 | `SEQ_01_1_2_Dang_Nhap_User` | UC-01.1.2: Đăng nhập cổng Người dùng (Phụ huynh / Gia sư) | 01. Quản lý xác thực và tài khoản | [SEQ_01_1_2_Dang_Nhap_Cong_Nguoi_Dung.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_2_Dang_Nhap_Cong_Nguoi_Dung.drawio) |
| 4 | `SEQ_01_1_3_Khoi_Phuc_MK` | UC-01.1.3: Khôi phục mật khẩu qua OTP Email | 01. Quản lý xác thực và tài khoản | [SEQ_01_1_3_Khoi_Phuc_Mat_Khau.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_3_Khoi_Phuc_Mat_Khau.drawio) |
| 5 | `SEQ_01_1_4_Dang_Nhap_Admin` | UC-01.1.4: Đăng nhập cổng Quản trị viên | 01. Quản lý xác thực và tài khoản | [SEQ_01_1_4_Dang_Nhap_Cong_Quan_Tri_Vien.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_1_Dang_Ky_Dang_Nhap_Khoi_Phuc/SEQ_01_1_4_Dang_Nhap_Cong_Quan_Tri_Vien.drawio) |
| 6 | `SEQ_01_2_1_Doi_Mat_Khau` | UC-01.2.1: Đổi mật khẩu cá nhân | 01. Quản lý xác thực và tài khoản | [SEQ_01_2_1_Doi_Mat_Khau_Ca_Nhan.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_2_Mat_Khau_Va_Thong_Bao/SEQ_01_2_1_Doi_Mat_Khau_Ca_Nhan.drawio) |
| 7 | `SEQ_01_2_2_Thong_Bao` | UC-01.2.2: Xem danh sách thông báo & Đánh dấu đã đọc | 01. Quản lý xác thực và tài khoản | [SEQ_01_2_2_Xem_Danh_Sach_Thong_Bao.drawio](drawio/sequence/01_Xac_Thuc_Va_Tai_Khoan/01_2_Mat_Khau_Va_Thong_Bao/SEQ_01_2_2_Xem_Danh_Sach_Thong_Bao.drawio) |
| 8 | `SEQ_02_1_1_Tong_Quan_PH` | UC-02.1.1: Xem tổng quan học tập gia đình | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_1_1_Xem_Tong_Quan_Hoc_Tap_Gia_Dinh.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_1_Xem_Tong_Quan_Hoc_Tap_Gia_Dinh.drawio) |
| 9 | `SEQ_02_1_2_Sua_Ho_So_PH` | UC-02.1.2: Cập nhật hồ sơ gia đình | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_1_2_Cap_Nhat_Ho_So_Gia_Dinh.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_2_Cap_Nhat_Ho_So_Gia_Dinh.drawio) |
| 10 | `SEQ_02_1_3_DS_Ho_So_Con` | UC-02.1.3: Xem danh sách hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_1_3_Xem_Danh_Sach_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_3_Xem_Danh_Sach_Ho_So_Con.drawio) |
| 11 | `SEQ_02_1_4_Them_Ho_So_Con` | UC-02.1.4: Thêm mới hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_1_4_Them_Moi_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_4_Them_Moi_Ho_So_Con.drawio) |
| 12 | `SEQ_02_1_5_Sua_Ho_So_Con` | UC-02.1.5: Cập nhật thông tin hồ sơ con | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_1_5_Cap_Nhat_Thong_Tin_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_5_Cap_Nhat_Thong_Tin_Ho_So_Con.drawio) |
| 13 | `SEQ_02_1_6_Xoa_Ho_So_Con` | UC-02.1.6: Xóa mềm hồ sơ con (kiểm tra ràng buộc lớp & yêu cầu) | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_1_6_Xoa_Mem_Ho_So_Con.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_1_Ho_So_Gia_Dinh_Va_Hoc_Sinh/SEQ_02_1_6_Xoa_Mem_Ho_So_Con.drawio) |
| 14 | `SEQ_02_2_1_Tong_Quan_GS` | UC-02.2.1: Xem tổng quan giảng dạy | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_1_Xem_Tong_Quan_Giang_Day.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_1_Xem_Tong_Quan_Giang_Day.drawio) |
| 15 | `SEQ_02_2_2_TK_Ngan_Hang` | UC-02.2.2: Liên kết hoặc xóa tài khoản ngân hàng (tối đa 3 TK) | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_2_Lien_Ket_Hoac_Xoa_Tai_Khoan_Ngan_Hang.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_2_Lien_Ket_Hoac_Xoa_Tai_Khoan_Ngan_Hang.drawio) |
| 16 | `SEQ_02_2_3_Sua_Ho_So_GS` | UC-02.2.3: Cập nhật thông tin cá nhân & chuyên môn (Maker-Checker) | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_3_Cap_Nhat_Thong_Tin_Ca_Nhan_Va_Chuyen_Mon.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_3_Cap_Nhat_Thong_Tin_Ca_Nhan_Va_Chuyen_Mon.drawio) |
| 17 | `SEQ_02_2_4_Mon_Day` | UC-02.2.4: Thêm hoặc xóa môn dạy | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_4_Them_Hoac_Xoa_Mon_Day.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_4_Them_Hoac_Xoa_Mon_Day.drawio) |
| 18 | `SEQ_02_2_5_Lich_Ranh` | UC-02.2.5: Cấu hình lịch rảnh theo khung giờ | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_5_Cau_Hinh_Lich_Ranh_Theo_Khung_Gio.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_5_Cau_Hinh_Lich_Ranh_Theo_Khung_Gio.drawio) |
| 19 | `SEQ_02_2_6_Tai_Anh_KYC` | UC-02.2.6: Tải ảnh minh chứng KYC | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_6_Tai_Anh_Minh_Chung_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_6_Tai_Anh_Minh_Chung_KYC.drawio) |
| 20 | `SEQ_02_2_7_Gui_Duyet_KYC` | UC-02.2.7: Gửi yêu cầu duyệt hồ sơ KYC hoặc bản cập nhật | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_7_Gui_Yeu_Cau_Duyet_Ho_So_KYC_Hoac_Ban_Cap_Nhat.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_7_Gui_Yeu_Cau_Duyet_Ho_So_KYC_Hoac_Ban_Cap_Nhat.drawio) |
| 21 | `SEQ_02_2_8_Lich_Su_Karma` | UC-02.2.8: Tra cứu điểm và lịch sử tín nhiệm Karma | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_2_8_Tra_Cuu_Diem_Va_Lich_Su_Tin_Nhiem_Karma.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_2_Ho_So_Nang_Luc_KYC_Ngan_Hang/SEQ_02_2_8_Tra_Cuu_Diem_Va_Lich_Su_Tin_Nhiem_Karma.drawio) |
| 22 | `SEQ_02_3_1_DS_Nguoi_Dung` | UC-02.3.1: Xem danh sách người dùng & Tìm kiếm/Lọc | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_3_1_Xem_Danh_Sach_Nguoi_Dung.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_1_Xem_Danh_Sach_Nguoi_Dung.drawio) |
| 23 | `SEQ_02_3_2_Tao_Tai_Khoan` | UC-02.3.2: Tạo tài khoản người dùng mới | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_3_2_Tao_Tai_Khoan_Nguoi_Dung_Moi.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_2_Tao_Tai_Khoan_Nguoi_Dung_Moi.drawio) |
| 24 | `SEQ_02_3_3_Sua_Tai_Khoan` | UC-02.3.3: Cập nhật thông tin tài khoản | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_3_3_Cap_Nhat_Thong_Tin_Tai_Khoan.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_3_Cap_Nhat_Thong_Tin_Tai_Khoan.drawio) |
| 25 | `SEQ_02_3_4_Khoa_TK` | UC-02.3.4: Khóa tài khoản người dùng & Đồng bộ trạng thái gia sư | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_3_4_Khoa_Tai_Khoan_Nguoi_Dung.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_4_Khoa_Tai_Khoan_Nguoi_Dung.drawio) |
| 26 | `SEQ_02_3_5_Mo_Khoa_TK` | UC-02.3.5: Mở khóa tài khoản người dùng | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_3_5_Mo_Khoa_Tai_Khoan_Nguoi_Dung.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_3_Quan_Ly_Tai_Khoan_Nguoi_Dung/SEQ_02_3_5_Mo_Khoa_Tai_Khoan_Nguoi_Dung.drawio) |
| 27 | `SEQ_02_4_1_DS_KYC` | UC-02.4.1: Xem danh sách hồ sơ gia sư chờ duyệt KYC | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_4_1_Xem_Danh_Sach_Ho_So_Gia_Su_Cho_Duyet_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_1_Xem_Danh_Sach_Ho_So_Gia_Su_Cho_Duyet_KYC.drawio) |
| 28 | `SEQ_02_4_2_Chi_Tiet_KYC` | UC-02.4.2: Xem chi tiết hồ sơ và minh chứng KYC | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_4_2_Xem_Chi_Tiet_Ho_So_Va_Minh_Chung_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_2_Xem_Chi_Tiet_Ho_So_Va_Minh_Chung_KYC.drawio) |
| 29 | `SEQ_02_4_3_Duyet_KYC` | UC-02.4.3: Phê duyệt hồ sơ KYC | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_4_3_Phe_Duyet_Ho_So_KYC.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_3_Phe_Duyet_Ho_So_KYC.drawio) |
| 30 | `SEQ_02_4_4_Yeu_Cau_Bo_Sung` | UC-02.4.4: Yêu cầu bổ sung hồ sơ theo phân mục | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_4_4_Yeu_Cau_Bo_Sung_Ho_So_Theo_Phan_Muc.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_4_Yeu_Cau_Bo_Sung_Ho_So_Theo_Phan_Muc.drawio) |
| 31 | `SEQ_02_4_5_Tu_Choi_KYC` | UC-02.4.5: Từ chối hồ sơ KYC kèm lý do | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_4_5_Tu_Choi_Ho_So_KYC_Kem_Ly_Do.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_5_Tu_Choi_Ho_So_KYC_Kem_Ly_Do.drawio) |
| 32 | `SEQ_02_4_6_Trang_Thai_GS` | UC-02.4.6: Cập nhật trạng thái hoạt động gia sư | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_4_6_Cap_Nhat_Trang_Thai_Hoat_Dong_Gia_Su.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_4_Tham_Dinh_KYC_Lan_Dau/SEQ_02_4_6_Cap_Nhat_Trang_Thai_Hoat_Dong_Gia_Su.drawio) |
| 33 | `SEQ_02_5_1_LS_Maker_Checker` | UC-02.5.1: Xem lịch sử phiên bản cập nhật hồ sơ (Maker-Checker) | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_5_1_Xem_Lich_Su_Phien_Ban_Cap_Nhat_Ho_So.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_1_Xem_Lich_Su_Phien_Ban_Cap_Nhat_Ho_So.drawio) |
| 34 | `SEQ_02_5_2_Doi_Chieu_Diff` | UC-02.5.2: Đối chiếu thay đổi giữa bản cũ và bản mới | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_5_2_Doi_Chieu_Thay_Doi_Giua_Ban_Cu_Va_Ban_Moi.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_2_Doi_Chieu_Thay_Doi_Giua_Ban_Cu_Va_Ban_Moi.drawio) |
| 35 | `SEQ_02_5_3_Duyet_Sua_HS` | UC-02.5.3: Phê duyệt bản cập nhật hồ sơ (áp dụng đồng bộ) | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_5_3_Phe_Duyet_Ban_Cap_Nhat_Ho_So.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_3_Phe_Duyet_Ban_Cap_Nhat_Ho_So.drawio) |
| 36 | `SEQ_02_5_4_Tu_Choi_Sua_HS` | UC-02.5.4: Từ chối bản cập nhật kèm lý do (giữ bản cũ) | 02. Quản lý hồ sơ người dùng và KYC | [SEQ_02_5_4_Tu_Choi_Ban_Cap_Nhat_Kem_Ly_Do.drawio](drawio/sequence/02_Ho_So_Nguoi_Dung_Va_KYC/02_5_Tham_Dinh_Sua_Ho_So_Maker_Checker/SEQ_02_5_4_Tu_Choi_Ban_Cap_Nhat_Kem_Ly_Do.drawio) |
| 37 | `SEQ_03_1_1_Tao_YC_Tim_GS` | UC-03.1.1: Tạo yêu cầu tìm gia sư (chống trùng môn & lịch con) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_1_Tao_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_1_Tao_Yeu_Cau_Tim_Gia_Su.drawio) |
| 38 | `SEQ_03_1_2_Sua_Ban_Nhap` | UC-03.1.2: Chỉnh sửa và gửi duyệt bản nháp yêu cầu | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_2_Chinh_Sua_Va_Gui_Duyet_Ban_Nhap.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_2_Chinh_Sua_Va_Gui_Duyet_Ban_Nhap.drawio) |
| 39 | `SEQ_03_1_3_Theo_Doi_YC` | UC-03.1.3: Theo dõi tiến trình yêu cầu tìm gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_3_Theo_Doi_Tien_Trinh_Yeu_Cau.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_3_Theo_Doi_Tien_Trinh_Yeu_Cau.drawio) |
| 40 | `SEQ_03_1_4_Huy_Yeu_Cau` | UC-03.1.4: Hủy yêu cầu tìm gia sư & Tự động lập phiếu hoàn cọc | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_4_Huy_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_4_Huy_Yeu_Cau_Tim_Gia_Su.drawio) |
| 41 | `SEQ_03_1_5_Duyet_GS_DX` | UC-03.1.5: Phản hồi hồ sơ gia sư đề xuất (Đồng ý / Từ chối) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_5_Phan_Hoi_Ho_So_Gia_Su_De_Xuat.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_5_Phan_Hoi_Ho_So_Gia_Su_De_Xuat.drawio) |
| 42 | `SEQ_03_1_6_Lich_Day_Thu_PH` | UC-03.1.6: Thỏa thuận lịch dạy thử (Phụ huynh) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_6_Thoa_Thuan_Lich_Day_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_6_Thoa_Thuan_Lich_Day_Thu.drawio) |
| 43 | `SEQ_03_1_7_Danh_Gia_Thu_PH` | UC-03.1.7: Đánh giá buổi dạy thử & Đề xuất lịch chính thức | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_1_7_Danh_Gia_Buoi_Day_Thu_Va_De_Xuat_Lich_Chinh_Thuc.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_1_Yeu_Cau_Tim_GS_Va_Day_Thu_PH/SEQ_03_1_7_Danh_Gia_Buoi_Day_Thu_Va_De_Xuat_Lich_Chinh_Thuc.drawio) |
| 44 | `SEQ_03_2_1_Bang_Tin_Lop` | UC-03.2.1: Xem bảng tin lớp tuyển công khai | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_1_Xem_Bang_Tin_Lop_Tuyen_Cong_Khai.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_1_Xem_Bang_Tin_Lop_Tuyen_Cong_Khai.drawio) |
| 45 | `SEQ_03_2_2_Nop_Don_UT` | UC-03.2.2: Nộp đơn ứng tuyển lớp dạy (kiểm tra KYC, Karma & Lịch) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_2_Nop_Don_Ung_Tuyen_Lop_Day.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_2_Nop_Don_Ung_Tuyen_Lop_Day.drawio) |
| 46 | `SEQ_03_2_3_DS_Don_UT` | UC-03.2.3: Theo dõi danh sách đơn đã ứng tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_3_Theo_Doi_Danh_Sach_Don_Da_Ung_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_3_Theo_Doi_Danh_Sach_Don_Da_Ung_Tuyen.drawio) |
| 47 | `SEQ_03_2_4_Nop_Coc_VietQR` | UC-03.2.4: Xem lớp được chọn, quét VietQR nộp cọc 40% & tải biên lai | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_4_Xem_Lop_Duoc_Chon_Va_Nop_Coc_Cam_Ket.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_4_Xem_Lop_Duoc_Chon_Va_Nop_Coc_Cam_Ket.drawio) |
| 48 | `SEQ_03_2_5_Lich_Day_Thu_GS` | UC-03.2.5: Phản hồi lịch dạy thử (Gia sư) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_5_Phan_Hoi_Lich_Day_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_5_Phan_Hoi_Lich_Day_Thu.drawio) |
| 49 | `SEQ_03_2_6_Xac_Nhan_Thu_GS` | UC-03.2.6: Xác nhận hoàn thành và nhận xét buổi thử | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_6_Xac_Nhan_Hoan_Thanh_Va_Nhan_Xet_Buoi_Thu.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_6_Xac_Nhan_Hoan_Thanh_Va_Nhan_Xet_Buoi_Thu.drawio) |
| 50 | `SEQ_03_2_7_Chot_Mo_Lop` | UC-03.2.7: Xác nhận hoặc từ chối mở lớp chính thức (chốt 2 chiều) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_2_7_Xac_Nhan_Hoac_Tu_Choi_Mo_Lop_Chinh_Thuc.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_2_Ung_Tuyen_Nop_Coc_Day_Thu_GS/SEQ_03_2_7_Xac_Nhan_Hoac_Tu_Choi_Mo_Lop_Chinh_Thuc.drawio) |
| 51 | `SEQ_03_3_1_DS_YC_Admin` | UC-03.3.1: Xem danh sách yêu cầu tìm gia sư & Lọc ưu tiên | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_3_1_Xem_Danh_Sach_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_1_Xem_Danh_Sach_Yeu_Cau_Tim_Gia_Su.drawio) |
| 52 | `SEQ_03_3_2_Chi_Tiet_YC` | UC-03.3.2: Xem chi tiết yêu cầu tìm gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_3_2_Xem_Chi_Tiet_Yeu_Cau_Tim_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_2_Xem_Chi_Tiet_Yeu_Cau_Tim_Gia_Su.drawio) |
| 53 | `SEQ_03_3_3_Duyet_Dang_Tin` | UC-03.3.3: Duyệt đăng yêu cầu lên bảng tin tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_3_3_Duyet_Dang_Yeu_Cau_Len_Bang_Tin_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_3_Duyet_Dang_Yeu_Cau_Len_Bang_Tin_Tuyen.drawio) |
| 54 | `SEQ_03_3_4_Go_Bang_Tin` | UC-03.3.4: Gỡ yêu cầu khỏi bảng tin tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_3_4_Go_Yeu_Cau_Khoi_Bang_Tin_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_4_Go_Yeu_Cau_Khoi_Bang_Tin_Tuyen.drawio) |
| 55 | `SEQ_03_3_5_Tu_Choi_YC` | UC-03.3.5: Từ chối yêu cầu tìm gia sư kèm lý do & Hoàn cọc | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_3_5_Tu_Choi_Yeu_Cau_Tim_Gia_Su_Kem_Ly_Do.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_3_Kiem_Duyet_Dang_Tin_Tuyen/SEQ_03_3_5_Tu_Choi_Yeu_Cau_Tim_Gia_Su_Kem_Ly_Do.drawio) |
| 56 | `SEQ_03_4_1_DS_Ung_Vien` | UC-03.4.1: Xem danh sách gia sư đã ứng tuyển | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_4_1_Xem_Danh_Sach_Gia_Su_Da_Ung_Tuyen.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_1_Xem_Danh_Sach_Gia_Su_Da_Ung_Tuyen.drawio) |
| 57 | `SEQ_03_4_2_Smart_Matching` | UC-03.4.2: Chấm điểm gợi ý Smart Matching 5 tiêu chí (thang 100) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_4_2_Cham_Diem_Goi_Y_Smart_Matching_5_Tieu_Chi.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_2_Cham_Diem_Goi_Y_Smart_Matching_5_Tieu_Chi.drawio) |
| 58 | `SEQ_03_4_3_De_Xuat_Ghep_GS` | UC-03.4.3: Đề xuất gán gia sư cho yêu cầu | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_4_3_De_Xuat_Gan_Gia_Su_Cho_Yeu_Cau.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_3_De_Xuat_Gan_Gia_Su_Cho_Yeu_Cau.drawio) |
| 59 | `SEQ_03_4_4_Rematch_GS` | UC-03.4.4: Ghép lại gia sư khác (Rematch) & Hoàn cọc 100% | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_4_4_Ghep_Lai_Gia_Su_Khac_Rematch.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_4_Smart_Matching_Va_Ghep_GS/SEQ_03_4_4_Ghep_Lai_Gia_Su_Khac_Rematch.drawio) |
| 60 | `SEQ_03_5_1_Xem_Bien_Lai` | UC-03.5.1: Xem ảnh biên lai nộp cọc của gia sư | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_5_1_Xem_Anh_Bien_Lai_Nop_Coc_Cua_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_1_Xem_Anh_Bien_Lai_Nop_Coc_Cua_Gia_Su.drawio) |
| 61 | `SEQ_03_5_2_Xac_Nhan_Coc` | UC-03.5.2: Xác nhận đã nhận tiền cọc & Mở khóa SĐT phụ huynh | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_5_2_Xac_Nhan_Da_Nhan_Tien_Coc.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_2_Xac_Nhan_Da_Nhan_Tien_Coc.drawio) |
| 62 | `SEQ_03_5_3_Tu_Choi_BL` | UC-03.5.3: Từ chối biên lai nộp cọc yêu cầu gửi lại | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_5_3_Tu_Choi_Bien_Lai_Nop_Coc_Yeu_Cau_Gui_Lai.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_3_Tu_Choi_Bien_Lai_Nop_Coc_Yeu_Cau_Gui_Lai.drawio) |
| 63 | `SEQ_03_5_4_PX_Khong_Loi` | UC-03.5.4: Phân xử dạy thử không do lỗi gia sư (Hoàn cọc 100%) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_5_4_Phan_Xu_Day_Thu_Khong_Do_Loi_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_4_Phan_Xu_Day_Thu_Khong_Do_Loi_Gia_Su.drawio) |
| 64 | `SEQ_03_5_5_PX_Loi_GS` | UC-03.5.5: Phân xử dạy thử do lỗi gia sư (Tịch thu cọc & -15 Karma) | 03. Quản lý tuyển chọn, ghép lớp và dạy thử | [SEQ_03_5_5_Phan_Xu_Day_Thu_Do_Loi_Gia_Su.drawio](drawio/sequence/03_Tuyen_Chon_Ghep_Lop_Va_Day_Thu/03_5_Doi_Soat_Coc_Va_Phan_Xu_Day_Thu/SEQ_03_5_5_Phan_Xu_Day_Thu_Do_Loi_Gia_Su.drawio) |
| 65 | `SEQ_04_1_1_DS_Lop_PH` | UC-04.1.1: Xem danh sách và chi tiết lớp học của con | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_1_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Hoc_Cua_Con.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_1_Lop_Hoc_Va_Xac_Nhan_Diem_Danh_PH/SEQ_04_1_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Hoc_Cua_Con.drawio) |
| 66 | `SEQ_04_1_2_Sinh_Lich_PH` | UC-04.1.2: Sinh lịch buổi học theo tháng (Phụ huynh) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_1_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_PH.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_1_Lop_Hoc_Va_Xac_Nhan_Diem_Danh_PH/SEQ_04_1_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_PH.drawio) |
| 67 | `SEQ_04_1_3_Xac_Nhan_Buoi` | UC-04.1.3: Xác nhận hoàn thành, chấm sao hoặc Khiếu nại buổi học | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_1_3_Xac_Nhan_Hoan_Thanh_Va_Cham_Sao_Buoi_Hoc.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_1_Lop_Hoc_Va_Xac_Nhan_Diem_Danh_PH/SEQ_04_1_3_Xac_Nhan_Hoan_Thanh_Va_Cham_Sao_Buoi_Hoc.drawio) |
| 68 | `SEQ_04_2_1_DS_Nghi_PH` | UC-04.2.1: Xem danh sách đơn báo nghỉ (Phụ huynh) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_2_1_Xem_Danh_Sach_Don_Bao_Nghi_PH.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_1_Xem_Danh_Sach_Don_Bao_Nghi_PH.drawio) |
| 69 | `SEQ_04_2_2_Gui_Nghi_Con` | UC-04.2.2: Gửi đơn báo nghỉ học cho con & Đề xuất lịch bù | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_2_2_Gui_Don_Bao_Nghi_Hoc_Cho_Con.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_2_Gui_Don_Bao_Nghi_Hoc_Cho_Con.drawio) |
| 70 | `SEQ_04_2_3_Duyet_Nghi_GS` | UC-04.2.3: Phê duyệt đơn báo nghỉ của gia sư (tạo buổi bù & -5 Karma nếu < 24h) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_2_3_Phe_Duyet_Don_Bao_Nghi_Cua_Gia_Su.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_3_Phe_Duyet_Don_Bao_Nghi_Cua_Gia_Su.drawio) |
| 71 | `SEQ_04_2_4_Tu_Choi_Nghi_GS` | UC-04.2.4: Từ chối đơn báo nghỉ của gia sư | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_2_4_Tu_Choi_Don_Bao_Nghi_Cua_Gia_Su.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_2_Bao_Nghi_Va_Hoc_Bu_PH/SEQ_04_2_4_Tu_Choi_Don_Bao_Nghi_Cua_Gia_Su.drawio) |
| 72 | `SEQ_04_3_1_DS_Lop_GS` | UC-04.3.1: Xem danh sách và chi tiết lớp đang giảng dạy | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Dang_Giang_Day.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_3_Lop_Day_Va_Diem_Danh_GS/SEQ_04_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Lop_Dang_Giang_Day.drawio) |
| 73 | `SEQ_04_3_2_Sinh_Lich_GS` | UC-04.3.2: Sinh lịch buổi học theo tháng (Gia sư) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_3_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_GS.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_3_Lop_Day_Va_Diem_Danh_GS/SEQ_04_3_2_Sinh_Lich_Buoi_Hoc_Theo_Thang_GS.drawio) |
| 74 | `SEQ_04_3_3_Diem_Danh_GS` | UC-04.3.3: Điểm danh và ghi nhật ký buổi học (30–360p, bổ sung ≤ 48h) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_3_3_Diem_Danh_Va_Ghi_Nhat_Ky_Buoi_Hoc.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_3_Lop_Day_Va_Diem_Danh_GS/SEQ_04_3_3_Diem_Danh_Va_Ghi_Nhat_Ky_Buoi_Hoc.drawio) |
| 75 | `SEQ_04_4_1_DS_Doi_Lich_GS` | UC-04.4.1: Xem danh sách đơn dời lịch và báo nghỉ (Gia sư) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_4_1_Xem_Danh_Sach_Don_Doi_Lich_Va_Bao_Nghi_GS.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_1_Xem_Danh_Sach_Don_Doi_Lich_Va_Bao_Nghi_GS.drawio) |
| 76 | `SEQ_04_4_2_Gui_Nghi_Day` | UC-04.4.2: Gửi đơn báo nghỉ dạy (kiểm tra mốc 24h & trùng lịch bù) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_4_2_Gui_Don_Bao_Nghi_Day.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_2_Gui_Don_Bao_Nghi_Day.drawio) |
| 77 | `SEQ_04_4_3_Duyet_Nghi_HS` | UC-04.4.3: Phê duyệt đơn báo nghỉ của học sinh & Tạo buổi học bù | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_4_3_Phe_Duyet_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_3_Phe_Duyet_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio) |
| 78 | `SEQ_04_4_4_Tu_Choi_Nghi_HS` | UC-04.4.4: Từ chối đơn báo nghỉ của học sinh | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_4_4_Tu_Choi_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_4_Doi_Lich_Va_Bao_Nghi_GS/SEQ_04_4_4_Tu_Choi_Don_Bao_Nghi_Cua_Hoc_Sinh.drawio) |
| 79 | `SEQ_04_5_1_DS_Lop_Admin` | UC-04.5.1: Xem danh sách lớp học & Tìm kiếm/Lọc (Admin) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_5_1_Xem_Danh_Sach_Lop_Hoc_Admin.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_1_Xem_Danh_Sach_Lop_Hoc_Admin.drawio) |
| 80 | `SEQ_04_5_2_Ho_So_Lop_360` | UC-04.5.2: Tra cứu hồ sơ lớp học 360 độ | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_5_2_Tra_Cuu_Ho_So_Lop_Hoc_360_Do.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_2_Tra_Cuu_Ho_So_Lop_Hoc_360_Do.drawio) |
| 81 | `SEQ_04_5_3_Thiet_Lap_TKB` | UC-04.5.3: Thiết lập thời khóa biểu cố định của lớp (chống trùng 2 phía) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_5_3_Thiet_Lap_Thoi_Khoa_Bieu_Co_Dinh_Cua_Lop.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_3_Thiet_Lap_Thoi_Khoa_Bieu_Co_Dinh_Cua_Lop.drawio) |
| 82 | `SEQ_04_5_4_Sinh_Lich_Admin` | UC-04.5.4: Sinh lịch buổi học theo tháng (Quản trị viên) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_5_4_Sinh_Lich_Buoi_Hoc_Theo_Thang_Admin.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_4_Sinh_Lich_Buoi_Hoc_Theo_Thang_Admin.drawio) |
| 83 | `SEQ_04_5_5_SLA_48h` | UC-04.5.5: Kích hoạt tự động xác nhận buổi quá 48 giờ (SLA 48h) | 04. Quản lý lớp học, điểm danh và nghỉ bù | [SEQ_04_5_5_Kich_Hoat_Tu_Dong_Xac_Nhan_Buoi_Qua_48_Gio.drawio](drawio/sequence/04_Lop_Hoc_Diem_Danh_Va_Nghi_Bu/04_5_Quan_Ly_Danh_Sach_Va_Lich_Lop/SEQ_04_5_5_Kich_Hoat_Tu_Dong_Xac_Nhan_Buoi_Qua_48_Gio.drawio) |
| 84 | `SEQ_05_1_1_DS_Danh_Gia_PH` | UC-05.1.1: Xem danh sách đánh giá đã gửi (Phụ huynh) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_1_1_Xem_Danh_Sach_Danh_Gia_Da_Gui.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_1_Xem_Danh_Sach_Danh_Gia_Da_Gui.drawio) |
| 85 | `SEQ_05_1_2_Gui_Danh_Gia` | UC-05.1.2: Gửi hoặc cập nhật đánh giá gia sư (tính lại sao & +2 Karma 5★) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_1_2_Gui_Hoac_Cap_Nhat_Danh_Gia_Chat_Luong_Gia_Su.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_2_Gui_Hoac_Cap_Nhat_Danh_Gia_Chat_Luong_Gia_Su.drawio) |
| 86 | `SEQ_05_1_3_Gui_Doi_Huy` | UC-05.1.3: Gửi hoặc rút lại yêu cầu đổi gia sư / hủy lớp (Bước 1/3) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_1_3_Gui_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_3_Gui_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio) |
| 87 | `SEQ_05_1_4_Theo_Doi_BH` | UC-05.1.4: Theo dõi trạng thái xử lý đổi gia sư / hủy lớp | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_1_4_Theo_Doi_Trang_Thai_Xu_Ly_Doi_Gia_Su_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_1_Danh_Gia_Va_Doi_Huy_Lop_PH/SEQ_05_1_4_Theo_Doi_Trang_Thai_Xu_Ly_Doi_Gia_Su_Huy_Lop.drawio) |
| 88 | `SEQ_05_2_1_Xem_DG_GS` | UC-05.2.1: Xem danh sách đánh giá từ phụ huynh (Gia sư) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_2_1_Xem_Danh_Sach_Danh_Gia_Tu_Phu_Huynh.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_1_Xem_Danh_Sach_Danh_Gia_Tu_Phu_Huynh.drawio) |
| 89 | `SEQ_05_2_2_Xem_BH_GS` | UC-05.2.2: Xem yêu cầu đổi gia sư hoặc hủy lớp liên quan (Gia sư) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_2_2_Xem_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop_Lien_Quan.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_2_Xem_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop_Lien_Quan.drawio) |
| 90 | `SEQ_05_2_3_Dong_Y_BH` | UC-05.2.3: Đồng ý yêu cầu đổi gia sư hoặc hủy lớp (Bước 2/3) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_2_3_Dong_Y_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_3_Dong_Y_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio) |
| 91 | `SEQ_05_2_4_Phan_Doi_BH` | UC-05.2.4: Phản đối yêu cầu đổi gia sư / hủy lớp kèm giải trình (Bước 2/3) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_2_4_Phan_Doi_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_2_Phan_Hoi_Doi_Huy_Va_Xem_DG_GS/SEQ_05_2_4_Phan_Doi_Yeu_Cau_Doi_Gia_Su_Hoac_Huy_Lop.drawio) |
| 92 | `SEQ_05_3_1_DS_BH_Admin` | UC-05.3.1: Xem danh sách yêu cầu đổi gia sư và hủy lớp (Admin) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_3_1_Xem_Danh_Sach_Yeu_Cau_Doi_Gia_Su_Va_Huy_Lop.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_1_Xem_Danh_Sach_Yeu_Cau_Doi_Gia_Su_Va_Huy_Lop.drawio) |
| 93 | `SEQ_05_3_2_Doi_Soat_BH` | UC-05.3.2: Xem đối soát buổi học và phản hồi gia sư trước phân xử | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_3_2_Xem_Doi_Soat_Buoi_Hoc_Va_Phan_Hoi_Gia_Su.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_2_Xem_Doi_Soat_Buoi_Hoc_Va_Phan_Hoi_Gia_Su.drawio) |
| 94 | `SEQ_05_3_3_Duyet_Doi_GS` | UC-05.3.3: Duyệt đổi gia sư mới (đóng lớp cũ, mở tuyển mới, Karma / Hoàn cọc) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_3_3_Duyet_Doi_Gia_Su_Moi.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_3_Duyet_Doi_Gia_Su_Moi.drawio) |
| 95 | `SEQ_05_3_4_Dong_Lop` | UC-05.3.4: Đóng kết thúc lớp học (CLOSED) & Xử lý Karma / Hoàn cọc tỷ lệ | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_3_4_Dong_Ket_Thuc_Lop_Hoc_CLOSED.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_4_Dong_Ket_Thuc_Lop_Hoc_CLOSED.drawio) |
| 96 | `SEQ_05_3_5_Hoa_Giai` | UC-05.3.5: Hòa giải giữ lớp tiếp tục hoạt động | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_3_5_Hoa_Giai_Giu_Lop_Tiep_Tuc_Hoat_Dong.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_3_Xu_Ly_Doi_GS_Va_Dong_Lop/SEQ_05_3_5_Hoa_Giai_Giu_Lop_Tiep_Tuc_Hoat_Dong.drawio) |
| 97 | `SEQ_05_4_1_DS_DG_Admin` | UC-05.4.1: Xem danh sách đánh giá chất lượng & Lọc (Admin) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_4_1_Xem_Danh_Sach_Danh_Gia_Chat_Luong_Admin.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_1_Xem_Danh_Sach_Danh_Gia_Chat_Luong_Admin.drawio) |
| 98 | `SEQ_05_4_2_An_Hien_DG` | UC-05.4.2: Ẩn hoặc hiện đánh giá & Tính lại điểm trung bình gia sư | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_4_2_An_Hoac_Hien_Danh_Gia.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_2_An_Hoac_Hien_Danh_Gia.drawio) |
| 99 | `SEQ_05_4_3_Ghim_DG` | UC-05.4.3: Ghim hoặc bỏ ghim đánh giá lên trang chủ | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_4_3_Ghim_Hoac_Bo_Ghim_Danh_Gia_Len_Trang_Chu.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_3_Ghim_Hoac_Bo_Ghim_Danh_Gia_Len_Trang_Chu.drawio) |
| 100 | `SEQ_05_4_4_Phan_Hoi_DG` | UC-05.4.4: Gửi phản hồi đánh giá phụ huynh | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_4_4_Gui_Phan_Hoi_Danh_Gia_Phu_Huynh.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_4_Kiem_Duyet_Danh_Gia_PH/SEQ_05_4_4_Gui_Phan_Hoi_Danh_Gia_Phu_Huynh.drawio) |
| 101 | `SEQ_05_5_1_DS_Khieu_Nai` | UC-05.5.1: Xem danh sách buổi học đang khiếu nại | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_5_1_Xem_Danh_Sach_Buoi_Hoc_Dang_Khieu_Nai.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_1_Xem_Danh_Sach_Buoi_Hoc_Dang_Khieu_Nai.drawio) |
| 102 | `SEQ_05_5_2_Chi_Tiet_KN` | UC-05.5.2: Xem chi tiết lý do khiếu nại và nhật ký buổi học | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_5_2_Xem_Chi_Tiet_Ly_Do_Va_Nhat_Ky_Buoi_Hoc.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_2_Xem_Chi_Tiet_Ly_Do_Va_Nhat_Ky_Buoi_Hoc.drawio) |
| 103 | `SEQ_05_5_3_PX_Hop_Le` | UC-05.5.3: Phân xử công nhận buổi học hợp lệ | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_5_3_Phan_Xu_Cong_Nhan_Buoi_Hoc_Hop_Le.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_3_Phan_Xu_Cong_Nhan_Buoi_Hoc_Hop_Le.drawio) |
| 104 | `SEQ_05_5_4_PX_Huy_Buoi` | UC-05.5.4: Phân xử hủy buổi học do lỗi gia sư (-10 điểm Karma) | 05. Quản lý bảo hành lớp, đánh giá và khiếu nại | [SEQ_05_5_4_Phan_Xu_Huy_Buoi_Hoc_Do_Loi_Gia_Su.drawio](drawio/sequence/05_Bao_Hanh_Danh_Gia_Va_Khieu_Nai/05_5_Giai_Quyet_Khieu_Nai_Ca_Day/SEQ_05_5_4_Phan_Xu_Huy_Buoi_Hoc_Do_Loi_Gia_Su.drawio) |
| 105 | `SEQ_06_0_1_Hoc_Phi_Thang_PH` | UC-06.0.1: Xem bảng đối soát học phí tháng (Phụ huynh) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_0_1_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_PH.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_0_Doi_Soat_Hoc_Phi_Thang_PH/SEQ_06_0_1_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_PH.drawio) |
| 106 | `SEQ_06_1_1_Lich_Su_Coc_GS` | UC-06.1.1: Theo dõi trạng thái tiền cọc và lịch sử giao dịch (Gia sư) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_1_1_Theo_Doi_Trang_Thai_Tien_Coc_Va_Lich_Su_Giao_Dich.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_1_Theo_Doi_Trang_Thai_Tien_Coc_Va_Lich_Su_Giao_Dich.drawio) |
| 107 | `SEQ_06_1_2_Phieu_Hoan_GS` | UC-06.1.2: Xem danh sách và biên lai phiếu hoàn cọc (Gia sư) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_1_2_Xem_Danh_Sach_Va_Bien_Lai_Phieu_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_2_Xem_Danh_Sach_Va_Bien_Lai_Phieu_Hoan_Coc.drawio) |
| 108 | `SEQ_06_1_3_XN_Hoan_Coc_GS` | UC-06.1.3: Xác nhận đã nhận tiền hoàn cọc hoặc Khiếu nại chưa nhận tiền | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_1_3_Xac_Nhan_Da_Nhan_Tien_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_3_Xac_Nhan_Da_Nhan_Tien_Hoan_Coc.drawio) |
| 109 | `SEQ_06_1_4_Thu_Nhap_GS` | UC-06.1.4: Xem bảng đối soát thu nhập tháng (Gia sư) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_1_4_Xem_Bang_Doi_Soat_Thu_Nhap_Thang_GS.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_1_Tien_Coc_Hoan_Coc_Thu_Nhap_GS/SEQ_06_1_4_Xem_Bang_Doi_Soat_Thu_Nhap_Thang_GS.drawio) |
| 110 | `SEQ_06_2_1_Bao_Cao_TC` | UC-06.2.1: Xem báo cáo tổng hợp doanh thu ký quỹ & Xuất CSV | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_2_1_Xem_Bao_Cao_Tong_Hop_Doanh_Thu_Ky_Quy.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_1_Xem_Bao_Cao_Tong_Hop_Doanh_Thu_Ky_Quy.drawio) |
| 111 | `SEQ_06_2_2_So_Giao_Dich` | UC-06.2.2: Tra cứu sổ chi tiết giao dịch ký quỹ | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_2_2_Tra_Cuu_So_Chi_Tiet_Giao_Dich_Ky_Quy.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_2_Tra_Cuu_So_Chi_Tiet_Giao_Dich_Ky_Quy.drawio) |
| 112 | `SEQ_06_2_3_Doi_Soat_Admin` | UC-06.2.3: Xem bảng đối soát học phí tháng theo lớp (Admin) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_2_3_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_Theo_Lop.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_3_Xem_Bang_Doi_Soat_Hoc_Phi_Thang_Theo_Lop.drawio) |
| 113 | `SEQ_06_2_4_Cau_Hinh_QR` | UC-06.2.4: Cấu hình tài khoản ngân hàng nhận cọc & Xem trước VietQR | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_2_4_Cau_Hinh_Tai_Khoan_Ngan_Hang_Nhan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_2_Bao_Cao_Ky_Quy_Va_TK_Nhan_Coc/SEQ_06_2_4_Cau_Hinh_Tai_Khoan_Ngan_Hang_Nhan_Coc.drawio) |
| 114 | `SEQ_06_3_1_DS_Hoan_Admin` | UC-06.3.1: Xem danh sách & chi tiết phiếu hoàn cọc (Admin) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Phieu_Hoan_Coc_Admin.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_1_Xem_Danh_Sach_Va_Chi_Tiet_Phieu_Hoan_Coc_Admin.drawio) |
| 115 | `SEQ_06_3_2_CK_Hoan_Coc` | UC-06.3.2: Xác nhận chuyển khoản hoàn cọc (VietQR + biên lai + SLA 72h) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_3_2_Xac_Nhan_Chuyen_Khoan_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_2_Xac_Nhan_Chuyen_Khoan_Hoan_Coc.drawio) |
| 116 | `SEQ_06_3_3_KN_Hoan_Coc` | UC-06.3.3: Giải quyết khiếu nại hoàn cọc (Chốt hoàn tất / Mở lại chờ CK) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_3_3_Giai_Quyet_Khieu_Nai_Hoan_Coc.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_3_Giai_Quyet_Khieu_Nai_Hoan_Coc.drawio) |
| 117 | `SEQ_06_3_4_SLA_72h` | UC-06.3.4: Kích hoạt tự động hoàn tất phiếu hoàn cọc quá 72 giờ (SLA 72h) | 06. Quản lý tài chính, ký quỹ và hoàn cọc | [SEQ_06_3_4_Kich_Hoat_Tu_Dong_Hoan_Tat_Phieu_Qua_72_Gio.drawio](drawio/sequence/06_Tai_Chinh_Ky_Quy_Va_Hoan_Coc/06_3_Quan_Ly_Doi_Soat_Phieu_Hoan_Coc/SEQ_06_3_4_Kich_Hoat_Tu_Dong_Hoan_Tat_Phieu_Qua_72_Gio.drawio) |
| 118 | `SEQ_07_1_1_KPI_Tong_Quan` | UC-07.1.1: Xem chỉ số KPI điều hành tổng quan | 07. Quản lý điều hành và nhật ký hệ thống | [SEQ_07_1_1_Xem_Chi_So_KPI_Dieu_Hanh_Tong_Quan.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_1_Tong_Quan_Va_Suc_Khoe_Lop/SEQ_07_1_1_Xem_Chi_So_KPI_Dieu_Hanh_Tong_Quan.drawio) |
| 119 | `SEQ_07_1_2_Pheu_Ghep_Lop` | UC-07.1.2: Xem biểu đồ xu hướng và phễu ghép lớp | 07. Quản lý điều hành và nhật ký hệ thống | [SEQ_07_1_2_Xem_Bieu_Do_Xu_Huong_Va_Pheu_Ghep_Lop.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_1_Tong_Quan_Va_Suc_Khoe_Lop/SEQ_07_1_2_Xem_Bieu_Do_Xu_Huong_Va_Pheu_Ghep_Lop.drawio) |
| 120 | `SEQ_07_1_3_Suc_Khoe_Lop` | UC-07.1.3: Giám sát cảnh báo sức khỏe lớp học (Xanh / Vàng / Đỏ) | 07. Quản lý điều hành và nhật ký hệ thống | [SEQ_07_1_3_Giam_Sat_Canh_Bao_Suc_Khoe_Lop_Hoc.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_1_Tong_Quan_Va_Suc_Khoe_Lop/SEQ_07_1_3_Giam_Sat_Canh_Bao_Suc_Khoe_Lop_Hoc.drawio) |
| 121 | `SEQ_07_2_1_DS_Audit_Log` | UC-07.2.1: Xem danh sách nhật ký kiểm toán (Audit Log) & Lọc / Xuất CSV | 07. Quản lý điều hành và nhật ký hệ thống | [SEQ_07_2_1_Xem_Danh_Sach_Nhat_Ky_Kiem_Toan_Nghiep_Vu.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_2_Tra_Cuu_Audit_Log/SEQ_07_2_1_Xem_Danh_Sach_Nhat_Ky_Kiem_Toan_Nghiep_Vu.drawio) |
| 122 | `SEQ_07_2_2_Diff_Audit_Log` | UC-07.2.2: Xem chi tiết đối chiếu giá trị trước và sau (Audit Log) | 07. Quản lý điều hành và nhật ký hệ thống | [SEQ_07_2_2_Xem_Chi_Tiet_Doi_Chieu_Gia_Tri_Truoc_Va_Sau.drawio](drawio/sequence/07_Dieu_Hanh_Va_Nhat_Ky/07_2_Tra_Cuu_Audit_Log/SEQ_07_2_2_Xem_Chi_Tiet_Doi_Chieu_Gia_Tri_Truoc_Va_Sau.drawio) |
| 123 | `SEQ_08_01_E2E_Ghep_Lop` | E2E-01: Quy trình liên hoàn từ Đăng tìm gia sư → Smart Matching → Cọc VietQR → Dạy thử → Khai giảng lớp | 08. Quy trình liên hoàn xuyên vai trò (End-to-End) | [SEQ_08_01_E2E_Vong_Doi_Ghep_Lop_Den_Khai_Giang.drawio](drawio/sequence/08_Quy_Trinh_Lien_Hoan_E2E/SEQ_08_01_E2E_Vong_Doi_Ghep_Lop_Den_Khai_Giang.drawio) |
| 124 | `SEQ_08_02_E2E_Van_Hanh` | E2E-02: Quy trình liên hoàn Điểm danh (SLA 48h) → Đổi/Đóng lớp 3 bước → Hoàn cọc VietQR (SLA 72h) | 08. Quy trình liên hoàn xuyên vai trò (End-to-End) | [SEQ_08_02_E2E_Diem_Danh_Bao_Hanh_Va_Hoan_Coc.drawio](drawio/sequence/08_Quy_Trinh_Lien_Hoan_E2E/SEQ_08_02_E2E_Diem_Danh_Bao_Hanh_Va_Hoan_Coc.drawio) |
