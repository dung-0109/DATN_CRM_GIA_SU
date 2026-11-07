# 📑 BÁO CÁO TOÀN DIỆN: BIỂU ĐỒ VÀ ĐẶC TẢ CHI TIẾT TỪNG USE CASE CON NGUYÊN TỬ (CHUẨN NGHIỆP VỤ 10 THÀNH PHẦN IEEE-830)
## HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ (TUTORING CRM SYSTEM)

> **Căn cứ nghiệp vụ:** [TongHopChucNangVaDienGiaiUCCon.md](../TongHopChucNangVaDienGiaiUCCon.md) (Phiên bản chuẩn hóa 23/10/2026).  
> **Định hướng tài liệu:** **100% Ngôn ngữ Nghiệp vụ (Business-oriented)**, loại bỏ hoàn toàn các thuật ngữ kỹ thuật lập trình (như GET, POST, PUT, DELETE, các mã lỗi HTTP, tên bảng cơ sở dữ liệu, câu lệnh SQL).  
> **Nguyên tắc phân rã & Trình bày:**  
> 1. Mỗi nhóm chức năng cha (Phân hệ) đều có **Sơ đồ Use Case phân rã con** (Mermaid flowchart) đặt ngay đầu mục.  
> 2. Phía dưới sơ đồ phân rã là **Đặc tả chi tiết từng Use Case con nguyên tử** theo chuẩn 10 thành phần cốt lõi IEEE-830 / RUP (Định danh, Tác nhân, Mô tả, Kích hoạt, Tiền điều kiện, Hậu điều kiện, Luồng chính dạng Bảng 2 cột Hành động Actor - Phản hồi Hệ thống, Luồng rẽ nhánh, Luồng ngoại lệ, Quy tắc nghiệp vụ).  
> **Phạm vi phân hệ:**  
> * **Cổng Admin (Quản trị viên):** 6 phân hệ (18 Use Cases con)  
> * **Cổng Phụ huynh (Client Portal):** 3 phân hệ (16 Use Cases con)  
> * **Cổng Gia sư (Tutor Portal):** 5 phân hệ (14 Use Cases con)  
> * **Xác thực & An toàn tài khoản theo từng Actor:** 4 phân mục (8 Use Cases con)  
> * **Tổng cộng:** **56 Use Case con nguyên tử**.

---

# MỤC LỤC TỔNG THỂ

- [PHẦN 1: SƠ ĐỒ USE CASE TỔNG QUÁT TOÀN HỆ THỐNG](#phần-1-sơ-đồ-use-case-tổng-quát-toàn-hệ-thống)
- [PHẦN 2: CỔNG ADMIN (QUẢN TRỊ VIÊN) - 18 USE CASES](#phần-2-cổng-admin-quản-trị-viên---18-use-cases)
  - [2.1. Phân hệ Quản lý người dùng - UC-ADM-01 đến 05](#21-phân-hệ-quản-lý-người-dùng---uc-adm-01-đến-05)
  - [2.2. Phân hệ Duyệt hồ sơ gia sư - UC-ADM-06 đến 10](#22-phân-hệ-duyệt-hồ-sơ-gia-sư---uc-adm-06-đến-10)
  - [2.3. Phân hệ Điều phối ghép lớp - UC-ADM-11 đến 13](#23-phân-hệ-điều-phối-ghép-lớp---uc-adm-11-đến-13)
  - [2.4. Phân hệ Quản lý lớp học - UC-ADM-14 đến 15](#24-phân-hệ-quản-lý-lớp-học---uc-adm-14-đến-15)
  - [2.5. Phân hệ Quản lý đánh giá - UC-ADM-16](#25-phân-hệ-quản-lý-đánh-giá---uc-adm-16)
  - [2.6. Phân hệ Báo cáo thống kê - UC-ADM-17 đến 18](#26-phân-hệ-báo-cáo-thống-kê---uc-adm-17-đến-18)
- [PHẦN 3: CỔNG PHỤ HUYNH (CLIENT PORTAL) - 16 USE CASES](#phần-3-cổng-phụ-huynh-client-portal---16-use-cases)
  - [3.1. Phân hệ Quản lý hồ sơ con - UC-CLI-01 đến 04](#31-phân-hệ-quản-lý-hồ-sơ-con---uc-cli-01-đến-04)
  - [3.2. Phân hệ Yêu cầu tìm gia sư - UC-CLI-05 đến 12](#32-phân-hệ-yêu-cầu-tìm-gia-sư---uc-cli-05-đến-12)
  - [3.3. Phân hệ Theo dõi lớp học - UC-CLI-13 đến 16](#33-phân-hệ-theo-dõi-lớp-học---uc-cli-13-đến-16)
- [PHẦN 4: CỔNG GIA SƯ (TUTOR PORTAL) - 14 USE CASES](#phần-4-cổng-gia-sư-tutor-portal---14-use-cases)
  - [4.1. Phân hệ Quản lý hồ sơ - UC-TUT-01 đến 05](#41-phân-hệ-quản-lý-hồ-sơ---uc-tut-01-đến-05)
  - [4.2. Phân hệ Danh sách lớp tuyển gia sư - UC-TUT-06 đến 07](#42-phân-hệ-danh-sách-lớp-tuyển-gia-sư---uc-tut-06-đến-07)
  - [4.3. Phân hệ Quản lý yêu cầu ứng tuyển - UC-TUT-08 đến 10](#43-phân-hệ-quản-lý-yêu-cầu-ứng-tuyển---uc-tut-08-đến-10)
  - [4.4. Phân hệ Quản lý lịch dạy - UC-TUT-11 đến 12](#44-phân-hệ-quản-lý-lịch-dạy---uc-tut-11-đến-12)
  - [4.5. Phân hệ Quản lý tiền cọc - UC-TUT-13 đến 14](#45-phân-hệ-quản-lý-tiền-cọc---uc-tut-13-đến-14)
- [PHẦN 5: ĐẶC TẢ USE CASE ĐĂNG KÝ & ĐĂNG NHẬP THEO TỪNG ACTOR (XÁC THỰC 3 PHÂN HỆ)](#phần-5-đặc-tả-use-case-đăng-ký--đăng-nhập-theo-từng-actor-xác-thực-3-phân-hệ)
  - [5.1. Đặc tả dành cho Actor: Phụ huynh (Parent) - UC-PAR-AUTH-01 đến 02](#51-đặc-tả-dành-cho-actor-phụ-huynh-parent)
  - [5.2. Đặc tả dành cho Actor: Gia sư (Tutor) - UC-TUT-AUTH-01 đến 02](#52-đặc-tả-dành-cho-actor-gia-sư-tutor)
  - [5.3. Đặc tả dành cho Actor: Quản trị viên & Nhân sự nội bộ (Admin Staff) - UC-ADM-AUTH-01](#53-đặc-tả-dành-cho-actor-quản-trị-viên--nhân-sự-nội-bộ-admin-staff)
  - [5.4. Các chức năng an toàn tài khoản dùng chung - UC-COM-01 đến 03](#54-các-chức-năng-an-toàn-tài-khoản-dùng-chung)
- [PHẦN 6: BẢNG MA TRẬN TỔNG KẾT 56 USE CASE NGUYÊN TỬ](#phần-6-bảng-ma-trận-tổng-kết-56-use-case-nguyên-tử)

---

# PHẦN 1: SƠ ĐỒ USE CASE TỔNG QUÁT TOÀN HỆ THỐNG

```mermaid
flowchart TB
    Admin["🛡️ Quản trị viên (Admin)"]
    Parent["👤 Phụ huynh (Client)"]
    Tutor["👨‍🏫 Gia sư (Tutor)"]

    subgraph SystemBoundary ["HỆ THỐNG CRM QUẢN LÝ VÀ ĐIỀU PHỐI GIA SƯ"]
        subgraph PkgAuth ["Chức năng Dùng chung"]
            UC_AUTH(["Đăng ký, Đăng nhập, Đổi MK & Đăng xuất"])
        end

        subgraph PkgAdmin ["Cổng Quản trị Admin (Admin CRM)"]
            UC_A1(["1. Quản lý người dùng"])
            UC_A2(["2. Duyệt hồ sơ gia sư"])
            UC_A3(["3. Điều phối ghép lớp & Hoàn cọc"])
            UC_A4(["4. Quản lý lớp học"])
            UC_A5(["5. Quản lý đánh giá"])
            UC_A6(["6. Báo cáo thống kê & Xuất Excel"])
        end

        subgraph PkgClient ["Cổng Phụ huynh (Client Portal)"]
            UC_C1(["1. Quản lý hồ sơ con"])
            UC_C2(["2. Yêu cầu tìm gia sư, Dạy thử & Chốt lịch"])
            UC_C3(["3. Theo dõi lớp học, Báo nghỉ & Đánh giá ca"])
        end

        subgraph PkgTutor ["Cổng Gia sư (Tutor Portal)"]
            UC_T1(["1. Quản lý hồ sơ & Gửi duyệt KYC"])
            UC_T2(["2. Danh sách lớp tuyển gia sư & Ứng tuyển"])
            UC_T3(["3. Quản lý yêu cầu, Nộp cọc & Nhận lịch"])
            UC_T4(["4. Quản lý lịch dạy & Báo dời lịch"])
            UC_T5(["5. Quản lý tiền cọc & Xác nhận hoàn"])
        end
    end

    Admin --- UC_AUTH
    Admin --- UC_A1
    Admin --- UC_A2
    Admin --- UC_A3
    Admin --- UC_A4
    Admin --- UC_A5
    Admin --- UC_A6

    Parent --- UC_AUTH
    Parent --- UC_C1
    Parent --- UC_C2
    Parent --- UC_C3

    Tutor --- UC_AUTH
    Tutor --- UC_T1
    Tutor --- UC_T2
    Tutor --- UC_T3
    Tutor --- UC_T4
    Tutor --- UC_T5
```

---

# PHẦN 2: CỔNG ADMIN (QUẢN TRỊ VIÊN) - 18 USE CASES

### Sơ đồ Use Case tổng quan Cổng Admin (Admin CRM Overview)
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph AdminPortal ["CỔNG QUẢN TRỊ VIÊN (ADMIN CRM)"]
        direction TB
        subgraph Sub_A1 ["1. Quản lý người dùng"]
            A1["UC-ADM-01..05: Xem DS, Tìm kiếm, Thêm, Sửa, Khóa TK"]
        end
        subgraph Sub_A2 ["2. Duyệt hồ sơ gia sư"]
            A2["UC-ADM-06..10: Xem DS, Chi tiết, Duyệt, Từ chối, Yêu cầu bổ sung"]
        end
        subgraph Sub_A3 ["3. Điều phối ghép lớp"]
            A3["UC-ADM-11..13: Xem yêu cầu, Ghép lớp, Xử lý hoàn cọc"]
        end
        subgraph Sub_A4 ["4. Quản lý lớp học"]
            A4["UC-ADM-14..15: Xem danh sách lớp, Xem chi tiết lớp học"]
        end
        subgraph Sub_A5 ["5. Quản lý đánh giá"]
            A5["UC-ADM-16: Xem danh sách đánh giá của phụ huynh"]
        end
        subgraph Sub_A6 ["6. Báo cáo thống kê"]
            A6["UC-ADM-17..18: Xem báo cáo thống kê, Xuất báo cáo Excel"]
        end
    end
    Admin --> Sub_A1
    Admin --> Sub_A2
    Admin --> Sub_A3
    Admin --> Sub_A4
    Admin --> Sub_A5
    Admin --> Sub_A6
```

---

## 2.1. Phân hệ Quản lý người dùng - UC-ADM-01 đến 05

### a) Sơ đồ phân rã Use Case: Quản lý người dùng
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph UC_QuanLyNguoiDung ["1. Quản lý người dùng"]
        ADM01["UC-ADM-01: Xem danh sách người dùng"]
        ADM02["UC-ADM-02: Tìm kiếm người dùng"]
        ADM03["UC-ADM-03: Thêm tài khoản"]
        ADM04["UC-ADM-04: Sửa tài khoản"]
        ADM05["UC-ADM-05: Khóa tài khoản"]
    end
    Admin --> ADM01
    Admin --> ADM02
    Admin --> ADM03
    Admin --> ADM04
    Admin --> ADM05
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-ADM-01: Xem danh sách người dùng
1. **Use Case ID & Tên:** `UC-ADM-01` - Xem danh sách người dùng (View Users List).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên tra cứu toàn bộ danh sách tài khoản người dùng trong hệ thống (gồm cả Phụ huynh và Gia sư), theo dõi trạng thái hoạt động và thông tin liên hệ.
4. **Sự kiện kích hoạt:** Quản trị viên bấm vào menu "Quản lý người dùng".
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập quyền Admin thành công.
6. **Hậu điều kiện:** Hiển thị danh sách tài khoản theo dạng bảng có phân trang và bộ lọc vai trò.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Quản lý người dùng" trên thanh điều hướng. | Hệ thống chuyển đến màn hình Quản lý người dùng. |
| 2 | | Hệ thống tải và hiển thị danh sách người dùng gồm: Họ tên, Số điện thoại, Email, Vai trò (Phụ huynh/Gia sư), Ngày đăng ký và Trạng thái (Đang hoạt động/Đang khóa). |

8. **Luồng rẽ nhánh:** Lọc theo vai trò (Chỉ xem Phụ huynh hoặc chỉ xem Gia sư) -> Hệ thống tự động lọc danh sách theo tiêu chí đã chọn.
9. **Luồng ngoại lệ:** Lỗi kết nối máy chủ -> Hiển thị thông báo "Không thể tải danh sách người dùng, vui lòng thử lại sau".
10. **Quy tắc nghiệp vụ:** Danh sách mặc định sắp xếp theo ngày đăng ký mới nhất lên đầu.

---

#### UC-ADM-02: Tìm kiếm người dùng
1. **Use Case ID & Tên:** `UC-ADM-02` - Tìm kiếm người dùng (Search Users).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên tìm nhanh tài khoản cụ thể theo từ khóa (Số điện thoại, Họ tên, Email).
4. **Sự kiện kích hoạt:** Nhập từ khóa vào ô tìm kiếm và bấm nút Tìm kiếm / phím Enter.
5. **Tiền điều kiện:** Đang ở màn hình Quản lý người dùng.
6. **Hậu điều kiện:** Danh sách hiển thị các người dùng khớp với tiêu chí tìm kiếm.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Nhập từ khóa tìm kiếm (SĐT hoặc Tên) vào ô tìm kiếm. | Hệ thống hỗ trợ gợi ý từ khóa. |
| 2 | Bấm nút "Tìm kiếm" hoặc gõ phím Enter. | Hệ thống thực hiện tra cứu danh sách người dùng phù hợp. |
| 3 | | Hiển thị các kết quả phù hợp kèm số lượng bản ghi tìm thấy. |

8. **Luồng rẽ nhánh:** Không tìm thấy kết quả nào -> Hệ thống hiển thị: "Không tìm thấy người dùng phù hợp với từ khóa đã nhập".
9. **Luồng ngoại lệ:** Nhập ký tự đặc biệt nguy hiểm -> Hệ thống tự động lọc sạch và yêu cầu nhập lại từ khóa hợp lệ.
10. **Quy tắc nghiệp vụ:** Tìm kiếm không phân biệt chữ hoa, chữ thường và hỗ trợ tìm kiếm theo chuỗi ký tự gần đúng.

---

#### UC-ADM-03: Thêm tài khoản người dùng
1. **Use Case ID & Tên:** `UC-ADM-03` - Thêm tài khoản người dùng (Create User Account).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên chủ động tạo mới tài khoản cho nhân viên nội bộ hoặc hỗ trợ tạo tài khoản Phụ huynh/Gia sư trực tiếp tại quầy tư vấn.
4. **Sự kiện kích hoạt:** Bấm nút "+ Thêm người dùng mới".
5. **Tiền điều kiện:** Quản trị viên có thẩm quyền quản trị.
6. **Hậu điều kiện:** Tài khoản mới được ghi nhận trong hệ thống; người dùng có thể dùng SĐT và mật khẩu được cấp để đăng nhập.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "+ Thêm người dùng mới". | Hệ thống hiển thị biểu mẫu khai báo thông tin tài khoản. |
| 2 | Nhập Họ tên, Số điện thoại, Email, chọn Vai trò (Phụ huynh/Gia sư) và Mật khẩu khởi tạo. | Hệ thống kiểm tra định dạng dữ liệu nhập. |
| 3 | Bấm "Lưu tài khoản". | Hệ thống kiểm tra số điện thoại chưa từng tồn tại trên hệ thống. |
| 4 | | Ghi nhận tạo tài khoản thành công và gửi thông báo hoàn tất. |

8. **Luồng rẽ nhánh:** Bấm nút "Hủy" -> Đóng biểu mẫu và không lưu dữ liệu.
9. **Luồng ngoại lệ:** Số điện thoại đã được đăng ký từ trước -> Hệ thống cảnh báo: "Số điện thoại này đã tồn tại trong hệ thống!".
10. **Quy tắc nghiệp vụ:** Mật khẩu khởi tạo có độ dài tối thiểu 6 ký tự. Số điện thoại phải đúng định dạng nhà mạng Việt Nam (10 chữ số).

---

#### UC-ADM-04: Sửa tài khoản người dùng
1. **Use Case ID & Tên:** `UC-ADM-04` - Sửa tài khoản người dùng (Update User Account).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên chỉnh sửa thông tin liên hệ, sửa lỗi chính tả họ tên hoặc hỗ trợ cập nhật số điện thoại cho người dùng khi có yêu cầu hỗ trợ.
4. **Sự kiện kích hoạt:** Bấm nút "Sửa" trên dòng người dùng tương ứng.
5. **Tiền điều kiện:** Tài khoản cần sửa đang tồn tại trong hệ thống.
6. **Hậu điều kiện:** Thông tin tài khoản được cập nhật dữ liệu mới.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Sửa" tại dòng người dùng muốn cập nhật. | Hệ thống mở biểu mẫu hiển thị dữ liệu hiện tại của tài khoản. |
| 2 | Chỉnh sửa các trường thông tin cần điều chỉnh (Họ tên, Email, Ghi chú hỗ trợ). | Hệ thống kiểm tra tính hợp lệ dữ liệu vừa nhập. |
| 3 | Bấm "Lưu thay đổi". | Hệ thống cập nhật dữ liệu và thông báo: "Cập nhật tài khoản thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Đóng form và giữ nguyên dữ liệu ban đầu.
9. **Luồng ngoại lệ:** Mất kết nối khi đang lưu -> Báo lỗi thử lại.
10. **Quy tắc nghiệp vụ:** Quản trị viên không được tùy tiện thay đổi số điện thoại nếu người dùng chưa gửi văn bản/tin nhắn xác thực chính chủ.

---

#### UC-ADM-05: Khóa tài khoản người dùng
1. **Use Case ID & Tên:** `UC-ADM-05` - Khóa tài khoản người dùng (Lock User Account).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên thực hiện vô hiệu hóa tài khoản vi phạm quy định trung tâm (bùng lịch dạy, gian lận học phí, quấy rối). Bắt buộc nhập lý do khóa tài khoản để hiển thị cho người dùng biết khi đăng nhập.
4. **Sự kiện kích hoạt:** Bấm nút "Khóa tài khoản" tại dòng người dùng vi phạm.
5. **Tiền điều kiện:** Tài khoản người dùng đang ở trạng thái Hoạt động.
6. **Hậu điều kiện:** Tài khoản chuyển sang trạng thái "Đã khóa"; phiên làm việc của người dùng bị hủy ngay lập tức.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Khóa tài khoản" tại người dùng cần xử lý. | Hệ thống hiển thị hộp thoại xác nhận kèm ô nhập lý do khóa. |
| 2 | Nhập lý do khóa vi phạm chi tiết (tối thiểu 10 ký tự) và chọn thời hạn khóa (Tạm thời 7 ngày / Vĩnh viễn). | Hệ thống kiểm tra lý do đã được điền. |
| 3 | Bấm nút "Xác nhận khóa". | Hệ thống ghi nhận trạng thái khóa, lưu vết lịch sử lý do và thu hồi toàn bộ quyền đăng nhập của người dùng. |
| 4 | | Thông báo: "Đã khóa tài khoản thành công!". |

8. **Luồng rẽ nhánh:** Mở khóa tài khoản đã bị khóa -> Quản trị viên bấm "Mở khóa", nhập lý do ân xá -> Hệ thống phục hồi trạng thái Hoạt động.
9. **Luồng ngoại lệ:** Bỏ trống ô lý do khóa -> Hệ thống yêu cầu: "Vui lòng nhập lý do khóa tài khoản trước khi xác nhận!".
10. **Quy tắc nghiệp vụ:** Khi tài khoản bị khóa, mọi ca dạy sắp tới hoặc yêu cầu đang chờ của người dùng sẽ bị hệ thống đóng băng và gửi thông báo cảnh báo đến bộ phận điều phối.

---

## 2.2. Phân hệ Duyệt hồ sơ gia sư - UC-ADM-06 đến 10

### a) Sơ đồ phân rã Use Case: Duyệt hồ sơ gia sư
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph UC_DuyetHoSoGiaSu ["2. Duyệt hồ sơ gia sư"]
        ADM06["UC-ADM-06: Xem danh sách hồ sơ"]
        ADM07["UC-ADM-07: Xem chi tiết hồ sơ"]
        ADM08["UC-ADM-08: Phê duyệt hồ sơ"]
        ADM09["UC-ADM-09: Từ chối hồ sơ"]
        ADM10["UC-ADM-10: Yêu cầu bổ sung hồ sơ"]
    end
    Admin --> ADM06
    Admin --> ADM07
    Admin --> ADM08
    Admin --> ADM09
    Admin --> ADM10
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-ADM-06: Xem danh sách hồ sơ gia sư
1. **Use Case ID & Tên:** `UC-ADM-06` - Xem danh sách hồ sơ gia sư (View Tutor Applications List).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên theo dõi danh sách tất cả hồ sơ gia sư đã nộp lên hệ thống, phân loại theo trạng thái: Chờ duyệt, Đã duyệt (Đã cấp tích xanh), Bị từ chối hoặc Cần bổ sung giấy tờ.
4. **Sự kiện kích hoạt:** Bấm chọn mục "Duyệt hồ sơ gia sư" trên menu.
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập hệ thống.
6. **Hậu điều kiện:** Danh sách hồ sơ hiển thị đầy đủ thông tin tóm tắt và số ngày chờ duyệt.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Duyệt hồ sơ gia sư" trên thanh điều hướng. | Hệ thống tải màn hình danh sách hồ sơ gia sư. |
| 2 | | Hiển thị bảng danh sách hồ sơ: Ảnh chân dung, Họ tên, Trường đào tạo, Môn đăng ký dạy, Ngày gửi duyệt, Trạng thái hồ sơ. |

8. **Luồng rẽ nhánh:** Chọn tab lọc "Chờ duyệt" -> Hệ thống chỉ hiển thị các hồ sơ mới nộp cần xử lý gấp.
9. **Luồng ngoại lệ:** Lỗi kết nối -> Báo lỗi thử lại.
10. **Quy tắc nghiệp vụ:** Ưu tiên hiển thị các hồ sơ nộp lâu nhất lên đầu danh sách để đảm bảo chỉ số SLA duyệt trong 24 giờ.

---

#### UC-ADM-07: Xem chi tiết hồ sơ gia sư
1. **Use Case ID & Tên:** `UC-ADM-07` - Xem chi tiết hồ sơ gia sư (View Tutor Detail Profile).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên xem hồ sơ năng lực toàn diện của gia sư, bao gồm lý lịch chi tiết, ảnh chụp 2 mặt Căn cước công dân (CCCD), ảnh thẻ sinh viên hoặc bằng tốt nghiệp đại học, chứng chỉ ngoại ngữ và danh mục các môn nhận dạy.
4. **Sự kiện kích hoạt:** Bấm nút "Xem chi tiết" trên một hồ sơ gia sư.
5. **Tiền điều kiện:** Đang ở danh sách hồ sơ gia sư.
6. **Hậu điều kiện:** Màn hình hiển thị đầy đủ toàn bộ giấy tờ xác thực cùng công cụ phóng to ảnh để đối soát.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm vào dòng hồ sơ gia sư cần thẩm định. | Hệ thống mở trang Chi tiết hồ sơ gia sư. |
| 2 | Quản trị viên xem xét thông tin cá nhân, tiểu sử, số tài khoản nhận tiền hoàn cọc. | Hệ thống cung cấp công cụ xem ảnh chứng chỉ / CCCD chất lượng cao, hỗ trợ xoay và phóng to ảnh. |

8. **Luồng rẽ nhánh:** Bấm xem ảnh bằng cấp -> Hệ thống mở cửa sổ xem trước ảnh kích thước lớn.
9. **Luồng ngoại lệ:** Ảnh tài liệu bị lỗi tải -> Hệ thống thông báo tệp ảnh bị hỏng và đề xuất yêu cầu gia sư tải lại.
10. **Quy tắc nghiệp vụ:** Quản trị viên đối soát kỹ số CCCD trên ảnh với thông tin gia sư đã khai báo để chống mạo danh.

---

#### UC-ADM-08: Phê duyệt hồ sơ gia sư
1. **Use Case ID & Tên:** `UC-ADM-08` - Phê duyệt hồ sơ gia sư (Approve Tutor Profile).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên xác nhận hồ sơ gia sư đầy đủ, giấy tờ thật và đạt chuẩn nghiệp vụ; cấp huy hiệu tích xanh xác thực KYC để gia sư bắt đầu được ứng tuyển và nhận lớp.
4. **Sự kiện kích hoạt:** Bấm nút "Phê duyệt hồ sơ".
5. **Tiền điều kiện:** Hồ sơ đang ở trạng thái "Chờ duyệt" hoặc "Đã bổ sung".
6. **Hậu điều kiện:** Trạng thái gia sư chuyển thành "Đã phê duyệt"; hệ thống gửi thông báo chúc mừng tới gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Tại màn hình chi tiết hồ sơ, bấm nút "Phê duyệt hồ sơ". | Hệ thống hiển thị hộp thoại xác nhận phê duyệt. |
| 2 | Bấm "Xác nhận duyệt". | Hệ thống cập nhật trạng thái gia sư sang `Đã duyệt KYC`, kích hoạt quyền nhận lớp dạy. |
| 3 | | Gửi thông báo chúc mừng qua ứng dụng/tin nhắn tới tài khoản gia sư. |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Đóng hộp thoại xác nhận.
9. **Luồng ngoại lệ:** Mất kết nối khi đang lưu -> Thông báo thử lại sau ít phút.
10. **Quy tắc nghiệp vụ:** Gia sư sau khi được duyệt mới xuất hiện trong bộ lọc ghép lớp tự động và được phép nộp cọc nhận lớp.

---

#### UC-ADM-09: Từ chối hồ sơ gia sư
1. **Use Case ID & Tên:** `UC-ADM-09` - Từ chối hồ sơ gia sư (Reject Tutor Profile).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên từ chối hồ sơ gia sư khi phát hiện bằng cấp giả mạo, vi phạm đạo đức nghiêm trọng hoặc không đáp ứng tiêu chuẩn giảng dạy của trung tâm.
4. **Sự kiện kích hoạt:** Bấm nút "Từ chối hồ sơ".
5. **Tiền điều kiện:** Hồ sơ gia sư đang chờ duyệt.
6. **Hậu điều kiện:** Hồ sơ chuyển sang trạng thái "Bị từ chối"; gia sư không thể nhận lớp.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Từ chối hồ sơ". | Hệ thống hiển thị biểu mẫu yêu cầu nhập lý do từ chối. |
| 2 | Nhập lý do từ chối cụ thể (ví dụ: Giấy tờ giả mạo, Không đáp ứng chuẩn kiến thức). | Hệ thống kiểm tra lý do bắt buộc. |
| 3 | Bấm "Xác nhận từ chối". | Cập nhật trạng thái hồ sơ thành `Bị từ chối`, gửi thông báo nêu rõ lý do cho gia sư. |

8. **Luồng rẽ nhánh:** Quản trị viên bấm "Hủy" -> Đóng biểu mẫu từ chối.
9. **Luồng ngoại lệ:** Để trống lý do -> Hệ thống yêu cầu: "Bắt buộc nhập lý do từ chối để thông báo cho ứng viên!".
10. **Quy tắc nghiệp vụ:** Hồ sơ bị từ chối do vi phạm quy chuẩn nghiêm trọng sẽ bị lưu vào danh sách đen (Blacklist).

---

#### UC-ADM-10: Yêu cầu bổ sung hồ sơ gia sư
1. **Use Case ID & Tên:** `UC-ADM-10` - Yêu cầu bổ sung hồ sơ gia sư (Request Profile Update).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên gửi yêu cầu gia sư chụp lại ảnh giấy tờ bị mờ, chụp thiếu góc cạnh hoặc bổ sung thông tin chứng chỉ môn học.
4. **Sự kiện kích hoạt:** Bấm nút "Yêu cầu bổ sung".
5. **Tiền điều kiện:** Hồ sơ gia sư đang ở trạng thái Chờ duyệt.
6. **Hậu điều kiện:** Trạng thái hồ sơ chuyển thành "Yêu cầu bổ sung"; gia sư nhận được lời nhắn chỉ dẫn cụ thể để tải lại.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Yêu cầu bổ sung". | Hệ thống mở ô nhập lời nhắn chỉ dẫn bổ sung hồ sơ. |
| 2 | Nhập lời nhắn hướng dẫn (ví dụ: Ảnh mặt sau CCCD bị chói sáng, vui lòng tải lại ảnh sắc nét). | Hệ thống ghi nhận nội dung tin nhắn. |
| 3 | Bấm "Gửi yêu cầu". | Hệ thống chuyển trạng thái hồ sơ thành `Cần bổ sung` và gửi thông báo khẩn tới gia sư. |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Đóng hộp thoại.
9. **Luồng ngoại lệ:** Không nhập nội dung hướng dẫn -> Báo lỗi yêu cầu nhập chi tiết mục cần bổ sung.
10. **Quy tắc nghiệp vụ:** Khi gia sư tải lại giấy tờ mới, hồ sơ sẽ tự động chuyển về trạng thái `Chờ duyệt` và nổi lên đầu danh sách thẩm định.

---

## 2.3. Phân hệ Điều phối ghép lớp - UC-ADM-11 đến 13

### a) Sơ đồ phân rã Use Case: Điều phối ghép lớp
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph UC_DieuPhoiGhepLop ["3. Điều phối ghép lớp"]
        ADM11["UC-ADM-11: Xem danh sách yêu cầu ghép lớp"]
        ADM12["UC-ADM-12: Ghép lớp cho gia sư"]
        ADM13["UC-ADM-13: Xử lý hoàn cọc"]
    end
    Admin --> ADM11
    Admin --> ADM12
    Admin --> ADM13
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-ADM-11: Xem danh sách yêu cầu ghép lớp
1. **Use Case ID & Tên:** `UC-ADM-11` - Xem danh sách yêu cầu ghép lớp (View Tutoring Requests List).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên theo dõi toàn bộ các yêu cầu tìm gia sư do phụ huynh đăng tải, phân loại theo trạng thái: Mới đăng, Đang tìm gia sư, Đã ghép chờ duyệt, Đang tiến hành dạy thử.
4. **Sự kiện kích hoạt:** Bấm chọn mục "Điều phối ghép lớp" trên thanh menu.
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị danh sách yêu cầu kèm bộ lọc môn học, khu vực quận/huyện, số buổi/tuần và mức học phí.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Điều phối ghép lớp" trên menu. | Hệ thống chuyển đến màn hình Điều phối ghép lớp. |
| 2 | | Hệ thống tải danh sách yêu cầu với các thông tin: Mã yêu cầu, Tên phụ huynh, Khối lớp, Môn học, Khu vực, Số buổi/tuần, Mức cọc yêu cầu, Trạng thái. |

8. **Luồng rẽ nhánh:** Lọc theo trạng thái "Chưa có gia sư" -> Hệ thống hiển thị các yêu cầu ưu tiên cần xử lý ghép lớp.
9. **Luồng ngoại lệ:** Lỗi đường truyền -> Thông báo tải lại trang.
10. **Quy tắc nghiệp vụ:** Các yêu cầu đã đăng quá 48 giờ chưa có người nhận sẽ được đánh dấu màu đỏ cảnh báo gấp.

---

#### UC-ADM-12: Ghép lớp gia sư
1. **Use Case ID & Tên:** `UC-ADM-12` - Ghép lớp gia sư (Match Tutor to Request).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên chọn gia sư có năng lực phù hợp (môn dạy, khu vực, lịch rảnh, điểm đánh giá cao) để gán vào yêu cầu tìm gia sư và gửi đề xuất cho phụ huynh phê duyệt.
4. **Sự kiện kích hoạt:** Bấm nút "Ghép gia sư" tại một yêu cầu tìm gia sư.
5. **Tiền điều kiện:** Yêu cầu đang ở trạng thái cần ghép; gia sư được chọn đã duyệt KYC và chưa bị trùng lịch dạy.
6. **Hậu điều kiện:** Yêu cầu chuyển sang trạng thái "Đã đề xuất gia sư"; phụ huynh nhận được thông báo hồ sơ gia sư đề xuất.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Ghép gia sư" tại yêu cầu đang chờ xử lý. | Hệ thống mở bảng danh sách gia sư gợi ý có cùng môn dạy và khu vực. |
| 2 | Quản trị viên chọn gia sư phù hợp nhất từ danh sách gợi ý. | Hệ thống hiển thị bản tóm tắt đối chiếu yêu cầu lớp học với hồ sơ gia sư. |
| 3 | Bấm nút "Xác nhận gửi đề xuất". | Hệ thống cập nhật trạng thái yêu cầu sang `Đã đề xuất gia sư` và gửi thông báo đến Phụ huynh. |

8. **Luồng rẽ nhánh:** Quản trị viên tìm gia sư theo tên/SĐT cụ thể -> Hệ thống hỗ trợ tìm kiếm trực tiếp trong danh sách gia sư đã duyệt.
9. **Luồng ngoại lệ:** Gia sư được chọn bị trùng lịch với lớp học khác -> Hệ thống cảnh báo: "Gia sư này đã có lịch dạy trùng với khung giờ yêu cầu!".
10. **Quy tắc nghiệp vụ:** Một yêu cầu tại một thời điểm chỉ gửi tối đa 1 hồ sơ gia sư ưu tiên để phụ huynh xem xét đánh giá.

---

#### UC-ADM-13: Xử lý hoàn cọc
1. **Use Case ID & Tên:** `UC-ADM-13` - Xử lý hoàn cọc (Process Deposit Refund).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên thực hiện xét duyệt và thực hiện hoàn tiền cọc cho gia sư trong các trường hợp: (1) Hai bên dạy thử xong không đi đến học chính thức không do lỗi gia sư; (2) Phụ huynh chốt giảm số buổi dạy/tuần; thực hiện chuyển khoản và tải ảnh biên lai chuyển tiền lên hệ thống.
4. **Sự kiện kích hoạt:** Bấm nút "Xử lý hoàn cọc" trên phiếu yêu cầu hoàn cọc.
5. **Tiền điều kiện:** Phiếu hoàn cọc đang ở trạng thái Chờ xử lý.
6. **Hậu điều kiện:** Phiếu cọc chuyển trạng thái "Đã chuyển tiền, Chờ gia sư xác nhận"; biên lai chuyển tiền được lưu trên hệ thống.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn phiếu hoàn cọc cần xử lý trong danh mục hoàn cọc. | Hệ thống hiển thị chi tiết: Họ tên gia sư, STK ngân hàng, Số tiền cần hoàn, Lý do hoàn cọc. |
| 2 | Quản trị viên thực hiện chuyển khoản cho gia sư qua ngân hàng bên ngoài. | Hệ thống chuẩn bị biểu mẫu ghi nhận mã giao dịch. |
| 3 | Quản trị viên quay lại hệ thống nhập Mã giao dịch ngân hàng và tải ảnh chụp biên lai chuyển tiền thành công. | Hệ thống kiểm tra tệp ảnh biên lai và mã giao dịch. |
| 4 | Bấm "Xác nhận đã chuyển tiền". | Hệ thống chuyển trạng thái sang `Đã thanh toán hoàn cọc` và gửi thông báo kèm ảnh biên lai đến Gia sư để xác nhận. |

8. **Luồng rẽ nhánh:** Gia sư vi phạm nghiêm trọng (đến muộn, bỏ buổi) dẫn đến dạy thử không đạt -> Quản trị viên chọn phương án "Giữ cọc vi phạm" kèm biên bản giải trình.
9. **Luồng ngoại lệ:** Thiếu ảnh biên lai chuyển tiền -> Hệ thống yêu cầu: "Bắt buộc tải ảnh biên lai ngân hàng làm căn cứ đối soát!".
10. **Quy tắc nghiệp vụ:** Mọi khoản hoàn cọc phải thực hiện chuyển đúng số tài khoản ngân hàng chính chủ mà gia sư đã đăng ký trong hồ sơ.

---

## 2.4. Phân hệ Quản lý lớp học - UC-ADM-14 đến 15

### a) Sơ đồ phân rã Use Case: Quản lý lớp học
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph UC_QuanLyLopHoc ["4. Quản lý lớp học"]
        ADM14["UC-ADM-14: Xem danh sách lớp học"]
        ADM15["UC-ADM-15: Xem chi tiết lớp học"]
    end
    Admin --> ADM14
    Admin --> ADM15
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-ADM-14: Xem danh sách lớp học
1. **Use Case ID & Tên:** `UC-ADM-14` - Xem danh sách lớp học (View Classes List).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên theo dõi kho dữ liệu toàn bộ các lớp học trong hệ thống, lọc theo trạng thái: Đang dạy thử, Đang học chính thức, Tạm dừng, Đã hoàn thành hoặc Đã hủy.
4. **Sự kiện kích hoạt:** Bấm menu "Quản lý lớp học".
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị danh sách lớp học tổng quan kèm thông tin Phụ huynh, Gia sư, môn học và tiến độ số buổi.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Quản lý lớp học" trên thanh điều hướng. | Hệ thống chuyển đến màn hình Quản lý lớp học. |
| 2 | | Hiển thị bảng danh sách lớp: Mã lớp, Phụ huynh, Học sinh, Gia sư phụ trách, Môn học, Số buổi/tuần, Ngày bắt đầu, Trạng thái lớp. |

8. **Luồng rẽ nhánh:** Lọc theo trạng thái lớp học -> Danh sách tự động cập nhật kết quả tương ứng.
9. **Luồng ngoại lệ:** Lỗi mạng -> Thông báo thử lại sau ít phút.
10. **Quy tắc nghiệp vụ:** Hỗ trợ xem nhanh sĩ số và tiến độ buổi dạy đã hoàn thành trên tổng số buổi dự kiến.

---

#### UC-ADM-15: Xem chi tiết lớp học
1. **Use Case ID & Tên:** `UC-ADM-15` - Xem chi tiết lớp học (View Class 360 Details).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên tra cứu góc nhìn toàn diện 360° của một lớp học: Hồ sơ học sinh, Hợp đồng thỏa thuận, Thời khóa biểu hàng tuần, Toàn bộ lịch sử điểm danh từng ca, Trạng thái tiền cọc và Nhật ký ghi nhận sau các buổi dạy.
4. **Sự kiện kích hoạt:** Bấm vào dòng lớp học cần tra cứu chi tiết.
5. **Tiền điều kiện:** Lớp học đang tồn tại trong hệ thống.
6. **Hậu điều kiện:** Màn hình hiển thị đầy đủ thông tin chi tiết và dòng thời gian hoạt động của lớp.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm vào mã lớp hoặc tên lớp học cần xem chi tiết. | Hệ thống mở trang Chi tiết lớp học 360°. |
| 2 | Quản trị viên tra cứu các tab thông tin: Tiến độ buổi học, Lịch sử điểm danh kèm ảnh bài giảng, Nhật ký dời lịch/báo nghỉ, Thông tin tiền cọc của lớp. | Hệ thống hiển thị trực quan các biểu đồ tiến độ và dòng thời gian hoạt động. |

8. **Luồng rẽ nhánh:** Xem nhật ký từng buổi -> Hệ thống hiển thị chi tiết nội dung kiến thức gia sư đã dạy và bài tập về nhà.
9. **Luồng ngoại lệ:** Lỗi tải dữ liệu lịch sử -> Thông báo thử lại.
10. **Quy tắc nghiệp vụ:** Cho phép quản trị viên tải xuống biên bản tổng kết lớp học khi lớp hoàn thành khóa học.

---

## 2.5. Phân hệ Quản lý đánh giá - UC-ADM-16

### a) Sơ đồ phân rã Use Case: Quản lý đánh giá
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph UC_QuanLyDanhGia ["5. Quản lý đánh giá"]
        ADM16["UC-ADM-16: Xem danh sách đánh giá của phụ huynh"]
    end
    Admin --> ADM16
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-ADM-16: Xem danh sách đánh giá của phụ huynh
1. **Use Case ID & Tên:** `UC-ADM-16` - Xem danh sách đánh giá của phụ huynh (View Parent Reviews).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên theo dõi toàn bộ danh sách phản hồi, chấm điểm số sao (1-5 sao) và nhận xét do phụ huynh gửi sau các ca dạy chính thức; hỗ trợ phát hiện các phản hồi tiêu cực để can thiệp kịp thời nâng cao chất lượng dịch vụ.
4. **Sự kiện kích hoạt:** Bấm menu "Quản lý đánh giá".
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập hệ thống.
6. **Hậu điều kiện:** Hiển thị danh sách đánh giá kèm bộ lọc theo số sao, môn học, gia sư được đánh giá.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Quản lý đánh giá" trên thanh điều hướng. | Hệ thống hiển thị màn hình danh sách đánh giá. |
| 2 | | Hiển thị bảng: Ngày đánh giá, Tên lớp học, Phụ huynh, Gia sư, Số sao chấm (1-5 sao), Nội dung phản hồi chi tiết. |
| 3 | Quản trị viên xem xét các phản hồi thấp sao (1-2 sao) để liên hệ gia đình nắm bắt tình hình và hòa giải. | Hệ thống cung cấp nút "Ghi chú xử lý" để admin lưu vết nội dung đã hỗ trợ phụ huynh. |

8. **Luồng rẽ nhánh:** Lọc theo các đánh giá dưới 3 sao -> Hệ thống gom nhóm các ca dạy có vấn đề để xử lý hỗ trợ khẩn cấp.
9. **Luồng ngoại lệ:** Không có đánh giá nào phù hợp bộ lọc -> Hiển thị "Không tìm thấy dữ liệu đánh giá".
10. **Quy tắc nghiệp vụ:** Đánh giá trong phân hệ này là đánh giá phát sinh định kỳ trong quá trình lớp dạy chính thức (khác với đánh giá buổi dạy thử tại khâu điều phối).

---

## 2.6. Phân hệ Báo cáo thống kê - UC-ADM-17 đến 18

### a) Sơ đồ phân rã Use Case: Báo cáo thống kê
```mermaid
flowchart LR
    Admin["🛡️ Quản trị viên"]
    subgraph UC_BaoCaoThongKe ["6. Báo cáo thống kê"]
        ADM17["UC-ADM-17: Xem báo cáo"]
        ADM18["UC-ADM-18: Xuất báo cáo Excel"]
    end
    Admin --> ADM17
    Admin --> ADM18
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-ADM-17: Xem báo cáo thống kê
1. **Use Case ID & Tên:** `UC-ADM-17` - Xem báo cáo thống kê (View Dashboard Reports).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên theo dõi các chỉ số tổng quan về vận hành trung tâm: Tổng số lớp mới, tỷ lệ ghép lớp thành công, tổng tiền cọc đã thu, tổng tiền cọc giữ lại làm doanh thu và tổng tiền cọc đã hoàn trả theo từng kỳ (tuần/tháng/quý).
4. **Sự kiện kích hoạt:** Bấm menu "Báo cáo thống kê".
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập quyền quản lý.
6. **Hậu điều kiện:** Hiển thị màn hình biểu đồ trực quan và bảng số liệu chỉ số vận hành.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Báo cáo thống kê" trên menu. | Hệ thống tải trang Báo cáo thống kê tổng quan. |
| 2 | Quản trị viên chọn khoảng thời gian cần xem (Từ ngày ... Đến ngày ...). | Hệ thống tính toán và làm mới các chỉ số: Doanh thu cọc, Tỷ lệ thành công, Số ca dạy hoàn thành. |
| 3 | | Hiển thị biểu đồ cột, biểu đồ tròn và bảng tóm tắt dòng tiền. |

8. **Luồng rẽ nhánh:** Chọn xem theo tháng hiện tại -> Hệ thống hiển thị số liệu tức thời của tháng.
9. **Luồng ngoại lệ:** Khoảng thời gian từ ngày lớn hơn đến ngày -> Cảnh báo chọn lại mốc thời gian hợp lý.
10. **Quy tắc nghiệp vụ:** Số liệu dòng tiền được đối soát chính xác 100% khớp với danh mục phiếu nộp cọc và phiếu hoàn cọc trên hệ thống.

---

#### UC-ADM-18: Xuất báo cáo (Excel)
1. **Use Case ID & Tên:** `UC-ADM-18` - Xuất báo cáo Excel (Export Reports to Excel).
2. **Tác nhân:** Quản trị viên (Chính).
3. **Mô tả:** Quản trị viên trích xuất toàn bộ dữ liệu thống kê lớp học, dòng tiền cọc và danh sách tài khoản ra tệp bảng tính Microsoft Excel để phục vụ công tác kế toán và lưu trữ định kỳ.
4. **Sự kiện kích hoạt:** Bấm nút "Xuất báo cáo Excel".
5. **Tiền điều kiện:** Đang xem báo cáo thống kê tại một khoảng thời gian xác định.
6. **Hậu điều kiện:** Tệp Excel chuẩn định dạng `.xlsx` được tải về máy tính của quản trị viên.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Xuất báo cáo Excel". | Hệ thống hiển thị lựa chọn loại dữ liệu cần xuất (Báo cáo tổng hợp, Danh sách cọc, Danh sách lớp học). |
| 2 | Quản trị viên chọn loại báo cáo và bấm "Bắt đầu xuất". | Hệ thống kết xuất dữ liệu sang định dạng bảng tính Excel. |
| 3 | | Hệ thống tự động tải tệp tin về máy tính người dùng và thông báo: "Xuất báo cáo thành công!". |

8. **Luồng rẽ nhánh:** Không có dữ liệu trong khoảng thời gian đã chọn -> Thông báo: "Không có dữ liệu để xuất báo cáo".
9. **Luồng ngoại lệ:** Lỗi máy chủ khi tạo tệp -> Thông báo thử lại sau ít phút.
10. **Quy tắc nghiệp vụ:** Tệp Excel xuất ra chuẩn tiếng Việt có dấu Unicode, hiển thị đúng các định dạng ngày tháng và tiền tệ Việt Nam Đồng (VNĐ).

---

# PHẦN 3: CỔNG PHỤ HUYNH (CLIENT PORTAL) - 16 USE CASES

### Sơ đồ Use Case tổng quan Cổng Phụ huynh (Client Portal Overview)
```mermaid
flowchart LR
    Parent["👤 Phụ huynh"]
    subgraph ClientPortal ["CỔNG PHỤ HUYNH (CLIENT PORTAL)"]
        direction TB
        subgraph Sub_C1 ["1. Quản lý hồ sơ con"]
            C1["UC-CLI-01..04: Xem, Thêm, Sửa, Xóa hồ sơ con"]
        end
        subgraph Sub_C2 ["2. Yêu cầu tìm gia sư"]
            C2["UC-CLI-05..12: Xem, Tạo, Sửa, Hủy yêu cầu; Xem, Chấp thuận, Từ chối gia sư; Đánh giá dạy thử"]
        end
        subgraph Sub_C3 ["3. Theo dõi lớp học"]
            C3["UC-CLI-13..16: Xem DS lớp, Chi tiết lớp, Báo nghỉ dời lịch, Đánh giá từng buổi"]
        end
    end
    Parent --> Sub_C1
    Parent --> Sub_C2
    Parent --> Sub_C3
```

---

## 3.1. Phân hệ Quản lý hồ sơ con - UC-CLI-01 đến 04

### a) Sơ đồ phân rã Use Case: Quản lý hồ sơ con
```mermaid
flowchart LR
    Parent["👤 Phụ huynh"]
    subgraph UC_HoSoCon ["1. Quản lý hồ sơ con"]
        CLI01["UC-CLI-01: Xem danh sách con"]
        CLI02["UC-CLI-02: Thêm hồ sơ con"]
        CLI03["UC-CLI-03: Sửa hồ sơ con"]
        CLI04["UC-CLI-04: Xóa hồ sơ con"]
    end
    Parent --> CLI01
    Parent --> CLI02
    Parent --> CLI03
    Parent --> CLI04
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-CLI-01: Xem danh sách hồ sơ con
1. **Use Case ID & Tên:** `UC-CLI-01` - Xem danh sách hồ sơ con (View Children List).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh tra cứu toàn bộ danh sách con cái đã tạo trong tài khoản để theo dõi thông tin khối lớp, trường học và học lực hiện tại.
4. **Sự kiện kích hoạt:** Bấm menu "Hồ sơ các con".
5. **Tiền điều kiện:** Phụ huynh đã đăng nhập vào hệ thống.
6. **Hậu điều kiện:** Hiển thị danh sách các thẻ học sinh cùng thông tin học tập.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Hồ sơ các con" trên thanh điều hướng. | Hệ thống chuyển đến trang Quản lý hồ sơ con. |
| 2 | | Tải và hiển thị danh sách các con: Họ tên, Ngày sinh, Khối lớp, Trường đang học, Học lực hiện tại, Mục tiêu phấn đấu. |

8. **Luồng rẽ nhánh:** Phụ huynh chưa tạo hồ sơ con nào -> Hiển thị giao diện hướng dẫn kèm nút "+ Thêm hồ sơ con đầu tiên".
9. **Luồng ngoại lệ:** Hết hạn phiên đăng nhập -> Yêu cầu đăng nhập lại.
10. **Quy tắc nghiệp vụ:** Phụ huynh chỉ được xem các hồ sơ con do chính tài khoản của mình tạo ra.

---

#### UC-CLI-02: Thêm hồ sơ con
1. **Use Case ID & Tên:** `UC-CLI-02` - Thêm hồ sơ con (Add Child Profile).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh khai báo thông tin của con em mình để làm cơ sở đăng ký các yêu cầu tìm gia sư phù hợp.
4. **Sự kiện kích hoạt:** Bấm nút "+ Thêm hồ sơ con".
5. **Tiền điều kiện:** Phụ huynh đang ở trang Quản lý hồ sơ con.
6. **Hậu điều kiện:** Hồ sơ con mới được lưu thành công và xuất hiện trên danh sách.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "+ Thêm hồ sơ con". | Hệ thống hiển thị biểu mẫu nhập thông tin học sinh. |
| 2 | Nhập Họ tên, Ngày sinh, Giới tính, Trường học, Khối lớp, Học lực hiện tại, Đặc điểm tính cách và Mục tiêu phấn đấu. | Hệ thống tự động gợi ý danh mục khối lớp (Lớp 1 đến Lớp 12). |
| 3 | Bấm nút "Lưu hồ sơ con". | Hệ thống kiểm tra dữ liệu bắt buộc và lưu thông tin. |
| 4 | | Đóng biểu mẫu, thông báo: "Thêm hồ sơ con thành công!" và cập nhật thẻ mới vào danh sách. |

8. **Luồng rẽ nhánh:** Bấm "Hủy bỏ" -> Đóng form, không lưu dữ liệu.
9. **Luồng ngoại lệ:** Để trống Họ tên hoặc Khối lớp -> Hệ thống đánh dấu đỏ và yêu cầu điền đầy đủ.
10. **Quy tắc nghiệp vụ:** Độ tuổi học sinh hợp lệ từ 4 đến 20 tuổi.

---

#### UC-CLI-03: Sửa hồ sơ con
1. **Use Case ID & Tên:** `UC-CLI-03` - Sửa hồ sơ con (Update Child Profile).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh cập nhật lại khối lớp mới, trường học, học lực hoặc mục tiêu khi con chuyển cấp hoặc thay đổi nhu cầu học tập.
4. **Sự kiện kích hoạt:** Bấm biểu tượng cây bút "Chỉnh sửa" trên thẻ hồ sơ con.
5. **Tiền điều kiện:** Hồ sơ con đang tồn tại trong danh sách.
6. **Hậu điều kiện:** Dữ liệu mới được cập nhật và hiển thị trên thẻ học sinh.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Chỉnh sửa" trên thẻ học sinh cần cập nhật. | Hệ thống mở biểu mẫu điền sẵn dữ liệu hiện tại của con. |
| 2 | Chỉnh sửa các thông tin cần thay đổi (Khối lớp, Học lực, Mục tiêu). | Hệ thống hỗ trợ kiểm tra tính hợp lệ dữ liệu. |
| 3 | Bấm "Lưu thay đổi". | Hệ thống cập nhật dữ liệu và thông báo: "Cập nhật hồ sơ thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Đóng form và giữ nguyên dữ liệu cũ.
9. **Luồng ngoại lệ:** Lỗi kết nối mạng -> Thông báo thử lại sau.
10. **Quy tắc nghiệp vụ:** Không cho phép chuyển nhượng hồ sơ con sang tài khoản phụ huynh khác.

---

#### UC-CLI-04: Xóa hồ sơ con
1. **Use Case ID & Tên:** `UC-CLI-04` - Xóa hồ sơ con (Delete Child Profile).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh xóa bỏ hồ sơ con không còn nhu cầu học; hệ thống tự động kiểm tra đảm bảo con không có lớp học nào đang hoạt động.
4. **Sự kiện kích hoạt:** Bấm biểu tượng thùng rác "Xóa" trên thẻ hồ sơ con.
5. **Tiền điều kiện:** Con không có lớp học nào đang dạy thử hoặc học chính thức.
6. **Hậu điều kiện:** Hồ sơ con được xóa khỏi danh sách của phụ huynh.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm biểu tượng "Xóa" trên thẻ học sinh. | Hệ thống hiển thị hộp thoại xác nhận: "Bạn có chắc chắn muốn xóa hồ sơ của bé [Tên con]?". |
| 2 | Phụ huynh bấm "Xác nhận xóa". | Hệ thống kiểm tra ràng buộc các lớp học của con. |
| 3 | | Xác nhận hợp lệ, hệ thống chuyển hồ sơ sang trạng thái ẩn và cập nhật lại danh sách. |
| 4 | | Thông báo: "Đã xóa hồ sơ con thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy bỏ" tại hộp thoại xác nhận -> Giữ nguyên hồ sơ con.
9. **Luồng ngoại lệ:** Con đang có lớp học hoạt động -> Hệ thống từ chối xóa và hiển thị cảnh báo: "Không thể xóa do bé đang có lớp học hoạt động. Vui lòng kết thúc lớp học trước!".
10. **Quy tắc nghiệp vụ:** Dữ liệu học tập cũ vẫn được lưu trữ bảo mật để phục vụ đối soát khi cần thiết.

---

## 3.2. Phân hệ Yêu cầu tìm gia sư - UC-CLI-05 đến 12

### a) Sơ đồ phân rã Use Case: Yêu cầu tìm gia sư
```mermaid
flowchart LR
    Parent["👤 Phụ huynh"]
    subgraph UC_YeuCauTimGiaSu ["2. Yêu cầu tìm gia sư"]
        CLI05["UC-CLI-05: Xem danh sách yêu cầu"]
        CLI06["UC-CLI-06: Tạo yêu cầu tìm gia sư"]
        CLI07["UC-CLI-07: Sửa yêu cầu tìm gia sư"]
        CLI08["UC-CLI-08: Hủy yêu cầu tìm gia sư"]
        CLI09["UC-CLI-09: Xem hồ sơ gia sư đề xuất"]
        CLI10["UC-CLI-10: Chấp thuận gia sư"]
        CLI11["UC-CLI-11: Từ chối gia sư"]
        CLI12["UC-CLI-12: Đánh giá dạy thử"]
    end
    Parent --> CLI05
    Parent --> CLI06
    Parent --> CLI07
    Parent --> CLI08
    Parent --> CLI09
    Parent --> CLI10
    Parent --> CLI11
    Parent --> CLI12
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-CLI-05: Xem danh sách yêu cầu tìm gia sư
1. **Use Case ID & Tên:** `UC-CLI-05` - Xem danh sách yêu cầu tìm gia sư (View Tutor Requests).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh theo dõi toàn bộ các yêu cầu tìm gia sư đã tạo cùng tiến độ xử lý trực quan: Đang tìm gia sư, Đã có đề xuất, Đang hẹn dạy thử, Đã chốt lớp.
4. **Sự kiện kích hoạt:** Bấm menu "Yêu cầu tìm gia sư".
5. **Tiền điều kiện:** Phụ huynh đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị danh sách các phiếu yêu cầu kèm thẻ trạng thái màu sắc rõ ràng.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Yêu cầu tìm gia sư" trên menu. | Hệ thống chuyển đến màn hình Quản lý yêu cầu. |
| 2 | | Tải và hiển thị danh sách các yêu cầu: Tên con, Môn học, Số buổi/tuần, Mức học phí đề xuất, Ngày tạo và Trạng thái hiện tại. |

8. **Luồng rẽ nhánh:** Chưa có yêu cầu nào -> Hiển thị nút bấm "+ Tạo yêu cầu tìm gia sư mới".
9. **Luồng ngoại lệ:** Lỗi kết nối -> Báo lỗi thử lại.
10. **Quy tắc nghiệp vụ:** Hiển thị nổi bật thông báo màu xanh khi có hồ sơ gia sư mới được trung tâm đề xuất.

---

#### UC-CLI-06: Tạo yêu cầu tìm gia sư
1. **Use Case ID & Tên:** `UC-CLI-06` - Tạo yêu cầu tìm gia sư (Create Tutor Request).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh đăng yêu cầu tuyển gia sư mới cho con: Chọn con, môn học, lịch rảnh trong tuần, số buổi/tuần (làm căn cứ tính tiền cọc cho gia sư) và mức học phí mong muốn.
4. **Sự kiện kích hoạt:** Bấm nút "+ Đăng yêu cầu tìm gia sư".
5. **Tiền điều kiện:** Phụ huynh đã tạo ít nhất một hồ sơ con.
6. **Hậu điều kiện:** Yêu cầu mới được tạo với trạng thái "Đang tìm gia sư", hiển thị trên sàn tuyển gia sư của hệ thống.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "+ Đăng yêu cầu tìm gia sư". | Hệ thống hiển thị biểu mẫu đăng ký yêu cầu. |
| 2 | Chọn con em cần học, môn học, số buổi/tuần (ví dụ: 2 buổi/tuần), mức học phí dự kiến, địa chỉ học và các buổi rảnh trong tuần. | Hệ thống tự động tính toán mức cọc gia sư sẽ phải nộp theo công thức: Số buổi x 250,000 VNĐ. |
| 3 | Phụ huynh kiểm tra lại thông tin và bấm "Đăng yêu cầu". | Hệ thống lưu yêu cầu mới và chuyển đến bộ phận điều phối Admin. |
| 4 | | Thông báo: "Đăng yêu cầu tìm gia sư thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy bỏ" -> Đóng form, không lưu yêu cầu.
9. **Luồng ngoại lệ:** Chưa chọn môn học hoặc số buổi -> Hệ thống yêu cầu bổ sung thông tin bắt buộc.
10. **Quy tắc nghiệp vụ:** Số buổi học trong tuần phải từ 1 đến 7 buổi. Mức học phí phải lớn hơn 0 VNĐ.

---

#### UC-CLI-07: Sửa yêu cầu tìm gia sư (khi chưa có gia sư ứng tuyển)
1. **Use Case ID & Tên:** `UC-CLI-07` - Sửa yêu cầu tìm gia sư (Update Tutor Request).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh điều chỉnh lại môn học, số buổi, khung giờ học hoặc mức học phí mong muốn khi yêu cầu vẫn đang ở trạng thái mới tạo, chưa có gia sư nào ứng tuyển hoặc chưa được ghép lớp.
4. **Sự kiện kích hoạt:** Bấm nút "Sửa" trên phiếu yêu cầu đang chờ.
5. **Tiền điều kiện:** Yêu cầu đang ở trạng thái `Đang tìm gia sư` (chưa có gia sư ứng tuyển/chưa ghép).
6. **Hậu điều kiện:** Thông tin yêu cầu được cập nhật dữ liệu mới.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Sửa yêu cầu" tại phiếu yêu cầu chưa có gia sư ứng tuyển. | Hệ thống mở biểu mẫu chứa thông tin hiện tại của yêu cầu. |
| 2 | Phụ huynh thay đổi các thông tin cần điều chỉnh (ví dụ: đổi giờ học, tăng học phí để tìm gia sư nhanh hơn). | Hệ thống hỗ trợ kiểm tra tính hợp lệ. |
| 3 | Bấm nút "Lưu thay đổi". | Hệ thống cập nhật nội dung yêu cầu và thông báo thành công. |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Đóng form và giữ nguyên yêu cầu cũ.
9. **Luồng ngoại lệ:** Yêu cầu đã có gia sư ứng tuyển trong lúc đang sửa -> Hệ thống từ chối cập nhật và thông báo: "Yêu cầu đã có gia sư ứng tuyển, không thể chỉnh sửa trực tiếp. Vui lòng liên hệ trung tâm!".
10. **Quy tắc nghiệp vụ:** Chỉ cho phép sửa yêu cầu khi chưa có bất kỳ gia sư nào ứng tuyển hoặc được đề xuất.

---

#### UC-CLI-08: Hủy yêu cầu tìm gia sư
1. **Use Case ID & Tên:** `UC-CLI-08` - Hủy yêu cầu tìm gia sư (Cancel Tutor Request).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh chủ động hủy bỏ yêu cầu khi gia đình thay đổi kế hoạch hoặc đã tìm được gia sư qua người quen giới thiệu (khi chưa chốt dạy thử).
4. **Sự kiện kích hoạt:** Bấm nút "Hủy yêu cầu".
5. **Tiền điều kiện:** Yêu cầu chưa bước vào giai đoạn chốt lớp học chính thức.
6. **Hậu điều kiện:** Yêu cầu chuyển sang trạng thái "Đã hủy", ngừng hiển thị trên sàn tuyển dụng.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Hủy yêu cầu" trên phiếu yêu cầu tìm gia sư. | Hệ thống hiển thị hộp thoại xác nhận hủy kèm ô nhập lý do hủy. |
| 2 | Phụ huynh chọn lý do hủy (Đã tìm được gia sư khác, Thay đổi kế hoạch học...) và bấm "Xác nhận hủy". | Hệ thống cập nhật trạng thái yêu cầu sang `Đã hủy`. |
| 3 | | Thông báo: "Hủy yêu cầu thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Không hủy" -> Đóng hộp thoại.
9. **Luồng ngoại lệ:** Yêu cầu đã có gia sư nộp cọc và đang chuẩn bị dạy thử -> Hệ thống yêu cầu liên hệ trực tiếp Admin để xử lý hoàn cọc theo quy định.
10. **Quy tắc nghiệp vụ:** Khi phụ huynh hủy yêu cầu hợp lệ, hệ thống sẽ tự động gỡ yêu cầu khỏi sàn tìm việc của gia sư.

---

#### UC-CLI-09: Xem hồ sơ gia sư đề xuất ghép lớp
1. **Use Case ID & Tên:** `UC-CLI-09` - Xem hồ sơ gia sư đề xuất ghép lớp (View Proposed Tutor Profile).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh xem thông tin lý lịch chi tiết của gia sư do trung tâm đề xuất hoặc ứng tuyển: Họ tên, trường đại học, chuyên ngành, kinh nghiệm giảng dạy, chứng chỉ và điểm đánh giá uy tín.
4. **Sự kiện kích hoạt:** Bấm nút "Xem hồ sơ gia sư" trên thông báo đề xuất ghép lớp.
5. **Tiền điều kiện:** Yêu cầu tìm gia sư đã được ghép hồ sơ đề xuất.
6. **Hậu điều kiện:** Hiển thị đầy đủ trang thông tin năng lực của gia sư (ẩn số điện thoại cá nhân).
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm xem thông báo "Đã có gia sư phù hợp được đề xuất". | Hệ thống mở trang xem hồ sơ gia sư đề xuất. |
| 2 | Phụ huynh đọc lý lịch, video giới thiệu (nếu có), thành tích học tập và các đánh giá từ phụ huynh khác. | Hệ thống hiển thị nút "Chấp thuận" và nút "Từ chối". |

8. **Luồng rẽ nhánh:** Phụ huynh cần cân nhắc thêm -> Bấm nút "Quay lại" để trao đổi với gia đình trước khi phản hồi.
9. **Luồng ngoại lệ:** Gia sư đã rút đơn ứng tuyển trước đó -> Hệ thống thông báo và đề xuất gia sư khác.
10. **Quy tắc nghiệp vụ:** Để bảo vệ quyền riêng tư và chống bỏ qua trung tâm, số điện thoại và địa chỉ nhà chi tiết của gia sư chưa được hiển thị tại bước này.

---

#### UC-CLI-10: Chấp thuận gia sư (chốt buổi dạy thử)
1. **Use Case ID & Tên:** `UC-CLI-10` - Chấp thuận gia sư (Accept Tutor & Schedule Trial).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh đồng ý với gia sư được đề xuất và thực hiện chốt ngày giờ cho buổi dạy thử đầu tiên tại nhà.
4. **Sự kiện kích hoạt:** Bấm nút "Chấp thuận gia sư".
5. **Tiền điều kiện:** Đang xem hồ sơ gia sư đề xuất.
6. **Hậu điều kiện:** Yêu cầu chuyển trạng thái "Chờ gia sư nộp cọc & xác nhận dạy thử"; thông báo lịch dạy thử được gửi đến gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Chấp thuận gia sư". | Hệ thống hiển thị hộp thoại chốt lịch dạy thử. |
| 2 | Phụ huynh chọn ngày, giờ bắt đầu buổi dạy thử và ghi chú địa chỉ nhà chi tiết đón tiếp gia sư. | Hệ thống kiểm tra thời gian dạy thử hợp lệ (không trong quá khứ). |
| 3 | Bấm nút "Xác nhận chốt lịch dạy thử". | Hệ thống lưu thông tin lịch hẹn dạy thử, cập nhật trạng thái yêu cầu và gửi thông báo yêu cầu gia sư nộp cọc cam kết. |
| 4 | | Thông báo: "Chấp thuận gia sư thành công! Hệ thống đang chờ gia sư nộp cọc để xác nhận buổi dạy thử!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Giữ nguyên trạng thái chờ duyệt.
9. **Luồng ngoại lệ:** Chọn ngày giờ dạy thử trùng vào thời điểm gia sư bận lịch khác -> Hệ thống đề xuất chọn khung giờ khác.
10. **Quy tắc nghiệp vụ:** Khi phụ huynh chấp thuận và chốt lịch thử, gia sư có thời hạn 24 giờ để hoàn tất nộp tiền cọc bảo đảm.

---

#### UC-CLI-11: Từ chối gia sư
1. **Use Case ID & Tên:** `UC-CLI-11` - Từ chối gia sư (Reject Proposed Tutor).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh từ chối gia sư được đề xuất do chưa thấy phù hợp về phong cách hoặc chuyên ngành; cung cấp lý do để trung tâm điều phối gia sư khác tốt hơn.
4. **Sự kiện kích hoạt:** Bấm nút "Từ chối gia sư".
5. **Tiền điều kiện:** Đang xem hồ sơ gia sư được đề xuất.
6. **Hậu điều kiện:** Hồ sơ gia sư bị gỡ khỏi yêu cầu; yêu cầu quay về trạng thái "Đang tìm gia sư".
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Từ chối gia sư". | Hệ thống hiển thị hộp thoại xác nhận từ chối kèm danh mục lý do. |
| 2 | Phụ huynh chọn lý do từ chối (Kinh nghiệm chưa phù hợp, Muốn gia sư trường khác, Xa khu vực...) và bấm "Xác nhận". | Hệ thống cập nhật phản hồi, gỡ gia sư khỏi yêu cầu. |
| 3 | | Thông báo: "Đã ghi nhận phản hồi! Trung tâm sẽ điều phối gia sư khác phù hợp hơn cho gia đình!". |

8. **Luồng rẽ nhánh:** Bấm "Đóng" -> Không thực hiện từ chối.
9. **Luồng ngoại lệ:** Lỗi kết nối -> Thử lại.
10. **Quy tắc nghiệp vụ:** Phụ huynh có quyền từ chối tối đa 3 lần để trung tâm tìm kiếm ứng viên ưng ý nhất.

---

#### UC-CLI-12: Đánh giá dạy thử (Chốt lịch chính thức hoặc Tìm gia sư mới)
1. **Use Case ID & Tên:** `UC-CLI-12` - Đánh giá dạy thử (Evaluate Trial & Finalize).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Sau khi gia sư hoàn thành buổi dạy thử tại nhà, phụ huynh thực hiện đánh giá: Nếu **Đạt** thì chốt thời khóa biểu học chính thức gửi cho gia sư để bắt đầu lớp học; Nếu **Không đạt** thì gửi nhận xét lý do để trung tâm đối soát hoàn cọc cho gia sư và tìm gia sư mới thay thế.
4. **Sự kiện kích hoạt:** Bấm nút "Đánh giá buổi dạy thử" trên phiếu yêu cầu.
5. **Tiền điều kiện:** Buổi dạy thử đã diễn ra và được gia sư xác nhận hoàn thành.
6. **Hậu điều kiện:**
   - *Nếu Đạt:* Lớp học chính thức được khởi tạo, gửi thời khóa biểu chính thức sang gia sư.
   - *Nếu Không đạt:* Yêu cầu được chuyển sang bộ phận Admin xét hoàn cọc và khởi động lại luồng tìm gia sư mới.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Đánh giá buổi dạy thử". | Hệ thống hiển thị biểu mẫu nghiệm thu buổi dạy thử. |
| 2 | Phụ huynh chọn kết quả đánh giá: **"ĐẠT (Hài lòng)"** hoặc **"KHÔNG ĐẠT"**. | Hệ thống điều chỉnh form theo lựa chọn tương ứng. |
| 3a | *Trường hợp chọn ĐẠT:* Phụ huynh chốt thời khóa biểu học chính thức (các thứ trong tuần, giờ học) và chốt lại số buổi/tuần. | Hệ thống ghi nhận lịch học chính thức, khởi tạo lớp học và gửi thông báo xác nhận sang Gia sư. |
| 3b | *Trường hợp chọn KHÔNG ĐẠT:* Phụ huynh nhập lý do không đạt (Phương pháp chưa cuốn hút, Con chưa tiếp thu được...). | Hệ thống chuyển dữ liệu sang phân hệ Điều phối Admin để xét hoàn cọc cho gia sư và tự động tìm gia sư mới cho phụ huynh. |
| 4 | Bấm "Gửi đánh giá". | Hệ thống thông báo kết quả đánh giá dạy thử đã được ghi nhận thành công. |

8. **Luồng rẽ nhánh:** Phụ huynh chốt giảm số buổi/tuần (ví dụ từ 3 buổi xuống 2 buổi) -> Hệ thống tự động tính toán số tiền hoàn cọc chênh lệch để chuyển sang danh sách hoàn cọc của Admin.
9. **Luồng ngoại lệ:** Quá 48 giờ sau buổi thử phụ huynh không đánh giá -> Hệ thống gửi tin nhắn nhắc nhở và nhân viên trung tâm sẽ gọi điện hỗ trợ trực tiếp.
10. **Quy tắc nghiệp vụ:** Khi phụ huynh bấm ĐẠT và chốt lịch chính thức, lớp học được kích hoạt và gia sư không được tự ý bỏ lớp nếu không có lý do chính đáng.

---

## 3.3. Phân hệ Theo dõi lớp học - UC-CLI-13 đến 16

### a) Sơ đồ phân rã Use Case: Theo dõi lớp học
```mermaid
flowchart LR
    Parent["👤 Phụ huynh"]
    subgraph UC_TheoDoiLopHoc ["3. Theo dõi lớp học"]
        CLI13["UC-CLI-13: Xem danh sách lớp học"]
        CLI14["UC-CLI-14: Xem chi tiết lớp học"]
        CLI15["UC-CLI-15: Tạo yêu cầu báo nghỉ dời lịch"]
        CLI16["UC-CLI-16: Đánh giá gia sư qua từng buổi học"]
    end
    Parent --> CLI13
    Parent --> CLI14
    Parent --> CLI15
    Parent --> CLI16
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-CLI-13: Xem danh sách lớp học
1. **Use Case ID & Tên:** `UC-CLI-13` - Xem danh sách lớp học (View Enrolled Classes).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh xem toàn bộ các lớp học chính thức đang vận hành của các con, theo dõi môn học, gia sư đang dạy và số buổi đã hoàn thành.
4. **Sự kiện kích hoạt:** Bấm menu "Lớp học của con".
5. **Tiền điều kiện:** Phụ huynh đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị danh sách các thẻ lớp học đang hoạt động.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Lớp học của con" trên menu. | Hệ thống chuyển đến màn hình Danh sách lớp học. |
| 2 | | Tải và hiển thị thẻ các lớp học: Tên môn học, Con theo học, Gia sư phụ trách, Tiến độ buổi học (ví dụ: Đã học 8/24 buổi), Thời khóa biểu tóm tắt. |

8. **Luồng rẽ nhánh:** Chọn xem các lớp đã kết thúc trong quá khứ -> Hệ thống chuyển sang tab "Lớp đã hoàn thành".
9. **Luồng ngoại lệ:** Lỗi đường truyền -> Thông báo tải lại trang.
10. **Quy tắc nghiệp vụ:** Phụ huynh có thể xem số điện thoại và liên hệ trực tiếp gia sư phụ trách ngay trên thẻ lớp học.

---

#### UC-CLI-14: Xem chi tiết lớp học
1. **Use Case ID & Tên:** `UC-CLI-14` - Xem chi tiết lớp học (View Class Details & Diary).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh xem thông tin toàn diện của lớp học: Thời khóa biểu chi tiết, nhật ký giảng dạy từng buổi kèm nhận xét của gia sư, bài tập về nhà và lịch sử các buổi đã điểm danh.
4. **Sự kiện kích hoạt:** Bấm vào một lớp học trong danh sách lớp.
5. **Tiền điều kiện:** Đang ở danh sách lớp học.
6. **Hậu điều kiện:** Màn hình hiển thị đầy đủ thông tin chi tiết và nhật ký học tập.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn lớp học cần theo dõi chi tiết. | Hệ thống mở trang Chi tiết lớp học. |
| 2 | Phụ huynh tra cứu các mục: Lịch học cố định trong tuần, Danh sách các buổi đã học, Đọc nhận xét học lực của con sau từng buổi do gia sư ghi nhận. | Hệ thống hiển thị rõ ràng từng ca dạy, ngày giờ học và trạng thái điểm danh. |

8. **Luồng rẽ nhánh:** Xem ảnh bài tập gia sư chụp đính kèm -> Hệ thống mở cửa sổ xem trước ảnh bài vở của con.
9. **Luồng ngoại lệ:** Lỗi tải nhật ký -> Thông báo thử lại sau.
10. **Quy tắc nghiệp vụ:** Nhật ký buổi học được đồng bộ theo thời gian thực ngay sau khi gia sư điểm danh kết thúc ca dạy.

---

#### UC-CLI-15: Tạo yêu cầu báo nghỉ dời lịch
1. **Use Case ID & Tên:** `UC-CLI-15` - Tạo yêu cầu báo nghỉ dời lịch (Request Reschedule / Leave).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Khi gia đình có việc bận đột xuất hoặc con bị ốm, phụ huynh chủ động gửi thông báo xin nghỉ ca dạy có phép trước giờ học và đề xuất khung giờ học bù thay thế để bảo toàn số buổi.
4. **Sự kiện kích hoạt:** Bấm nút "Báo nghỉ / Dời lịch" trên ca dạy sắp diễn ra.
5. **Tiền điều kiện:** Ca dạy xin nghỉ chưa bắt đầu (phải báo trước tối thiểu 2 giờ).
6. **Hậu điều kiện:** Ca học được gắn cờ "Xin nghỉ có phép", gửi thông báo tới gia sư kèm đề xuất ca học bù mới.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Tại ca dạy sắp tới trong tuần, bấm nút "Báo nghỉ / Dời lịch". | Hệ thống hiển thị biểu mẫu xin nghỉ học và chọn lịch bù. |
| 2 | Phụ huynh chọn lý do xin nghỉ (Việc gia đình, Con bị ốm, Trùng lịch thi ở trường...) và chọn ngày giờ đề xuất học bù. | Hệ thống kiểm tra thời gian báo nghỉ có đúng quy định (trước giờ dạy tối thiểu 2 giờ). |
| 3 | Bấm "Gửi yêu cầu". | Hệ thống cập nhật trạng thái ca học thành `Nghỉ có phép`, gửi thông báo đến Gia sư để thống nhất lịch bù. |
| 4 | | Thông báo: "Gửi yêu cầu báo nghỉ thành công!". |

8. **Luồng rẽ nhánh:** Gia sư đồng ý lịch học bù đề xuất -> Ca học mới tự động cập nhật vào thời khóa biểu của con.
9. **Luồng ngoại lệ:** Báo nghỉ quá sát giờ học (dưới 2 giờ) -> Hệ thống cảnh báo vi phạm quy chế và nhắc nhở gọi điện trực tiếp cho gia sư.
10. **Quy tắc nghiệp vụ:** Báo nghỉ có phép không bị trừ vào số buổi đã học của học sinh.

---

#### UC-CLI-16: Đánh giá gia sư qua từng buổi học
1. **Use Case ID & Tên:** `UC-CLI-16` - Đánh giá gia sư qua từng buổi học (Rate Tutor Per Session).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Sau mỗi buổi học chính thức đã hoàn thành, phụ huynh gửi đánh giá chất lượng (chấm điểm từ 1 đến 5 sao) và để lại lời nhận xét về mức độ tận tâm, tác phong và khả năng truyền đạt của gia sư.
4. **Sự kiện kích hoạt:** Bấm nút "Đánh giá buổi học" tại ca dạy vừa kết thúc.
5. **Tiền điều kiện:** Ca dạy đã được gia sư điểm danh hoàn thành.
6. **Hậu điều kiện:** Đánh giá được ghi nhận vào lịch sử lớp học và tích lũy vào điểm uy tín của gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Đánh giá buổi học" tại buổi học vừa hoàn tất. | Hệ thống mở biểu mẫu chấm điểm đánh giá. |
| 2 | Phụ huynh chọn số sao đánh giá (từ 1 sao đến 5 sao) và nhập nhận xét chi tiết (Gia sư dạy nhiệt tình, Đúng giờ...). | Hệ thống ghi nhận số điểm số sao. |
| 3 | Bấm "Gửi đánh giá". | Hệ thống lưu đánh giá vào hệ thống, cập nhật điểm trung bình của gia sư và gửi lời cảm ơn phụ huynh. |
| 4 | | Thông báo: "Cảm ơn bạn đã gửi đánh giá chất lượng buổi học!". |

8. **Luồng rẽ nhánh:** Đánh giá từ 1 đến 2 sao -> Hệ thống tự động gửi cảnh báo chất lượng đến phân hệ Quản lý đánh giá của Admin để hỗ trợ kịp thời.
9. **Luồng ngoại lệ:** Ca học đã được đánh giá trước đó -> Hệ thống hiển thị đánh giá cũ và không cho phép đánh giá lặp lại.
10. **Quy tắc nghiệp vụ:** Đánh giá này là kênh kiểm soát chất lượng dịch vụ định kỳ xuyên suốt quá trình học tập chính thức của con.

---

# PHẦN 4: CỔNG GIA SƯ (TUTOR PORTAL) - 14 USE CASES

### Sơ đồ Use Case tổng quan Cổng Gia sư (Tutor Portal Overview)
```mermaid
flowchart LR
    Tutor["👨‍🏫 Gia sư"]
    subgraph TutorPortal ["CỔNG GIA SƯ (TUTOR PORTAL)"]
        direction TB
        subgraph Sub_T1 ["1. Quản lý hồ sơ"]
            T1["UC-TUT-01..05: Xem, Thêm, Sửa, Xóa hồ sơ; Gửi yêu cầu duyệt KYC"]
        end
        subgraph Sub_T2 ["2. DS lớp tuyển gia sư"]
            T2["UC-TUT-06..07: Xem danh sách lớp, Ứng tuyển nhận lớp"]
        end
        subgraph Sub_T3 ["3. Quản lý ứng tuyển"]
            T3["UC-TUT-08..10: Xem yêu cầu, Nộp cọc VietQR, Xác nhận lịch học chính thức"]
        end
        subgraph Sub_T4 ["4. Quản lý lịch dạy"]
            T4["UC-TUT-11..12: Xem lịch dạy, Báo dời lịch dạy"]
        end
        subgraph Sub_T5 ["5. Quản lý tiền cọc"]
            T5["UC-TUT-13..14: Xem lịch sử cọc, Xác nhận tiền hoàn cọc"]
        end
    end
    Tutor --> Sub_T1
    Tutor --> Sub_T2
    Tutor --> Sub_T3
    Tutor --> Sub_T4
    Tutor --> Sub_T5
```

---

## 4.1. Phân hệ Quản lý hồ sơ - UC-TUT-01 đến 05

### a) Sơ đồ phân rã Use Case: Quản lý hồ sơ gia sư
```mermaid
flowchart LR
    Tutor["👨‍🏫 Gia sư"]
    subgraph UC_QuanLyHoSoGiaSu ["1. Quản lý hồ sơ"]
        TUT01["UC-TUT-01: Xem hồ sơ"]
        TUT02["UC-TUT-02: Thêm thông tin hồ sơ"]
        TUT03["UC-TUT-03: Sửa thông tin hồ sơ"]
        TUT04["UC-TUT-04: Xóa thông tin hồ sơ"]
        TUT05["UC-TUT-05: Gửi yêu cầu duyệt hồ sơ"]
    end
    Tutor --> TUT01
    Tutor --> TUT02
    Tutor --> TUT03
    Tutor --> TUT04
    Tutor --> TUT05
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-TUT-01: Xem hồ sơ cá nhân
1. **Use Case ID & Tên:** `UC-TUT-01` - Xem hồ sơ cá nhân (View Tutor Profile).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư xem toàn bộ hồ sơ năng lực của mình gồm: Thông tin cá nhân, trường đại học, bằng cấp, số tài khoản nhận tiền hoàn cọc, danh sách môn dạy và trạng thái duyệt hồ sơ KYC.
4. **Sự kiện kích hoạt:** Bấm mục "Hồ sơ cá nhân" trên menu.
5. **Tiền điều kiện:** Gia sư đã đăng nhập vào Cổng Gia sư.
6. **Hậu điều kiện:** Hiển thị trang hồ sơ cá nhân với đầy đủ các mục thông tin.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Hồ sơ cá nhân" trên thanh điều hướng. | Hệ thống chuyển đến trang Hồ sơ cá nhân của gia sư. |
| 2 | | Tải và hiển thị: Họ tên, Ngày sinh, Trường học, Chuyên ngành, STK ngân hàng, Ảnh CCCD/Bằng cấp đã tải và Huy hiệu trạng thái KYC (Chưa duyệt, Đang duyệt, Đã duyệt tích xanh). |

8. **Luồng rẽ nhánh:** Hồ sơ chưa hoàn thiện -> Hệ thống hiển thị thanh tiến độ hoàn thành hồ sơ (ví dụ: Hoàn thành 60%).
9. **Luồng ngoại lệ:** Lỗi kết nối -> Báo lỗi thử lại.
10. **Quy tắc nghiệp vụ:** Hiển thị rõ ràng hướng dẫn để gia sư biết cần bổ sung những gì trước khi gửi duyệt.

---

#### UC-TUT-02: Thêm thông tin hồ sơ
1. **Use Case ID & Tên:** `UC-TUT-02` - Thêm thông tin hồ sơ (Add Profile Information).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư khai báo bổ sung các thông tin năng lực: Tải ảnh chụp CCCD 2 mặt, tải ảnh thẻ sinh viên hoặc bằng tốt nghiệp, đăng ký thêm môn học và khối lớp có thể giảng dạy.
4. **Sự kiện kích hoạt:** Bấm nút "+ Thêm môn dạy" hoặc bấm "+ Tải ảnh giấy tờ".
5. **Tiền điều kiện:** Đang ở trang Hồ sơ cá nhân.
6. **Hậu điều kiện:** Thông tin mới được lưu tạm vào hồ sơ của gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn thêm môn dạy mới hoặc tải lên tài liệu xác thực. | Hệ thống hiển thị biểu mẫu tương ứng. |
| 2 | Gia sư chọn môn học, khối lớp đăng ký dạy (ví dụ: Toán lớp 10, Hóa lớp 11) hoặc chọn tệp ảnh CCCD/bằng cấp từ thiết bị để tải lên. | Hệ thống kiểm tra định dạng tệp ảnh hợp lệ (.jpg, .png). |
| 3 | Bấm nút "Lưu thông tin". | Hệ thống lưu thông tin bổ sung vào hồ sơ gia sư. |
| 4 | | Thông báo: "Thêm thông tin hồ sơ thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Không lưu thông tin.
9. **Luồng ngoại lệ:** Tệp tải lên vượt quá dung lượng tối đa (5MB) -> Hệ thống yêu cầu nén ảnh hoặc chọn ảnh có dung lượng nhỏ hơn.
10. **Quy tắc nghiệp vụ:** Ảnh tải lên phải rõ nét, thấy rõ 4 góc của giấy tờ và không bị lóa sáng.

---

#### UC-TUT-03: Sửa thông tin hồ sơ
1. **Use Case ID & Tên:** `UC-TUT-03` - Sửa thông tin hồ sơ (Update Profile Information).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư chỉnh sửa tiểu sử giới thiệu, cập nhật lại địa chỉ nơi cư trú hiện tại hoặc thay đổi Số tài khoản ngân hàng dùng để nhận tiền hoàn cọc.
4. **Sự kiện kích hoạt:** Bấm biểu tượng cây bút "Chỉnh sửa" tại từng mục thông tin.
5. **Tiền điều kiện:** Hồ sơ gia sư đang tồn tại trên hệ thống.
6. **Hậu điều kiện:** Thông tin mới được cập nhật vào hồ sơ cá nhân.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Chỉnh sửa" tại phần thông tin cần cập nhật (STK ngân hàng, Địa chỉ, Tiểu sử). | Hệ thống mở ô nhập dữ liệu tương ứng. |
| 2 | Gia sư cập nhật thông tin chính xác (Tên ngân hàng, Số tài khoản, Chi nhánh...). | Hệ thống hỗ trợ kiểm tra tính hợp lệ của STK. |
| 3 | Bấm nút "Lưu thay đổi". | Hệ thống cập nhật dữ liệu và thông báo: "Cập nhật hồ sơ thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy" -> Giữ nguyên dữ liệu cũ.
9. **Luồng ngoại lệ:** Mất kết nối khi đang lưu -> Thông báo thử lại sau.
10. **Quy tắc nghiệp vụ:** Khi đổi STK ngân hàng, hệ thống yêu cầu xác nhận số tài khoản phải trùng khớp với Họ tên trên Căn cước công dân của gia sư.

---

#### UC-TUT-04: Xóa thông tin hồ sơ
1. **Use Case ID & Tên:** `UC-TUT-04` - Xóa thông tin hồ sơ (Remove Profile Information).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư chủ động gỡ bỏ các môn học không còn nhận dạy hoặc xóa các ảnh giấy tờ cũ bị mờ để tải lại ảnh mới.
4. **Sự kiện kích hoạt:** Bấm biểu tượng "Xóa" trên thẻ môn học hoặc tệp tài liệu.
5. **Tiền điều kiện:** Môn học cần xóa không có lớp học nào đang hoạt động.
6. **Hậu điều kiện:** Môn học hoặc tệp tài liệu được gỡ khỏi hồ sơ gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Xóa" tại môn học hoặc chứng chỉ không còn áp dụng. | Hệ thống hiển thị hộp thoại xác nhận: "Bạn có chắc chắn muốn xóa mục này khỏi hồ sơ?". |
| 2 | Gia sư bấm "Xác nhận xóa". | Hệ thống thực hiện gỡ mục thông tin khỏi hồ sơ. |
| 3 | | Thông báo: "Đã xóa mục thông tin thành công!". |

8. **Luồng rẽ nhánh:** Bấm "Hủy bỏ" -> Giữ nguyên dữ liệu.
9. **Luồng ngoại lệ:** Xóa môn học đang có lớp đang dạy -> Hệ thống từ chối và yêu cầu hoàn thành khóa học trước khi xóa môn dạy.
10. **Quy tắc nghiệp vụ:** Đảm bảo tính nhất quán giữa môn dạy đã duyệt và lịch sử nhận lớp.

---

#### UC-TUT-05: Gửi yêu cầu duyệt hồ sơ
1. **Use Case ID & Tên:** `UC-TUT-05` - Gửi yêu cầu duyệt hồ sơ (Submit Profile for KYC Approval).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Sau khi điền đầy đủ thông tin cá nhân, môn dạy và tải đủ giấy tờ KYC (CCCD, bằng cấp/thẻ SV), gia sư bấm nút gửi yêu cầu lên Admin trung tâm duyệt; chỉ khi Admin duyệt thành công thì gia sư mới đủ điều kiện đăng ký nhận lớp dạy.
4. **Sự kiện kích hoạt:** Bấm nút "Gửi yêu cầu duyệt hồ sơ".
5. **Tiền điều kiện:** Gia sư đã điền đầy đủ các thông tin bắt buộc và tải đủ ảnh giấy tờ.
6. **Hậu điều kiện:** Trạng thái hồ sơ chuyển sang "Chờ duyệt KYC"; hồ sơ được đưa vào danh sách thẩm định của Admin.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Gửi yêu cầu duyệt hồ sơ" tại trang cá nhân. | Hệ thống kiểm tra tính đầy đủ của hồ sơ (Ảnh CCCD 2 mặt, Bằng cấp/Thẻ SV, STK ngân hàng, Môn dạy). |
| 2 | | Xác nhận hồ sơ hợp lệ, hệ thống hiển thị cam kết tuân thủ quy chế trung tâm. |
| 3 | Gia sư tích chọn đồng ý cam kết và bấm "Xác nhận gửi duyệt". | Hệ thống khóa quyền chỉnh sửa tạm thời, chuyển trạng thái sang `Chờ duyệt` và gửi thông báo đến bộ phận Admin. |
| 4 | | Thông báo: "Hồ sơ của bạn đã được gửi duyệt thành công! Trung tâm sẽ thẩm định trong vòng 24 giờ!". |

8. **Luồng rẽ nhánh:** Hồ sơ thiếu ảnh CCCD hoặc thiếu STK ngân hàng -> Hệ thống cảnh báo các mục còn thiếu và hướng dẫn bổ sung trước khi gửi.
9. **Luồng ngoại lệ:** Lỗi đường truyền -> Thông báo thử lại sau.
10. **Quy tắc nghiệp vụ:** Bắt buộc phải có phê duyệt của Admin (`Approved KYC`) thì gia sư mới được bấm nút "Ứng tuyển" vào các lớp học.

---

## 4.2. Phân hệ Danh sách lớp tuyển gia sư - UC-TUT-06 đến 07

### a) Sơ đồ phân rã Use Case: Danh sách lớp tuyển gia sư
```mermaid
flowchart LR
    Tutor["👨‍🏫 Gia sư"]
    subgraph UC_DanhSachLopTuyen ["2. Danh sách lớp tuyển gia sư"]
        TUT06["UC-TUT-06: Xem danh sách lớp tuyển"]
        TUT07["UC-TUT-07: Ứng tuyển nhận lớp"]
    end
    Tutor --> TUT06
    Tutor --> TUT07
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-TUT-06: Xem danh sách lớp tuyển gia sư
1. **Use Case ID & Tên:** `UC-TUT-06` - Xem danh sách lớp tuyển gia sư (View Available Classes).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư tra cứu sàn tuyển dụng các lớp học trung tâm đang cần tìm gia sư, lọc theo môn học, khối lớp, khu vực quận/huyện, số buổi/tuần và mức thù lao.
4. **Sự kiện kích hoạt:** Bấm menu "Lớp mới tuyển gia sư".
5. **Tiền điều kiện:** Gia sư đã đăng nhập vào hệ thống.
6. **Hậu điều kiện:** Hiển thị danh sách các lớp học đang mở tuyển gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Lớp mới tuyển gia sư" trên menu. | Hệ thống mở sàn danh sách các lớp đang tuyển. |
| 2 | | Hiển thị thẻ các lớp: Môn học, Khối lớp, Khu vực (Phường/Quận), Số buổi/tuần, Mức học phí/buổi, Tiền cọc yêu cầu, Yêu cầu đặc biệt của phụ huynh. |

8. **Luồng rẽ nhánh:** Lọc theo môn học và khu vực gần nơi ở -> Hệ thống hiển thị các lớp phù hợp nhất.
9. **Luồng ngoại lệ:** Không có lớp nào phù hợp bộ lọc -> Hiển thị: "Hiện chưa có lớp học phù hợp với bộ lọc đã chọn".
10. **Quy tắc nghiệp vụ:** Chỉ hiển thị các lớp học đang ở trạng thái tuyển dụng và chưa được chốt cho gia sư khác.

---

#### UC-TUT-07: Ứng tuyển nhận lớp
1. **Use Case ID & Tên:** `UC-TUT-07` - Ứng tuyển nhận lớp (Apply for Class).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư bấm nộp đơn ứng tuyển vào lớp học phù hợp với chuyên môn và thời gian của mình để gửi hồ sơ cho phụ huynh và Admin xem xét.
4. **Sự kiện kích hoạt:** Bấm nút "Ứng tuyển" trên thẻ lớp học muốn nhận dạy.
5. **Tiền điều kiện:** Hồ sơ gia sư đã được Admin duyệt KYC thành công (`Approved KYC`).
6. **Hậu điều kiện:** Đơn ứng tuyển được ghi nhận; lớp được đưa vào danh sách ứng tuyển của gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Ứng tuyển" trên thẻ lớp học phù hợp. | Hệ thống hiển thị bản tóm tắt cam kết và mức tiền cọc cần nộp nếu phụ huynh chọn. |
| 2 | Gia sư nhập lời nhắn ngắn tự giới thiệu gửi tới phụ huynh (ví dụ: Kinh nghiệm dạy học sinh mất gốc). | Hệ thống ghi nhận lời nhắn. |
| 3 | Bấm "Xác nhận ứng tuyển". | Hệ thống lưu đơn ứng tuyển, chuyển trạng thái và thông báo tới Admin điều phối. |
| 4 | | Thông báo: "Ứng tuyển thành công! Vui lòng chờ phụ huynh xem xét hồ sơ của bạn!". |

8. **Luồng rẽ nhánh:** Gia sư chưa được duyệt KYC -> Hệ thống ngăn chặn và thông báo: "Bạn cần hoàn thiện hồ sơ và được Admin phê duyệt KYC trước khi ứng tuyển nhận lớp!".
9. **Luồng ngoại lệ:** Lớp học đã được chốt cho người khác trong lúc đang thao tác -> Báo lỗi: "Lớp học này vừa được giao cho gia sư khác!".
10. **Quy tắc nghiệp vụ:** Mỗi gia sư chỉ được ứng tuyển tối đa 3 lớp cùng lúc khi chưa nộp cọc để tránh tình trạng nhận lớp ảo.

---

## 4.3. Phân hệ Quản lý yêu cầu ứng tuyển - UC-TUT-08 đến 10

### a) Sơ đồ phân rã Use Case: Quản lý yêu cầu ứng tuyển
```mermaid
flowchart LR
    Tutor["👨‍🏫 Gia sư"]
    subgraph UC_QuanLyUngTuyen ["3. Quản lý yêu cầu ứng tuyển"]
        TUT08["UC-TUT-08: Xem danh sách yêu cầu"]
        TUT09["UC-TUT-09: Nộp cọc VietQR"]
        TUT10["UC-TUT-10: Xác nhận lịch học chính thức"]
    end
    Tutor --> TUT08
    Tutor --> TUT09
    Tutor --> TUT10
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-TUT-08: Xem danh sách yêu cầu ứng tuyển
1. **Use Case ID & Tên:** `UC-TUT-08` - Xem danh sách yêu cầu ứng tuyển (View Applications & Invitations).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư theo dõi tiến độ các lớp mình đã nộp đơn ứng tuyển hoặc các lớp được trung tâm chủ động ghép: Chờ phụ huynh duyệt, Đã được chọn (Cần nộp cọc), Đang tiến hành dạy thử.
4. **Sự kiện kích hoạt:** Bấm menu "Lớp đã ứng tuyển".
5. **Tiền điều kiện:** Gia sư đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị danh sách các lớp kèm nút hành động tương ứng với từng giai đoạn.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Lớp đã ứng tuyển" trên menu. | Hệ thống hiển thị danh sách các lớp đã ứng tuyển. |
| 2 | | Hiển thị thông tin lớp: Môn học, Khối lớp, Thời gian dạy thử dự kiến, Trạng thái đơn (Đang xét duyệt / Phụ huynh đã chấp thuận - Chờ nộp cọc / Đang dạy thử). |

8. **Luồng rẽ nhánh:** Có lớp phụ huynh vừa chấp thuận -> Hiển thị nổi bật nút "Nộp cọc ngay" kèm thời gian đếm ngược 24 giờ.
9. **Luồng ngoại lệ:** Lỗi kết nối -> Thử lại sau.
10. **Quy tắc nghiệp vụ:** Cập nhật thông báo tức thời khi phụ huynh có phản hồi chấp thuận hoặc từ chối đơn ứng tuyển.

---

#### UC-TUT-09: Nộp cọc VietQR
1. **Use Case ID & Tên:** `UC-TUT-09` - Nộp cọc nhận lớp qua VietQR (Pay Deposit via VietQR).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Khi được phụ huynh chấp thuận và chốt lịch dạy thử, gia sư thực hiện quét mã VietQR thanh toán tiền cọc cam kết nhận lớp; ngay sau khi thanh toán thành công, hệ thống tự động mở khóa xem Số điện thoại và Địa chỉ nhà chi tiết của phụ huynh.
4. **Sự kiện kích hoạt:** Bấm nút "Nộp cọc ngay" trên lớp học được chấp thuận.
5. **Tiền điều kiện:** Lớp học đang ở trạng thái `Phụ huynh đã duyệt, Chờ nộp cọc`.
6. **Hậu điều kiện:** Khoản cọc được ghi nhận trong ví cọc; hệ thống mở khóa thông tin liên hệ phụ huynh.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm nút "Nộp cọc ngay" tại lớp đã được chấp thuận. | Hệ thống hiển thị màn hình thanh toán VietQR với số tiền cọc chính xác (Số buổi x 250,000 VNĐ) và nội dung chuyển khoản tự sinh. |
| 2 | Gia sư dùng ứng dụng ngân hàng quét mã VietQR và thực hiện chuyển tiền. | Hệ thống lắng nghe xác nhận thanh toán tự động từ cổng ngân hàng. |
| 3 | | Hệ thống xác nhận giao dịch thành công, chuyển trạng thái lớp sang `Đã nộp cọc - Sẵn sàng dạy thử`. |
| 4 | | Hệ thống tự động **Mở khóa Số điện thoại và Địa chỉ nhà chi tiết của phụ huynh** trên giao diện lớp học của gia sư. |

8. **Luồng rẽ nhánh:** Hết thời hạn 24 giờ gia sư không nộp cọc -> Hệ thống tự động hủy lượt nhận lớp và chuyển cơ hội cho gia sư khác.
9. **Luồng ngoại lệ:** Chuyển sai nội dung chuyển khoản -> Gia sư tải ảnh biên lai ngân hàng lên để bộ phận Admin đối soát thủ công.
10. **Quy tắc nghiệp vụ:** Tuyệt đối không mở khóa thông tin liên lạc phụ huynh trước khi gia sư hoàn tất nộp tiền cọc để tránh trường hợp đi đêm gian lận.

---

#### UC-TUT-10: Xác nhận lịch học chính thức
1. **Use Case ID & Tên:** `UC-TUT-10` - Xác nhận lịch học chính thức (Confirm Official Teaching Schedule).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Sau buổi dạy thử thành công và phụ huynh đánh giá ĐẠT kèm thời khóa biểu chính thức, gia sư kiểm tra lại lịch dạy và bấm nút xác nhận đồng ý để chính thức vận hành lớp học.
4. **Sự kiện kích hoạt:** Bấm nút "Xác nhận lịch học chính thức" trên thông báo từ phụ huynh.
5. **Tiền điều kiện:** Buổi dạy thử đã đạt và phụ huynh đã gửi thời khóa biểu chính thức.
6. **Hậu điều kiện:** Lớp học chuyển sang trạng thái "Đang học chính thức"; thời khóa biểu được đưa vào Lịch dạy của gia sư.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm vào thông báo "Phụ huynh đã chốt lịch học chính thức". | Hệ thống hiển thị thời khóa biểu chính thức: Các ngày học trong tuần, giờ học bắt đầu, ngày khai giảng. |
| 2 | Gia sư đối soát lịch rảnh và bấm nút "Xác nhận nhận lớp chính thức". | Hệ thống kích hoạt lớp học sang trạng thái `Đang học chính thức`. |
| 3 | | Tự động cập nhật toàn bộ các ca dạy vào mục "Lịch dạy" của gia sư và gửi thông báo xác nhận tới Phụ huynh. |
| 4 | | Thông báo: "Chúc mừng bạn đã chính thức nhận lớp học thành công!". |

8. **Luồng rẽ nhánh:** Có xung đột lịch dạy mới phát sinh -> Gia sư bấm nút "Đề xuất điều chỉnh giờ học" để thương lượng lại với phụ huynh.
9. **Luồng ngoại lệ:** Lỗi kết nối -> Báo lỗi thử lại.
10. **Quy tắc nghiệp vụ:** Sau khi xác nhận, khoản tiền cọc của gia sư chính thức được chuyển thành doanh thu phí dịch vụ môi giới thành công của trung tâm.

---

## 4.4. Phân hệ Quản lý lịch dạy - UC-TUT-11 đến 12

### a) Sơ đồ phân rã Use Case: Quản lý lịch dạy
```mermaid
flowchart LR
    Tutor["👨‍🏫 Gia sư"]
    subgraph UC_QuanLyLichDay ["4. Quản lý lịch dạy"]
        TUT11["UC-TUT-11: Xem lịch dạy"]
        TUT12["UC-TUT-12: Báo dời lịch"]
    end
    Tutor --> TUT11
    Tutor --> TUT12
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-TUT-11: Xem lịch dạy
1. **Use Case ID & Tên:** `UC-TUT-11` - Xem lịch dạy tuần/tháng (View Teaching Schedule).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư theo dõi toàn bộ các ca dạy trong tuần hoặc tháng trên giao diện Thời khóa biểu trực quan, phân biệt rõ các ca sắp dạy, ca đã dạy và ca xin nghỉ.
4. **Sự kiện kích hoạt:** Bấm menu "Lịch dạy của tôi".
5. **Tiền điều kiện:** Gia sư đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị lịch giảng dạy dưới dạng lưới thời khóa biểu (theo tuần hoặc theo tháng).
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Lịch dạy của tôi" trên menu. | Hệ thống chuyển đến màn hình Lịch dạy. |
| 2 | | Tải và hiển thị các ca dạy: Tên học sinh, Môn học, Thời gian (từ mấy giờ đến mấy giờ), Địa chỉ nhà học sinh và trạng thái ca dạy. |

8. **Luồng rẽ nhánh:** Chọn xem theo dạng Lịch tháng -> Hệ thống chuyển đổi cách hiển thị trực quan theo ô ngày trong tháng.
9. **Luồng ngoại lệ:** Lỗi mạng -> Báo lỗi thử lại sau.
10. **Quy tắc nghiệp vụ:** Tự động gửi thông báo nhắc lịch dạy trước ca học 2 giờ qua điện thoại của gia sư.

---

#### UC-TUT-12: Báo dời lịch dạy
1. **Use Case ID & Tên:** `UC-TUT-12` - Báo dời lịch dạy (Request Teaching Reschedule).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Khi có việc bận đột xuất (trùng lịch thi ở trường đại học, ốm đau), gia sư gửi yêu cầu xin dời ca dạy có phép trước thời gian quy định và đề xuất ca dạy bù thay thế.
4. **Sự kiện kích hoạt:** Bấm nút "Xin dời lịch" trên ca dạy sắp tới.
5. **Tiền điều kiện:** Ca dạy chưa diễn ra (phải báo trước tối thiểu 4 giờ).
6. **Hậu điều kiện:** Ca dạy được đánh dấu dời lịch, gửi thông báo xin phép và đề xuất lịch bù sang phụ huynh.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Tại ca dạy cần dời lịch, bấm nút "Xin dời lịch". | Hệ thống hiển thị biểu mẫu xin dời lịch ca dạy. |
| 2 | Gia sư chọn lý do xin dời lịch và nhập thời gian đề xuất dạy bù thay thế. | Hệ thống kiểm tra điều kiện báo trước (tối thiểu 4 giờ). |
| 3 | Bấm "Gửi yêu cầu dời lịch". | Hệ thống cập nhật trạng thái ca dạy thành `Xin dời lịch` và gửi thông báo xác nhận tới Phụ huynh. |
| 4 | | Thông báo: "Đã gửi yêu cầu dời lịch tới phụ huynh thành công!". |

8. **Luồng rẽ nhánh:** Phụ huynh chấp thuận ca học bù đề xuất -> Ca học mới được tự động điền vào Lịch dạy của gia sư.
9. **Luồng ngoại lệ:** Báo dời lịch quá gấp (dưới 4 giờ) -> Hệ thống cảnh báo trừ điểm uy tín và yêu cầu liên hệ trực tiếp phụ huynh bằng điện thoại.
10. **Quy tắc nghiệp vụ:** Mỗi lớp học gia sư không được xin dời lịch quá 2 lần trong 1 tháng để đảm bảo tính kỷ luật và tiến độ học tập của học sinh.

---

## 4.5. Phân hệ Quản lý tiền cọc - UC-TUT-13 đến 14

### a) Sơ đồ phân rã Use Case: Quản lý tiền cọc
```mermaid
flowchart LR
    Tutor["👨‍🏫 Gia sư"]
    subgraph UC_QuanLyTienCoc ["5. Quản lý tiền cọc"]
        TUT13["UC-TUT-13: Xem lịch sử cọc"]
        TUT14["UC-TUT-14: Xác nhận tiền hoàn cọc"]
    end
    Tutor --> TUT13
    Tutor --> TUT14
```

### b) Đặc tả chi tiết từng Use Case con:

#### UC-TUT-13: Xem lịch sử tiền cọc
1. **Use Case ID & Tên:** `UC-TUT-13` - Xem lịch sử tiền cọc (View Deposit History).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư theo dõi danh sách tất cả các khoản tiền cọc đã nộp cho từng lớp cùng trạng thái rõ ràng: Đang giữ cam kết, Đang xét hoàn, Đã hoàn trả hoặc Đã giữ lại làm phí dịch vụ.
4. **Sự kiện kích hoạt:** Bấm menu "Ví cọc & Đối soát".
5. **Tiền điều kiện:** Gia sư đã đăng nhập.
6. **Hậu điều kiện:** Hiển thị danh sách các phiếu nộp cọc và phiếu hoàn cọc chi tiết.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm chọn mục "Ví cọc & Đối soát" trên thanh điều hướng. | Hệ thống mở trang Lịch sử tiền cọc. |
| 2 | | Hiển thị bảng danh sách các khoản cọc: Mã giao dịch, Tên lớp học, Số tiền cọc đã nộp, Ngày nộp, Trạng thái (Đang giữ / Hoàn 100% / Hoàn chênh lệch / Giữ cọc doanh thu). |

8. **Luồng rẽ nhánh:** Khoản cọc đang có phiếu hoàn tiền -> Bấm vào để xem chi tiết mã giao dịch và ảnh chụp biên lai ngân hàng của Admin.
9. **Luồng ngoại lệ:** Lỗi kết nối -> Báo lỗi thử lại.
10. **Quy tắc nghiệp vụ:** Mọi biến động số dư tiền cọc đều được lưu vết lịch sử giao dịch minh bạch, rõ ràng.

---

#### UC-TUT-14: Xác nhận tiền hoàn cọc
1. **Use Case ID & Tên:** `UC-TUT-14` - Xác nhận tiền hoàn cọc (Confirm Refund Received).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Sau khi Admin thực hiện chuyển khoản hoàn cọc và tải ảnh biên lai ngân hàng lên hệ thống, gia sư kiểm tra tài khoản ngân hàng của mình và bấm "Xác nhận đã nhận tiền" để hoàn tất quy trình đối soát hoàn cọc.
4. **Sự kiện kích hoạt:** Bấm nút "Xác nhận đã nhận tiền" trên phiếu hoàn cọc.
5. **Tiền điều kiện:** Phiếu hoàn cọc đang ở trạng thái `Admin đã chuyển tiền - Chờ gia sư xác nhận`.
6. **Hậu điều kiện:** Phiếu hoàn cọc chuyển sang trạng thái "Đã hoàn tất đóng"; kết thúc quy trình đối soát.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Gia sư bấm vào thông báo "Trung tâm đã chuyển khoản hoàn tiền cọc". | Hệ thống hiển thị phiếu hoàn tiền kèm Mã giao dịch ngân hàng và ảnh chụp biên lai chuyển tiền thành công. |
| 2 | Gia sư kiểm tra số dư trong ứng dụng ngân hàng của mình. | Xác nhận tiền đã về tài khoản. |
| 3 | Bấm nút "Xác nhận đã nhận tiền". | Hệ thống cập nhật trạng thái phiếu cọc sang `Hoàn tất đối soát`. |
| 4 | | Thông báo: "Cảm ơn bạn đã xác nhận! Giao dịch hoàn cọc đã kết thúc thành công!". |

8. **Luồng rẽ nhánh:** Gia sư kiểm tra tài khoản nhưng chưa thấy tiền về -> Gia sư bấm nút "Báo chưa nhận được tiền" để gửi cảnh báo khiếu nại tới Admin tra soát lại với ngân hàng.
9. **Luồng ngoại lệ:** Quá 72 giờ gia sư không bấm xác nhận và không khiếu nại -> Hệ thống tự động chuyển trạng thái sang Hoàn tất.
10. **Quy tắc nghiệp vụ:** Quy trình xác nhận 2 chiều giúp bảo vệ quyền lợi tài chính của gia sư và minh bạch hóa dòng tiền trung tâm.

---

# PHẦN 5: ĐẶC TẢ USE CASE ĐĂNG KÝ & ĐĂNG NHẬP THEO TỪNG ACTOR (XÁC THỰC 3 PHÂN HỆ)

### a) Sơ đồ phân rã Use Case Xác thực & Phân quyền theo từng Actor
```mermaid
flowchart TB
    subgraph ParentSubsystem ["👨‍👩‍👧 CỔNG PHỤ HUYNH (ACTOR: PHỤ HUYNH)"]
        ParentActor["👤 Phụ huynh"]
        UC_P01["UC-PAR-AUTH-01: Đăng ký tài khoản Phụ huynh (Landing Page)"]
        UC_P02["UC-PAR-AUTH-02: Đăng nhập Cổng Phụ huynh (/login)"]
        ParentActor --> UC_P01
        ParentActor --> UC_P02
    end

    subgraph TutorSubsystem ["👨‍🏫 CỔNG GIA SƯ (ACTOR: GIA SƯ)"]
        TutorActor["👨‍🏫 Gia sư"]
        UC_T01["UC-TUT-AUTH-01: Đăng ký làm Gia sư (Landing Page)"]
        UC_T02["UC-TUT-AUTH-02: Đăng nhập Cổng Gia sư (/login)"]
        TutorActor --> UC_T01
        TutorActor --> UC_T02
    end

    subgraph AdminSubsystem ["🛡️ CỔNG QUẢN TRỊ ADMIN (ACTOR: QUẢN TRỊ VIÊN)"]
        AdminActor["🛡️ Quản trị viên / Nhân sự nội bộ"]
        UC_A01["UC-ADM-AUTH-01: Đăng nhập Cổng Quản trị Admin (/admin)"]
        AdminActor --> UC_A01
    end

    subgraph SharedSecurity ["🔐 CHỨC NĂNG AN TOÀN TÀI KHOẢN DÙNG CHUNG"]
        UC_COM01["UC-COM-01: Đổi mật khẩu tài khoản"]
        UC_COM02["UC-COM-02: Quên mật khẩu & Đặt lại qua OTP"]
        UC_COM03["UC-COM-03: Đăng xuất an toàn"]
    end

    ParentActor --> UC_COM01
    ParentActor --> UC_COM02
    ParentActor --> UC_COM03
    TutorActor --> UC_COM01
    TutorActor --> UC_COM02
    TutorActor --> UC_COM03
    AdminActor --> UC_COM01
    AdminActor --> UC_COM03
```

---

### b) Đặc tả chi tiết từng Use Case theo từng Actor:

### 5.1. ĐẶC TẢ DÀNH CHO ACTOR: PHỤ HUYNH (PARENT)

#### UC-PAR-AUTH-01: Đăng ký tài khoản Phụ huynh từ Landing Page
1. **Use Case ID & Tên:** `UC-PAR-AUTH-01` - Đăng ký tài khoản Phụ huynh (Parent Registration).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh tìm hiểu dịch vụ tại trang Landing Page, bấm nút "Đăng Ký", chọn tùy chọn "👨‍👩‍👧 Phụ huynh tìm gia sư", điền Họ tên, Số điện thoại và Mật khẩu. Hệ thống tạo tài khoản User với vai trò `PARENT`, khởi tạo hồ sơ Phụ huynh và tự động chuyển người dùng vào Cổng Phụ huynh (`/client`) để bắt đầu tạo hồ sơ con và đăng tin tìm gia sư.
4. **Sự kiện kích hoạt:** Bấm nút "Đăng Ký Tài Khoản" trên Landing Page và chọn vai trò "Phụ huynh tìm gia sư".
5. **Tiền điều kiện:** Số điện thoại chưa từng tồn tại trên hệ thống.
6. **Hậu điều kiện:** Tài khoản User vai trò `PARENT` được tạo thành công; người dùng tự động được cấp phiên làm việc và vào Cổng Phụ huynh.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor (Phụ huynh) | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Xem thông tin giải pháp gia sư trên Landing Page và bấm "Đăng ký tài khoản". | Hệ thống chuyển đến màn hình Đăng ký `/register` hiển thị 2 tùy chọn vai trò rõ ràng. |
| 2 | Phụ huynh bấm chọn "👨‍👩‍👧 Phụ huynh tìm gia sư" (Role = PARENT). | Hệ thống hiển thị biểu mẫu đăng ký dành cho Phụ huynh. |
| 3 | Nhập Họ và Tên, Số điện thoại, Mật khẩu và Xác nhận mật khẩu, sau đó bấm "Tạo Tài Khoản". | Hệ thống tiếp nhận, kiểm tra định dạng số điện thoại (10 chữ số), kiểm tra độ dài mật khẩu (>= 6 ký tự) và kiểm tra SĐT chưa tồn tại trong cơ sở dữ liệu. |
| 4 | | Hệ thống thực hiện băm bảo mật mật khẩu (bcrypt), lưu bản ghi User với `role = 'PARENT'`, tự động tạo bản ghi `ParentProfile`, sinh mã Token JWT phiên làm việc và chuyển hướng ngay vào Cổng Phụ huynh (`/client`). |

8. **Luồng rẽ nhánh:** Nhập Mật khẩu xác nhận không trùng khớp -> Hệ thống báo lỗi đỏ: *"Mật khẩu xác nhận không trùng khớp!"*.
9. **Luồng ngoại lệ:** Số điện thoại đã được đăng ký trước đó -> Hệ thống báo lỗi: *"Số điện thoại này đã được đăng ký trên hệ thống. Vui lòng đăng nhập hoặc sử dụng chức năng Quên mật khẩu!"*.
10. **Quy tắc nghiệp vụ:** Mật khẩu tối thiểu 6 ký tự. Số điện thoại phải đúng định dạng viễn thông Việt Nam.

---

#### UC-PAR-AUTH-02: Đăng nhập Cổng Phụ huynh
1. **Use Case ID & Tên:** `UC-PAR-AUTH-02` - Đăng nhập Cổng Phụ huynh (Parent Login & Client Portal Access).
2. **Tác nhân:** Phụ huynh (Chính).
3. **Mô tả:** Phụ huynh đăng nhập bằng Số điện thoại và Mật khẩu tại trang đăng nhập chung (`/login`). Hệ thống xác thực danh tính, kiểm tra trạng thái hoạt động (chưa bị khóa), tự động nhận diện vai trò `PARENT` và chuyển hướng thẳng vào Bảng Tổng quan học tập của Cổng Phụ huynh (`/client`).
4. **Sự kiện kích hoạt:** Nhập Số điện thoại, Mật khẩu và bấm nút "Đăng Nhập" tại `/login`.
5. **Tiền điều kiện:** Tài khoản Phụ huynh đã được đăng ký và đang ở trạng thái Hoạt động (`isActive == true`).
6. **Hậu điều kiện:** Tạo phiên làm việc an toàn và chuyển vào giao diện làm việc chính của Cổng Phụ huynh (`/client`).
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor (Phụ huynh) | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Truy cập trang Đăng nhập chung `/login`. | Hệ thống hiển thị form đăng nhập tinh gọn gồm ô Số điện thoại và Mật khẩu. |
| 2 | Nhập Số điện thoại và Mật khẩu tài khoản Phụ huynh, sau đó bấm "Đăng Nhập". | Hệ thống tiếp nhận dữ liệu, tìm kiếm tài khoản theo số điện thoại và đối soát mật khẩu băm. |
| 3 | | Hệ thống kiểm tra tài khoản không bị khóa (`isActive == true`). |
| 4 | | Hệ thống đọc thuộc tính `role == 'PARENT'`: Cấp JWT Token Phụ huynh và tự động điều hướng vào Cổng Phụ huynh (`/client`). |

8. **Luồng rẽ nhánh:** Đăng nhập sai mật khẩu -> Hệ thống báo lỗi: *"Số điện thoại hoặc mật khẩu không chính xác!"*. Nhập sai 5 lần liên tiếp sẽ tạm khóa 15 phút để chống tấn công brute-force.
9. **Luồng ngoại lệ:** Tài khoản Phụ huynh đang bị Admin khóa (`isActive == false`) -> Hệ thống từ chối đăng nhập và hiển thị thông báo: *"Tài khoản của bạn đã bị tạm khóa bởi Ban Quản trị. Vui lòng liên hệ Hotline trung tâm để được hỗ trợ!"*.
10. **Quy tắc nghiệp vụ:** Phiên làm việc được duy trì trong 7 ngày trên thiết bị tin cậy.

---

### 5.2. ĐẶC TẢ DÀNH CHO ACTOR: GIA SƯ (TUTOR)

#### UC-TUT-AUTH-01: Đăng ký làm Gia sư từ Landing Page
1. **Use Case ID & Tên:** `UC-TUT-AUTH-01` - Đăng ký làm Gia sư (Tutor Registration).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Sinh viên, giáo viên muốn tìm lớp dạy kèm truy cập Landing Page, bấm nút "Đăng Ký", chọn tùy chọn "👨‍🏫 Gia sư nhận lớp", điền Họ tên, Số điện thoại và Mật khẩu. Hệ thống tạo tài khoản User với vai trò `TUTOR`, tạo hồ sơ gia sư ở trạng thái Nháp (`DRAFT`), tự động đăng nhập và đưa gia sư vào Cổng Gia sư (`/tutor/profile`) để thực hiện hoàn thiện 5 mục hồ sơ năng lực và nộp minh chứng KYC CCCD/bằng cấp.
4. **Sự kiện kích hoạt:** Bấm nút "Đăng Ký Tài Khoản" trên Landing Page và chọn vai trò "Gia sư nhận lớp".
5. **Tiền điều kiện:** Số điện thoại chưa từng tồn tại trên hệ thống.
6. **Hậu điều kiện:** Tài khoản Gia sư được khởi tạo; hệ thống chuyển thẳng vào trang Hoàn thiện hồ sơ & Xác thực KYC (`/tutor/profile`).
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor (Gia sư) | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Xem thông tin chính sách nhận lớp và quyền lợi hoàn cọc trên Landing Page, bấm "Đăng ký tài khoản". | Hệ thống chuyển đến màn hình Đăng ký `/register` hiển thị 2 tùy chọn vai trò. |
| 2 | Gia sư bấm chọn "👨‍🏫 Gia sư nhận lớp" (Role = TUTOR). | Hệ thống hiển thị biểu mẫu đăng ký dành cho Gia sư. |
| 3 | Nhập Họ và Tên, Số điện thoại, Mật khẩu và Xác nhận mật khẩu, sau đó bấm "Tạo Tài Khoản". | Hệ thống kiểm tra định dạng số điện thoại, độ dài mật khẩu (>= 6 ký tự) và kiểm tra SĐT chưa tồn tại. |
| 4 | | Hệ thống băm mật khẩu, lưu bản ghi User với `role = 'TUTOR'`, tự động tạo bản ghi `TutorProfile` trạng thái `DRAFT`, cấp JWT Token và chuyển hướng ngay vào Cổng Gia sư (`/tutor/profile`) để chuẩn bị nộp ảnh CCCD & bằng cấp. |

8. **Luồng rẽ nhánh:** Nhập Mật khẩu xác nhận không trùng khớp -> Hệ thống báo lỗi đỏ: *"Mật khẩu xác nhận không trùng khớp!"*.
9. **Luồng ngoại lệ:** Số điện thoại đã được đăng ký trước đó -> Hệ thống báo lỗi: *"Số điện thoại này đã được đăng ký trên hệ thống. Vui lòng đăng nhập hoặc sử dụng chức năng Quên mật khẩu!"*.
10. **Quy tắc nghiệp vụ:** Hồ sơ sau khi đăng ký ở trạng thái `DRAFT`, cần hoàn thiện đủ KYC mới được nhận lớp.

---

#### UC-TUT-AUTH-02: Đăng nhập Cổng Gia sư
1. **Use Case ID & Tên:** `UC-TUT-AUTH-02` - Đăng nhập Cổng Gia sư (Tutor Login & Tutor Portal Access).
2. **Tác nhân:** Gia sư (Chính).
3. **Mô tả:** Gia sư đăng nhập bằng Số điện thoại và Mật khẩu tại trang đăng nhập chung (`/login`). Hệ thống xác thực danh tính, kiểm tra trạng thái hoạt động (chưa bị cấm/khóa), tự động nhận diện vai trò `TUTOR` và chuyển hướng thẳng vào Bảng Tổng quan giảng dạy của Cổng Gia sư (`/tutor`).
4. **Sự kiện kích hoạt:** Nhập Số điện thoại, Mật khẩu và bấm nút "Đăng Nhập" tại `/login`.
5. **Tiền điều kiện:** Tài khoản Gia sư đã được đăng ký và đang ở trạng thái Hoạt động (`isActive == true`).
6. **Hậu điều kiện:** Tạo phiên làm việc an toàn và chuyển vào giao diện làm việc chính của Cổng Gia sư (`/tutor`).
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor (Gia sư) | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Truy cập trang Đăng nhập chung `/login`. | Hệ thống hiển thị form đăng nhập tinh gọn gồm ô Số điện thoại và Mật khẩu. |
| 2 | Nhập Số điện thoại và Mật khẩu tài khoản Gia sư, sau đó bấm "Đăng Nhập". | Hệ thống tiếp nhận dữ liệu, tìm kiếm tài khoản theo số điện thoại và đối soát mật khẩu băm. |
| 3 | | Hệ thống kiểm tra tài khoản không bị khóa (`isActive == true` và không có cờ `BANNED`). |
| 4 | | Hệ thống đọc thuộc tính `role == 'TUTOR'`: Cấp JWT Token Gia sư và tự động điều hướng vào Cổng Gia sư (`/tutor`). |

8. **Luồng rẽ nhánh:** Đăng nhập sai mật khẩu -> Hệ thống báo lỗi: *"Số điện thoại hoặc mật khẩu không chính xác!"*. Nhập sai 5 lần liên tiếp sẽ tạm khóa 15 phút để chống tấn công brute-force.
9. **Luồng ngoại lệ:** Tài khoản Gia sư bị khóa (`isActive == false` hoặc `status == 'BANNED'`) -> Hệ thống từ chối đăng nhập và hiển thị thông báo: *"Tài khoản của bạn đã bị tạm khóa do vi phạm chính sách hoặc quy định trung tâm. Vui lòng liên hệ Hotline!"*.
10. **Quy tắc nghiệp vụ:** Phiên làm việc được duy trì trong 7 ngày trên thiết bị tin cậy.

---

### 5.3. ĐẶC TẢ DÀNH CHO ACTOR: QUẢN TRỊ VIÊN & NHÂN SỰ NỘI BỘ (ADMIN STAFF)

#### UC-ADM-AUTH-01: Đăng nhập Phân hệ Quản trị Admin (/admin Dedicated Login & Strict RBAC)
1. **Use Case ID & Tên:** `UC-ADM-AUTH-01` - Đăng nhập Cổng Quản trị Admin (/admin Dedicated Login & Strict RBAC).
2. **Tác nhân:** Quản trị viên (Admin), Tư vấn viên (Sales), Học vụ (Academic), Kế toán (Accountant).
3. **Mô tả:** Nhân sự nội bộ truy cập cổng quản trị điều hành tại đường dẫn bảo mật riêng biệt `/admin`. Hệ thống xác thực thông tin và áp dụng cơ chế kiểm soát truy cập nghiêm ngặt (**Strict RBAC**); chỉ cho phép các tài khoản nội bộ có thẩm quyền truy cập, đồng thời chặn đứng tuyệt đối mọi nỗ lực xâm nhập từ tài khoản khách hàng thông thường (Phụ huynh, Gia sư).
4. **Sự kiện kích hoạt:** Nhân sự quản trị truy cập đường dẫn `/admin` (hoặc `/admin/login`).
5. **Tiền điều kiện:** Người dùng sở hữu tài khoản nội bộ được cấp bởi Ban Quản trị.
6. **Hậu điều kiện:** Khởi tạo phiên làm việc đặc quyền quản trị viên và mở Bảng điều khiển Quản trị hệ thống (`AdminCRM`).
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor (Nhân sự Admin) | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Nhân sự truy cập đường dẫn bảo mật `/admin`. | Hệ thống kiểm tra: Nếu chưa có phiên đăng nhập -> Hiển thị màn hình Đăng Nhập Quản Trị Hệ Thống Sneat CRM. |
| 2 | Nhập Tài khoản quản trị (SĐT/Username) và Mật khẩu, sau đó bấm "Đăng Nhập Quản Trị". | Hệ thống tiếp nhận, truy vấn người dùng và đối soát mật khẩu bảo mật. |
| 3 | | Hệ thống kiểm tra vai trò người dùng: Nếu `role` KHÔNG thuộc nhóm nội bộ (`ADMIN`, `SALES`, `ACADEMIC`, `ACCOUNTANT`) -> Hệ thống từ chối lập tức với mã lỗi 403 Forbidden và chặn truy cập. |
| 4 | | Nếu vai trò hợp lệ -> Hệ thống cấp Token quyền hạn Quản trị và chuyển hướng vào Bảng Điều Hành Quản Trị Sneat CRM Admin (`/admin`), hiển thị đầy đủ 6 phân hệ cốt lõi. |

8. **Luồng rẽ nhánh:** Nhập sai thông tin quản trị -> Báo lỗi: *"Thông tin đăng nhập quản trị không hợp lệ!"*.
9. **Luồng ngoại lệ:** Tài khoản Phụ huynh hoặc Gia sư cố tình đăng nhập cổng `/admin` -> Hệ thống từ chối cấp quyền, ghi lại nhật ký cảnh báo an ninh (Audit Log) và hiển thị thông báo: *"Bạn không có quyền truy cập vào Phân hệ Quản trị hệ thống!"*.
10. **Quy tắc nghiệp vụ:** Mọi thao tác quản trị trên Cổng Admin đều được ghi nhận dấu vết người dùng (`createdBy`, `updatedBy`) để phục vụ kiểm toán nội bộ.

---

### 5.4. CÁC CHỨC NĂNG AN TOÀN TÀI KHOẢN DÙNG CHUNG

#### UC-COM-01: Đổi mật khẩu tài khoản
1. **Use Case ID & Tên:** `UC-COM-01` - Đổi mật khẩu tài khoản (Change Password).
2. **Tác nhân:** Phụ huynh, Gia sư, Quản trị viên (Chính).
3. **Mô tả:** Người dùng chủ động thay đổi mật khẩu định kỳ trong mục Cài đặt bảo mật tài khoản để tăng cường an toàn thông tin.
4. **Sự kiện kích hoạt:** Bấm nút "Đổi mật khẩu" trong trang Cài đặt tài khoản.
5. **Tiền điều kiện:** Người dùng đang đăng nhập vào hệ thống.
6. **Hậu điều kiện:** Mật khẩu mới được cập nhật; các phiên đăng nhập cũ trên thiết bị khác bị hủy.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm mục "Đổi mật khẩu" trong phần Cài đặt cá nhân. | Hệ thống mở biểu mẫu đổi mật khẩu. |
| 2 | Nhập Mật khẩu hiện tại, Mật khẩu mới và Nhập lại mật khẩu mới. | Hệ thống kiểm tra mật khẩu hiện tại trùng khớp và mật khẩu mới đạt chuẩn độ dài. |
| 3 | Bấm "Lưu mật khẩu mới". | Hệ thống cập nhật mật khẩu mới và thông báo thành công. |

8. **Luồng rẽ nhánh:** Nhập mật khẩu mới trùng với mật khẩu cũ -> Hệ thống cảnh báo: *"Mật khẩu mới không được trùng với mật khẩu hiện tại!"*.
9. **Luồng ngoại lệ:** Nhập sai mật khẩu hiện tại -> Báo lỗi: *"Mật khẩu hiện tại không chính xác!"*.
10. **Quy tắc nghiệp vụ:** Mật khẩu mới có độ dài tối thiểu 6 ký tự.

---

#### UC-COM-02: Quên mật khẩu & Đặt lại qua OTP SMS
1. **Use Case ID & Tên:** `UC-COM-02` - Quên mật khẩu & Đặt lại qua OTP (Forgot Password & Reset).
2. **Tác nhân:** Phụ huynh, Gia sư (Chính).
3. **Mô tả:** Người dùng quên mật khẩu truy cập sử dụng số điện thoại đã đăng ký để nhận mã OTP qua SMS và tạo mật khẩu mới an toàn.
4. **Sự kiện kích hoạt:** Bấm liên kết "Quên mật khẩu?" tại trang đăng nhập chung `/login`.
5. **Tiền điều kiện:** Số điện thoại đã tồn tại trên hệ thống.
6. **Hậu điều kiện:** Mật khẩu mới được thiết lập thành công; người dùng có thể đăng nhập bằng mật khẩu mới.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm vào liên kết "Quên mật khẩu?". | Hệ thống hiển thị ô nhập số điện thoại xác minh. |
| 2 | Nhập Số điện thoại đã đăng ký và bấm "Gửi mã OTP". | Hệ thống kiểm tra sự tồn tại của số điện thoại và gửi mã OTP 6 số qua SMS. |
| 3 | Người dùng nhập mã OTP và nhập Mật khẩu mới mong muốn. | Hệ thống xác thực mã OTP chính xác. |
| 4 | Bấm "Xác nhận đặt lại mật khẩu". | Hệ thống cập nhật mật khẩu mới và chuyển về trang đăng nhập kèm thông báo thành công. |

8. **Luồng rẽ nhánh:** Nhập sai mã OTP quá 3 lần -> Mã OTP bị hủy, yêu cầu thao tác lại từ đầu.
9. **Luồng ngoại lệ:** Số điện thoại chưa từng đăng ký -> Thông báo: *"Số điện thoại không tồn tại trong hệ thống!"*.
10. **Quy tắc nghiệp vụ:** Mỗi số điện thoại chỉ được yêu cầu gửi lại OTP tối đa 5 lần trong một ngày.

---

#### UC-COM-03: Đăng xuất an toàn khỏi hệ thống
1. **Use Case ID & Tên:** `UC-COM-03` - Đăng xuất an toàn (User Logout).
2. **Tác nhân:** Phụ huynh, Gia sư, Quản trị viên (Chính).
3. **Mô tả:** Người dùng chủ động kết thúc phiên làm việc để bảo vệ thông tin cá nhân và dữ liệu tài khoản khi không còn sử dụng trên thiết bị.
4. **Sự kiện kích hoạt:** Bấm nút "Đăng xuất" trên góc trên thanh điều hướng.
5. **Tiền điều kiện:** Người dùng đang đăng nhập.
6. **Hậu điều kiện:** Phiên làm việc trên trình duyệt bị xóa hoàn toàn; màn hình chuyển về trang Đăng nhập.
7. **Luồng sự kiện chính:**

| Bước | Hành động của Actor | Phản hồi của Hệ thống |
| :---: | :--- | :--- |
| 1 | Bấm vào ảnh đại diện hoặc nút "Đăng xuất". | Hệ thống hiển thị hộp thoại xác nhận: "Bạn có chắc chắn muốn đăng xuất?". |
| 2 | Người dùng bấm "Xác nhận đăng xuất". | Hệ thống xóa sạch dữ liệu phiên làm việc trên trình duyệt thiết bị. |
| 3 | | Hệ thống chuyển hướng người dùng về trang Đăng nhập chính của hệ thống. |

8. **Luồng rẽ nhánh:** Bấm "Hủy bỏ" -> Giữ nguyên phiên làm việc, đóng hộp thoại.
9. **Luồng ngoại lệ:** Mất kết nối internet -> Hệ thống vẫn thực hiện xóa phiên làm việc cục bộ trên thiết bị của người dùng để đảm bảo an toàn tối đa.
10. **Quy tắc nghiệp vụ:** Đảm bảo ngăn chặn nút bấm quay lại (Back) trên trình duyệt không thể truy cập lại dữ liệu cũ sau khi đã đăng xuất.

---

# PHẦN 6: BẢNG MA TRẬN TỔNG KẾT 56 USE CASE NGUYÊN TỬ

| STT | Mã Use Case | Tên Use Case con nguyên tử | Nhóm chức năng cha (Phân hệ) | Cổng phân hệ | Tác nhân chính |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **1** | `UC-ADM-01` | Xem danh sách người dùng | 1. Quản lý người dùng | Admin CRM | Quản trị viên |
| **2** | `UC-ADM-02` | Tìm kiếm người dùng | 1. Quản lý người dùng | Admin CRM | Quản trị viên |
| **3** | `UC-ADM-03` | Thêm tài khoản người dùng | 1. Quản lý người dùng | Admin CRM | Quản trị viên |
| **4** | `UC-ADM-04` | Sửa tài khoản người dùng | 1. Quản lý người dùng | Admin CRM | Quản trị viên |
| **5** | `UC-ADM-05` | Khóa tài khoản người dùng | 1. Quản lý người dùng | Admin CRM | Quản trị viên |
| **6** | `UC-ADM-06` | Xem danh sách hồ sơ gia sư | 2. Duyệt hồ sơ gia sư | Admin CRM | Quản trị viên |
| **7** | `UC-ADM-07` | Xem chi tiết hồ sơ gia sư | 2. Duyệt hồ sơ gia sư | Admin CRM | Quản trị viên |
| **8** | `UC-ADM-08` | Phê duyệt hồ sơ gia sư | 2. Duyệt hồ sơ gia sư | Admin CRM | Quản trị viên |
| **9** | `UC-ADM-09` | Từ chối hồ sơ gia sư | 2. Duyệt hồ sơ gia sư | Admin CRM | Quản trị viên |
| **10** | `UC-ADM-10` | Yêu cầu bổ sung hồ sơ gia sư | 2. Duyệt hồ sơ gia sư | Admin CRM | Quản trị viên |
| **11** | `UC-ADM-11` | Xem danh sách yêu cầu ghép lớp | 3. Điều phối ghép lớp | Admin CRM | Quản trị viên |
| **12** | `UC-ADM-12` | Ghép lớp gia sư | 3. Điều phối ghép lớp | Admin CRM | Quản trị viên |
| **13** | `UC-ADM-13` | Xử lý hoàn cọc | 3. Điều phối ghép lớp | Admin CRM | Quản trị viên |
| **14** | `UC-ADM-14` | Xem danh sách lớp học | 4. Quản lý lớp học | Admin CRM | Quản trị viên |
| **15** | `UC-ADM-15` | Xem chi tiết lớp học | 4. Quản lý lớp học | Admin CRM | Quản trị viên |
| **16** | `UC-ADM-16` | Xem danh sách đánh giá của phụ huynh | 5. Quản lý đánh giá | Admin CRM | Quản trị viên |
| **17** | `UC-ADM-17` | Xem báo cáo thống kê | 6. Báo cáo thống kê | Admin CRM | Quản trị viên |
| **18** | `UC-ADM-18` | Xuất báo cáo (Excel) | 6. Báo cáo thống kê | Admin CRM | Quản trị viên |
| **19** | `UC-CLI-01` | Xem danh sách hồ sơ con | 1. Quản lý hồ sơ con | Client Portal | Phụ huynh |
| **20** | `UC-CLI-02` | Thêm hồ sơ con | 1. Quản lý hồ sơ con | Client Portal | Phụ huynh |
| **21** | `UC-CLI-03` | Sửa hồ sơ con | 1. Quản lý hồ sơ con | Client Portal | Phụ huynh |
| **22** | `UC-CLI-04` | Xóa hồ sơ con | 1. Quản lý hồ sơ con | Client Portal | Phụ huynh |
| **23** | `UC-CLI-05` | Xem danh sách yêu cầu tìm gia sư | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **24** | `UC-CLI-06` | Tạo yêu cầu tìm gia sư | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **25** | `UC-CLI-07` | Sửa yêu cầu tìm gia sư | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **26** | `UC-CLI-08` | Hủy yêu cầu tìm gia sư | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **27** | `UC-CLI-09` | Xem hồ sơ gia sư đề xuất ghép lớp | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **28** | `UC-CLI-10` | Chấp thuận gia sư (chốt dạy thử) | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **29** | `UC-CLI-11` | Từ chối gia sư đề xuất | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **30** | `UC-CLI-12` | Đánh giá dạy thử (Chốt lịch / Tìm mới) | 2. Yêu cầu tìm gia sư | Client Portal | Phụ huynh |
| **31** | `UC-CLI-13` | Xem danh sách lớp học | 3. Theo dõi lớp học | Client Portal | Phụ huynh |
| **32** | `UC-CLI-14` | Xem chi tiết lớp học | 3. Theo dõi lớp học | Client Portal | Phụ huynh |
| **33** | `UC-CLI-15` | Tạo yêu cầu báo nghỉ dời lịch | 3. Theo dõi lớp học | Client Portal | Phụ huynh |
| **34** | `UC-CLI-16` | Đánh giá gia sư qua từng buổi học | 3. Theo dõi lớp học | Client Portal | Phụ huynh |
| **35** | `UC-TUT-01` | Xem hồ sơ cá nhân | 1. Quản lý hồ sơ | Tutor Portal | Gia sư |
| **36** | `UC-TUT-02` | Thêm thông tin hồ sơ | 1. Quản lý hồ sơ | Tutor Portal | Gia sư |
| **37** | `UC-TUT-03` | Sửa thông tin hồ sơ | 1. Quản lý hồ sơ | Tutor Portal | Gia sư |
| **38** | `UC-TUT-04` | Xóa thông tin hồ sơ | 1. Quản lý hồ sơ | Tutor Portal | Gia sư |
| **39** | `UC-TUT-05` | Gửi yêu cầu duyệt hồ sơ | 1. Quản lý hồ sơ | Tutor Portal | Gia sư |
| **40** | `UC-TUT-06` | Xem danh sách lớp tuyển gia sư | 2. DS lớp tuyển gia sư | Tutor Portal | Gia sư |
| **41** | `UC-TUT-07` | Ứng tuyển nhận lớp | 2. DS lớp tuyển gia sư | Tutor Portal | Gia sư |
| **42** | `UC-TUT-08` | Xem danh sách yêu cầu ứng tuyển | 3. Quản lý yêu cầu ứng tuyển | Tutor Portal | Gia sư |
| **43** | `UC-TUT-09` | Nộp cọc VietQR | 3. Quản lý yêu cầu ứng tuyển | Tutor Portal | Gia sư |
| **44** | `UC-TUT-10` | Xác nhận lịch học chính thức | 3. Quản lý yêu cầu ứng tuyển | Tutor Portal | Gia sư |
| **45** | `UC-TUT-11` | Xem lịch dạy tuần/tháng | 4. Quản lý lịch dạy | Tutor Portal | Gia sư |
| **46** | `UC-TUT-12` | Báo dời lịch dạy | 4. Quản lý lịch dạy | Tutor Portal | Gia sư |
| **47** | `UC-TUT-13` | Xem lịch sử tiền cọc | 5. Quản lý tiền cọc | Tutor Portal | Gia sư |
| **48** | `UC-TUT-14` | Xác nhận tiền hoàn cọc | 5. Quản lý tiền cọc | Tutor Portal | Gia sư |
| **49** | `UC-PAR-AUTH-01` | Đăng ký tài khoản Phụ huynh từ Landing Page | Xác thực & Đăng ký | Cổng Phụ huynh | Phụ huynh |
| **50** | `UC-PAR-AUTH-02` | Đăng nhập Cổng Phụ huynh (/login ➔ /client) | Xác thực & Đăng nhập | Cổng Phụ huynh | Phụ huynh |
| **51** | `UC-TUT-AUTH-01` | Đăng ký làm Gia sư từ Landing Page | Xác thực & Đăng ký | Cổng Gia sư | Gia sư |
| **52** | `UC-TUT-AUTH-02` | Đăng nhập Cổng Gia sư (/login ➔ /tutor) | Xác thực & Đăng nhập | Cổng Gia sư | Gia sư |
| **53** | `UC-ADM-AUTH-01` | Đăng nhập Cổng Quản trị Admin (/admin Strict RBAC) | Xác thực & Đăng nhập | Cổng Admin | Quản trị viên, Nhân sự nội bộ |
| **54** | `UC-COM-01` | Đổi mật khẩu tài khoản | An toàn tài khoản | Dùng chung | Cả 3 vai trò |
| **55** | `UC-COM-02` | Quên mật khẩu & Đặt lại qua OTP SMS | An toàn tài khoản | Dùng chung | Phụ huynh, Gia sư |
| **56** | `UC-COM-03` | Đăng xuất an toàn khỏi hệ thống | An toàn tài khoản | Dùng chung | Cả 3 vai trò |
